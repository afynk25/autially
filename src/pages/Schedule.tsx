import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Plus, Clock, Calendar, Repeat, Loader2, MapPin, User, CheckCircle2 } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import OnboardingTooltip from '@/components/OnboardingTooltip';
import { CreateReminderDialog } from '@/components/reminders/CreateReminderDialog';
import { NotificationPermissionPrompt } from '@/components/notifications/NotificationPermissionPrompt';
import { useLanguage } from '@/contexts/LanguageContext';
import { useFirestoreProfile } from '@/hooks/useFirestoreProfile';
import { useReminders } from '@/hooks/useReminders';
import { useNotificationPermission } from '@/hooks/useNotificationPermission';
import { useToast } from '@/hooks/use-toast';
import { isUnlimitedPlan } from '@/lib/subscription';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';

const categoryColors: Record<string, string> = {
  routine: 'bg-primary/10 text-primary border-primary/30',
  appointment: 'bg-amber-500/10 text-amber-600 border-amber-500/30',
};

const Schedule: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { t, language } = useLanguage();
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
  const { 
    shouldShowPrompt, 
    shouldShowDeniedBanner, 
    dismissPrompt,
    isSupported,
  } = useNotificationPermission();
  
  const [selectedDate] = useState(new Date());
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [highlightedReminderId, setHighlightedReminderId] = useState<string | null>(null);
  const highlightRef = useRef<HTMLDivElement>(null);

  const isExpert = isUnlimitedPlan(profile.subscription);
  const canCreate = canCreateReminder(profile.subscription);
  const remainingSlots = getRemainingSlots(profile.subscription);
  
  // Show notification prompt when user has reminders and hasn't been asked yet
  const showNotificationPrompt = isSupported && shouldShowPrompt && reminders.length > 0;
  const showDeniedBanner = isSupported && shouldShowDeniedBanner && reminders.length > 0;

  // Filter reminders for today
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

  // Sort reminders by time ascending (only database reminders)
  const allTodayItems = todayReminders
    .map(reminder => ({
      type: 'reminder' as const,
      id: reminder.id,
      time: reminder.event_time,
      title: reminder.title,
      category: reminder.event_type,
      icon: reminder.event_type === 'routine' ? 'repeat' : 'calendar',
      location: reminder.location,
    }))
    .sort((a, b) => a.time.localeCompare(b.time));

  const totalCount = allTodayItems.length;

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

  // Handle highlight from URL state or after creation
  useEffect(() => {
    if (location.state?.highlightId) {
      setHighlightedReminderId(location.state.highlightId);
      // Clear the state so it doesn't persist on navigation
      window.history.replaceState({}, document.title);
      
      // Clear highlight after animation
      const timer = setTimeout(() => {
        setHighlightedReminderId(null);
      }, 2500);
      
      return () => clearTimeout(timer);
    }
  }, [location.state]);

  // Scroll to highlighted item
  useEffect(() => {
    if (highlightedReminderId && highlightRef.current) {
      highlightRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [highlightedReminderId]);

  const handleCreateReminder = async (input: Parameters<typeof createReminder>[0]) => {
    const newReminderId = await createReminder(input);
    if (newReminderId) {
      toast({
        title: language === 'bm' ? 'Berjaya!' : 'Success!',
        description: language === 'bm' ? 'Peringatan berjaya ditambah' : 'Reminder added successfully',
      });
      // Highlight the new reminder
      setHighlightedReminderId(newReminderId);
      // Clear highlight after animation
      setTimeout(() => {
        setHighlightedReminderId(null);
      }, 2500);
    }
    return newReminderId;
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
    return item.icon === 'repeat' ? Repeat : Calendar;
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

      {/* Summary Card */}
      <Card variant="mimi" className="mb-6">
        <CardContent className="p-5">
          <div className="flex items-center justify-between mb-3">
            <div>
              <p className="text-sm font-medium text-foreground">{t('schedule.today')}</p>
              <p className="text-2xl font-bold text-primary">
                {totalCount} {language === 'bm' ? 'peringatan' : 'reminders'}
              </p>
            </div>
            <div className="w-16 h-16 relative flex items-center justify-center">
              <Calendar className="w-8 h-8 text-primary" />
            </div>
          </div>
          <div className="flex gap-2 text-xs text-muted-foreground">
            {todayReminders.filter(r => r.event_type === 'routine').length > 0 && (
              <span className="flex items-center gap-1">
                <Repeat className="w-3 h-3" />
                {todayReminders.filter(r => r.event_type === 'routine').length} {language === 'bm' ? 'rutin' : 'routines'}
              </span>
            )}
            {todayReminders.filter(r => r.event_type === 'appointment').length > 0 && (
              <>
                {todayReminders.filter(r => r.event_type === 'routine').length > 0 && (
                  <span className="text-border">•</span>
                )}
                <span className="flex items-center gap-1">
                  <Calendar className="w-3 h-3" />
                  {todayReminders.filter(r => r.event_type === 'appointment').length} {language === 'bm' ? 'temujanji' : 'appointments'}
                </span>
              </>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Notification Permission Prompt */}
      {showNotificationPrompt && (
        <div className="mb-4">
          <NotificationPermissionPrompt 
            onDismiss={dismissPrompt}
            childName={profile.child.name || undefined}
          />
        </div>
      )}

      {/* Denied Banner */}
      {showDeniedBanner && !showNotificationPrompt && (
        <div className="mb-4">
          <NotificationPermissionPrompt 
            variant="banner"
            onDismiss={dismissPrompt}
          />
        </div>
      )}

      {/* Free Plan Limit Notice */}
      {!isExpert && remainingSlots !== null && remainingSlots < FREE_REMINDER_LIMIT && (
        <Card className="mb-4 border-primary/30 bg-primary/5">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-foreground">
                  {language === 'bm' 
                    ? `${remainingSlots} peringatan lagi tersedia`
                    : `${remainingSlots} reminders remaining`
                  }
                </p>
                <p className="text-xs text-muted-foreground">
                  {language === 'bm'
                    ? 'Upgrade untuk peringatan tanpa had'
                    : 'Upgrade for unlimited reminders'
                  }
                </p>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => navigate('/subscription')}
              >
                {language === 'bm' ? 'Upgrade' : 'Upgrade'}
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
                {language === 'bm' ? 'Tiada peringatan lagi' : 'No reminders yet'}
              </h3>
              <p className="text-sm text-muted-foreground max-w-xs mx-auto">
                {language === 'bm' 
                  ? 'Tekan + untuk tambah rutin atau temujanji.' 
                  : 'Tap + to add a routine or appointment.'
                }
              </p>
            </div>
            <Button
              variant="mimi"
              onClick={handleOpenCreateDialog}
              className="mt-4"
            >
              <Plus className="w-4 h-4 mr-2" />
              {language === 'bm' ? 'Tambah Peringatan' : 'Add Reminder'}
            </Button>
          </CardContent>
        </Card>
      ) : (
        /* Timeline */
        <div className="space-y-3">
          {allTodayItems.map((item, index) => {
            const Icon = getItemIcon(item);
            const isCurrent = isCurrentTask(item.time);
            const isHighlighted = highlightedReminderId === item.id;
            
            return (
              <div
                key={`${item.type}-${item.id}`}
                ref={isHighlighted ? highlightRef : null}
                className={cn(
                  "animate-slide-up",
                  isHighlighted && "animate-highlight-pulse"
                )}
                style={{ animationDelay: `${index * 50}ms` }}
              >
                <Card
                  variant={isCurrent ? 'elevated' : 'interactive'}
                  className={cn(
                    "overflow-hidden transition-all duration-500",
                    isCurrent && "ring-2 ring-primary/30",
                    item.category === 'appointment' && "border-l-4 border-l-amber-500",
                    isHighlighted && "ring-2 ring-primary shadow-lg scale-[1.02]"
                  )}
                >
                  <CardContent className="p-0">
                    <div className="flex items-center gap-3 p-4">
                      {/* Time */}
                      <div className="w-14 text-center flex-shrink-0">
                        <span className="text-sm font-medium text-foreground">
                          {formatTime(item.time)}
                        </span>
                      </div>
                      
                      {/* Icon */}
                      <div className={cn(
                        "w-10 h-10 rounded-xl flex items-center justify-center border flex-shrink-0 transition-all duration-300",
                        categoryColors[item.category] || categoryColors.routine
                      )}>
                        <Icon className="w-5 h-5" />
                      </div>
                      
                      {/* Content */}
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-sm text-foreground">
                          {item.title}
                        </p>
                        <div className="flex items-center gap-2 text-xs text-muted-foreground">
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
                          {item.location && (
                            <span className="flex items-center gap-0.5">
                              <MapPin className="w-3 h-3" />
                              {item.location}
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Current indicator */}
                      {isCurrent && (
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

      {/* Add Reminder Button */}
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
