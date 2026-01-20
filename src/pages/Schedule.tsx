import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { GraduationCap, Heart, Utensils, Bath, Moon, Sun, Gamepad2, Plus, Check, Clock, User, Calendar, Repeat, Loader2, MapPin } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import OnboardingTooltip from '@/components/OnboardingTooltip';
import { CreateReminderDialog } from '@/components/reminders/CreateReminderDialog';
import { useLanguage } from '@/contexts/LanguageContext';
import { useApp } from '@/contexts/AppContext';
import { useFirestoreProfile } from '@/hooks/useFirestoreProfile';
import { useReminders } from '@/hooks/useReminders';
import { useToast } from '@/hooks/use-toast';
import { isUnlimitedPlan } from '@/lib/subscription';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';

const iconMap: Record<string, React.ElementType> = {
  'graduation-cap': GraduationCap,
  'heart': Heart,
  'utensils': Utensils,
  'bath': Bath,
  'moon': Moon,
  'sun': Sun,
  'gamepad-2': Gamepad2,
};

const categoryColors: Record<string, string> = {
  school: 'bg-calm-blue/20 text-calm-blue border-calm-blue/30',
  therapy: 'bg-calm-coral/20 text-calm-coral border-calm-coral/30',
  meal: 'bg-sage-light/30 text-sage-dark border-sage-light',
  bath: 'bg-calm-purple/20 text-calm-purple border-calm-purple/30',
  sleep: 'bg-primary/10 text-primary border-primary/30',
  play: 'bg-accent/30 text-accent-foreground border-accent',
  routine: 'bg-primary/10 text-primary border-primary/30',
  appointment: 'bg-amber-500/10 text-amber-600 border-amber-500/30',
};

const Schedule: React.FC = () => {
  const navigate = useNavigate();
  const { t, language } = useLanguage();
  const { schedule, toggleTask } = useApp();
  const { profile } = useFirestoreProfile();
  const { 
    reminders, 
    loading: remindersLoading, 
    createReminder, 
    canCreateReminder,
    getRemainingSlots,
    FREE_REMINDER_LIMIT 
  } = useReminders();
  const { toast } = useToast();
  
  const [selectedDate] = useState(new Date());
  const [createDialogOpen, setCreateDialogOpen] = useState(false);

  const isExpert = isUnlimitedPlan(profile.subscription);
  const canCreate = canCreateReminder(profile.subscription);
  const remainingSlots = getRemainingSlots(profile.subscription);

  // Combine schedule tasks with today's reminders
  const todayStr = format(new Date(), 'yyyy-MM-dd');
  const todayReminders = reminders.filter(r => {
    // For routines, check if today's weekday is in repeat_days
    if (r.event_type === 'routine' && r.repeat_days && r.repeat_days.length > 0) {
      const todayWeekday = new Date().getDay();
      return r.repeat_days.includes(todayWeekday);
    }
    // For appointments, check exact date
    return r.event_date === todayStr;
  });

  // Combine and sort all items for today
  const allTodayItems = [
    ...schedule.map(task => ({
      type: 'task' as const,
      id: task.id,
      time: task.time,
      title: language === 'bm' ? task.titleBm : task.title,
      category: task.category,
      icon: task.icon,
      completed: task.completed,
    })),
    ...todayReminders.map(reminder => ({
      type: 'reminder' as const,
      id: reminder.id,
      time: reminder.event_time,
      title: reminder.title,
      category: reminder.event_type,
      icon: reminder.event_type === 'routine' ? 'repeat' : 'calendar',
      completed: false,
      location: reminder.location,
    })),
  ].sort((a, b) => a.time.localeCompare(b.time));

  const completedCount = schedule.filter(t => t.completed).length;
  const totalCount = allTodayItems.length || 1;
  const progress = (completedCount / schedule.length) * 100;

  const formatTime = (time: string) => {
    const [hours, minutes] = time.split(':');
    const hour = parseInt(hours);
    if (language === 'en') {
      const ampm = hour >= 12 ? 'PM' : 'AM';
      const displayHour = hour % 12 || 12;
      return `${displayHour}:${minutes} ${ampm}`;
    }
    return time;
  };

  const isCurrentTask = (time: string) => {
    const now = new Date();
    const [hours, minutes] = time.split(':').map(Number);
    const taskTime = new Date(now);
    taskTime.setHours(hours, minutes, 0);
    
    const diff = (now.getTime() - taskTime.getTime()) / (1000 * 60);
    return diff >= 0 && diff < 60;
  };

  const handleCreateReminder = async (input: Parameters<typeof createReminder>[0]) => {
    const success = await createReminder(input);
    if (success) {
      toast({
        title: language === 'bm' ? 'Berjaya!' : 'Success!',
        description: language === 'bm' ? 'Jadual berjaya ditambah ✅' : 'Schedule added successfully ✅',
      });
    }
    return success;
  };

  const handleOpenCreateDialog = () => {
    if (!canCreate) {
      toast({
        title: language === 'bm' ? 'Had Dicapai' : 'Limit Reached',
        description: language === 'bm' 
          ? `Had ${FREE_REMINDER_LIMIT} peringatan maksimum untuk pelan percuma.\nUpgrade ke Mimi Expert untuk peringatan tanpa had.`
          : `Maximum ${FREE_REMINDER_LIMIT} reminders for free plan.\nUpgrade to Mimi Expert for unlimited reminders.`,
        variant: 'destructive',
      });
      return;
    }
    setCreateDialogOpen(true);
  };

  const getItemIcon = (item: typeof allTodayItems[0]) => {
    if (item.type === 'reminder') {
      return item.icon === 'repeat' ? Repeat : Calendar;
    }
    return iconMap[item.icon] || Clock;
  };

  return (
    <div className="min-h-screen pb-24 px-4 pt-6 animate-fade-in">
      {/* Onboarding Tooltip */}
      <OnboardingTooltip screen="schedule" position="top" />
      
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground mb-1">{t('schedule.title')}</h1>
          <p className="text-sm text-muted-foreground">
            {selectedDate.toLocaleDateString(language === 'bm' ? 'ms-MY' : 'en-US', {
              weekday: 'long',
              day: 'numeric',
              month: 'long',
            })}
          </p>
        </div>
        {/* Child Profile Picture */}
        <div className="w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center overflow-hidden">
          {profile.child.photoURL ? (
            <img 
              src={profile.child.photoURL} 
              alt={profile.child.name || 'Child'} 
              className="w-full h-full object-cover"
            />
          ) : (
            <User className="w-6 h-6 text-primary" />
          )}
        </div>
      </div>

      {/* Progress Card */}
      <Card variant="mimi" className="mb-6">
        <CardContent className="p-5">
          <div className="flex items-center justify-between mb-3">
            <div>
              <p className="text-sm font-medium text-foreground">{t('schedule.today')}</p>
              <p className="text-2xl font-bold text-primary">
                {completedCount}/{schedule.length}
              </p>
            </div>
            <div className="w-16 h-16 relative">
              <svg className="w-full h-full transform -rotate-90">
                <circle
                  cx="32"
                  cy="32"
                  r="28"
                  stroke="currentColor"
                  strokeWidth="6"
                  fill="none"
                  className="text-muted"
                />
                <circle
                  cx="32"
                  cy="32"
                  r="28"
                  stroke="currentColor"
                  strokeWidth="6"
                  fill="none"
                  strokeDasharray={`${progress * 1.76} 176`}
                  strokeLinecap="round"
                  className="text-primary transition-all duration-500"
                />
              </svg>
              <span className="absolute inset-0 flex items-center justify-center text-sm font-bold text-primary">
                {Math.round(progress || 0)}%
              </span>
            </div>
          </div>
          <div className="flex gap-2 text-xs text-muted-foreground">
            <span className="flex items-center gap-1">
              <Check className="w-3 h-3" />
              {completedCount} {t('schedule.completed').toLowerCase()}
            </span>
            <span className="text-border">•</span>
            <span>{schedule.length - completedCount} {t('schedule.pending').toLowerCase()}</span>
            {todayReminders.length > 0 && (
              <>
                <span className="text-border">•</span>
                <span className="text-primary">{todayReminders.length} {language === 'bm' ? 'peringatan' : 'reminders'}</span>
              </>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Free Plan Limit Notice */}
      {!isExpert && remainingSlots !== null && remainingSlots < FREE_REMINDER_LIMIT && (
        <Card className="mb-4 border-primary/30 bg-primary/5">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-foreground">
                  {language === 'bm' 
                    ? `${remainingSlots} jadual lagi tersedia` 
                    : `${remainingSlots} schedules remaining`
                  }
                </p>
                <p className="text-xs text-muted-foreground">
                  {language === 'bm' 
                    ? 'Upgrade untuk jadual tanpa had' 
                    : 'Upgrade for unlimited schedules'
                  }
                </p>
              </div>
              <Button size="sm" variant="mimi" onClick={() => navigate('/subscription')}>
                {language === 'bm' ? 'Naik taraf' : 'Upgrade'}
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Loading state */}
      {remindersLoading ? (
        <div className="flex justify-center py-12">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      ) : allTodayItems.length === 0 ? (
        /* Empty State */
        <Card className="text-center py-12">
          <CardContent className="space-y-4">
            <div className="w-20 h-20 mx-auto bg-primary/10 rounded-full flex items-center justify-center">
              <Calendar className="w-10 h-10 text-primary/60" />
            </div>
            <div className="space-y-2">
              <h3 className="text-lg font-semibold text-foreground">
                {language === 'bm' ? 'Belum ada jadual' : 'No schedule yet'}
              </h3>
              <p className="text-sm text-muted-foreground max-w-xs mx-auto">
                {language === 'bm' 
                  ? 'Tekan butang + untuk bina rutin harian anak.' 
                  : 'Tap the + button to create your child\'s daily routine.'
                }
              </p>
            </div>
            <Button
              variant="mimi"
              onClick={handleOpenCreateDialog}
              className="mt-4"
            >
              <Plus className="w-4 h-4 mr-2" />
              {language === 'bm' ? 'Tambah Jadual' : 'Add Schedule'}
            </Button>
          </CardContent>
        </Card>
      ) : (
        /* Timeline */
        <div className="space-y-3">
          {allTodayItems.map((item, index) => {
            const Icon = getItemIcon(item);
            const isCurrent = isCurrentTask(item.time);
            const isReminder = item.type === 'reminder';
            
            return (
              <div
                key={`${item.type}-${item.id}`}
                className="animate-slide-up"
                style={{ animationDelay: `${index * 50}ms` }}
              >
                <Card
                  variant={isCurrent ? 'elevated' : 'interactive'}
                  className={cn(
                    "overflow-hidden transition-all duration-300",
                    item.completed && "opacity-70",
                    isCurrent && "ring-2 ring-primary/30",
                    isReminder && "border-l-4 border-l-amber-500"
                  )}
                  onClick={() => {
                    if (item.type === 'task') {
                      toggleTask(item.id);
                    }
                  }}
                >
                  <CardContent className="p-0">
                    <div className="flex items-center gap-3 p-4">
                      {/* Time */}
                      <div className="w-14 text-center flex-shrink-0">
                        <span className={cn(
                          "text-sm font-medium",
                          item.completed ? "text-muted-foreground line-through" : "text-foreground"
                        )}>
                          {formatTime(item.time)}
                        </span>
                      </div>
                      
                      {/* Icon */}
                      <div className={cn(
                        "w-10 h-10 rounded-xl flex items-center justify-center border flex-shrink-0 transition-all duration-300",
                        categoryColors[item.category] || categoryColors.routine,
                        item.completed && "bg-primary/10 border-primary/30"
                      )}>
                        {item.completed ? (
                          <Check className="w-5 h-5 text-primary" />
                        ) : (
                          <Icon className="w-5 h-5" />
                        )}
                      </div>
                      
                      {/* Content */}
                      <div className="flex-1 min-w-0">
                        <p className={cn(
                          "font-medium text-sm",
                          item.completed ? "text-muted-foreground line-through" : "text-foreground"
                        )}>
                          {item.title}
                        </p>
                        <div className="flex items-center gap-2 text-xs text-muted-foreground">
                          {isReminder && (
                            <span className={cn(
                              "px-1.5 py-0.5 rounded text-[10px] font-medium",
                              item.category === 'routine' 
                                ? "bg-primary/10 text-primary" 
                                : "bg-amber-500/10 text-amber-600"
                            )}>
                              {item.category === 'routine' 
                                ? (language === 'bm' ? 'Rutin' : 'Routine')
                                : (language === 'bm' ? 'Temujanji' : 'Appointment')
                              }
                            </span>
                          )}
                          {!isReminder && (
                            <span className="capitalize">
                              {t(`schedule.${item.category}`)}
                            </span>
                          )}
                          {'location' in item && item.location && (
                            <span className="flex items-center gap-0.5">
                              <MapPin className="w-3 h-3" />
                              {item.location}
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Current indicator */}
                      {isCurrent && !item.completed && (
                        <div className="w-2 h-2 rounded-full bg-primary animate-pulse-gentle" />
                      )}
                    </div>
                  </CardContent>
                </Card>
              </div>
            );
          })}
        </div>
      )}

      {/* Add Task Button */}
      <div className="fixed bottom-24 right-4">
        <Button
          variant="mimi"
          size="lg"
          className="rounded-full w-14 h-14 shadow-elevated"
          onClick={handleOpenCreateDialog}
        >
          <Plus className="w-6 h-6" />
        </Button>
      </div>

      {/* Create Reminder Dialog */}
      <CreateReminderDialog
        open={createDialogOpen}
        onOpenChange={setCreateDialogOpen}
        onSubmit={handleCreateReminder}
      />
    </div>
  );
};

export default Schedule;
