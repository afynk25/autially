import React, { useState } from 'react';
import { GraduationCap, Heart, Utensils, Bath, Moon, Sun, Gamepad2, Plus, Check, Clock, User } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import OnboardingTooltip from '@/components/OnboardingTooltip';
import { useLanguage } from '@/contexts/LanguageContext';
import { useApp } from '@/contexts/AppContext';
import { useFirestoreProfile } from '@/hooks/useFirestoreProfile';
import { cn } from '@/lib/utils';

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
};

const Schedule: React.FC = () => {
  const { t, language } = useLanguage();
  const { schedule, toggleTask } = useApp();
  const { profile } = useFirestoreProfile();
  const [selectedDate] = useState(new Date());

  const completedCount = schedule.filter(t => t.completed).length;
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
                {Math.round(progress)}%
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
          </div>
        </CardContent>
      </Card>

      {/* Timeline */}
      <div className="space-y-3">
        {schedule.map((task, index) => {
          const Icon = iconMap[task.icon] || Clock;
          const isCurrent = isCurrentTask(task.time);
          
          return (
            <div
              key={task.id}
              className="animate-slide-up"
              style={{ animationDelay: `${index * 50}ms` }}
            >
              <Card
                variant={isCurrent ? 'elevated' : 'interactive'}
                className={cn(
                  "overflow-hidden transition-all duration-300",
                  task.completed && "opacity-70",
                  isCurrent && "ring-2 ring-primary/30"
                )}
                onClick={() => toggleTask(task.id)}
              >
                <CardContent className="p-0">
                  <div className="flex items-center gap-3 p-4">
                    {/* Time */}
                    <div className="w-14 text-center flex-shrink-0">
                      <span className={cn(
                        "text-sm font-medium",
                        task.completed ? "text-muted-foreground line-through" : "text-foreground"
                      )}>
                        {formatTime(task.time)}
                      </span>
                    </div>
                    
                    {/* Icon */}
                    <div className={cn(
                      "w-10 h-10 rounded-xl flex items-center justify-center border flex-shrink-0 transition-all duration-300",
                      categoryColors[task.category],
                      task.completed && "bg-primary/10 border-primary/30"
                    )}>
                      {task.completed ? (
                        <Check className="w-5 h-5 text-primary" />
                      ) : (
                        <Icon className="w-5 h-5" />
                      )}
                    </div>
                    
                    {/* Content */}
                    <div className="flex-1 min-w-0">
                      <p className={cn(
                        "font-medium text-sm",
                        task.completed ? "text-muted-foreground line-through" : "text-foreground"
                      )}>
                        {language === 'bm' ? task.titleBm : task.title}
                      </p>
                      <p className="text-xs text-muted-foreground capitalize">
                        {t(`schedule.${task.category}`)}
                      </p>
                    </div>

                    {/* Current indicator */}
                    {isCurrent && !task.completed && (
                      <div className="w-2 h-2 rounded-full bg-primary animate-pulse-gentle" />
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>
          );
        })}
      </div>

      {/* Add Task Button */}
      <div className="fixed bottom-24 right-4">
        <Button
          variant="mimi"
          size="lg"
          className="rounded-full w-14 h-14 shadow-elevated"
        >
          <Plus className="w-6 h-6" />
        </Button>
      </div>
    </div>
  );
};

export default Schedule;
