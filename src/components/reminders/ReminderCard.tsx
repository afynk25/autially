import React from 'react';
import { Clock, MapPin, Calendar, Repeat, Bell, BellOff, Trash2 } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { useLanguage } from '@/contexts/LanguageContext';
import { cn } from '@/lib/utils';
import type { Reminder } from '@/hooks/useReminders';

interface ReminderCardProps {
  reminder: Reminder;
  onToggle: (id: string, enabled: boolean) => void;
  onDelete: (id: string) => void;
  onEdit?: (reminder: Reminder) => void;
}

const WEEKDAY_NAMES = {
  bm: ['Ahad', 'Isnin', 'Selasa', 'Rabu', 'Khamis', 'Jumaat', 'Sabtu'],
  en: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
};

export const ReminderCard: React.FC<ReminderCardProps> = ({
  reminder,
  onToggle,
  onDelete,
  onEdit,
}) => {
  const { language } = useLanguage();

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

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString(language === 'bm' ? 'ms-MY' : 'en-US', {
      weekday: 'short',
      day: 'numeric',
      month: 'short',
    });
  };

  const getRepeatDaysText = (days: number[] | null) => {
    if (!days || days.length === 0) return null;
    if (days.length === 7) return language === 'bm' ? 'Setiap hari' : 'Every day';
    if (days.length === 5 && !days.includes(0) && !days.includes(6)) {
      return language === 'bm' ? 'Isnin - Jumaat' : 'Mon - Fri';
    }
    return days.map(d => WEEKDAY_NAMES[language][d]).join(', ');
  };

  const isRoutine = reminder.event_type === 'routine';
  const repeatText = getRepeatDaysText(reminder.repeat_days);

  return (
    <Card
      variant="interactive"
      className={cn(
        "overflow-hidden transition-all",
        !reminder.reminder_enabled && "opacity-60"
      )}
      onClick={() => onEdit?.(reminder)}
    >
      <CardContent className="p-4">
        <div className="flex items-start gap-3">
          {/* Icon */}
          <div className={cn(
            "w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0",
            isRoutine 
              ? "bg-primary/10 text-primary" 
              : "bg-amber-500/10 text-amber-600"
          )}>
            {isRoutine ? <Repeat className="w-5 h-5" /> : <Calendar className="w-5 h-5" />}
          </div>

          {/* Content */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <h3 className="font-medium text-foreground truncate">{reminder.title}</h3>
              <Badge variant={isRoutine ? "default" : "secondary"} className="text-[10px]">
                {isRoutine 
                  ? (language === 'bm' ? 'Rutin' : 'Routine')
                  : (language === 'bm' ? 'Temujanji' : 'Appointment')
                }
              </Badge>
            </div>

            {/* Time and Date */}
            <div className="flex items-center gap-3 text-sm text-muted-foreground mb-1">
              <span className="flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" />
                {formatTime(reminder.event_time)}
              </span>
              <span className="flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5" />
                {formatDate(reminder.event_date)}
              </span>
            </div>

            {/* Location */}
            {reminder.location && (
              <p className="text-xs text-muted-foreground flex items-center gap-1 mb-1">
                <MapPin className="w-3 h-3" />
                {reminder.location}
              </p>
            )}

            {/* Repeat days */}
            {repeatText && (
              <p className="text-xs text-primary/80 flex items-center gap-1">
                <Repeat className="w-3 h-3" />
                {repeatText}
              </p>
            )}
          </div>

          {/* Actions */}
          <div className="flex flex-col items-end gap-2">
            <div 
              className="flex items-center gap-2"
              onClick={(e) => e.stopPropagation()}
            >
              {reminder.reminder_enabled ? (
                <Bell className="w-4 h-4 text-primary" />
              ) : (
                <BellOff className="w-4 h-4 text-muted-foreground" />
              )}
              <Switch
                checked={reminder.reminder_enabled}
                onCheckedChange={(checked) => onToggle(reminder.id, checked)}
              />
            </div>
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 text-muted-foreground hover:text-destructive"
              onClick={(e) => {
                e.stopPropagation();
                onDelete(reminder.id);
              }}
            >
              <Trash2 className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
