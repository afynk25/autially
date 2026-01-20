import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Bell, Clock, Calendar, ChevronRight, Loader2 } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useReminders } from '@/hooks/useReminders';
import { useLanguage } from '@/contexts/LanguageContext';
import { cn } from '@/lib/utils';

interface UpcomingRemindersWidgetProps {
  className?: string;
}

export const UpcomingRemindersWidget: React.FC<UpcomingRemindersWidgetProps> = ({ className }) => {
  const navigate = useNavigate();
  const { language } = useLanguage();
  const { getUpcomingReminders, loading } = useReminders();
  
  const upcoming = getUpcomingReminders(3);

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

  const formatRelativeDate = (dateStr: string) => {
    const date = new Date(dateStr);
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    
    const dateOnly = date.toDateString();
    
    if (dateOnly === today.toDateString()) {
      return language === 'bm' ? 'Hari ini' : 'Today';
    }
    if (dateOnly === tomorrow.toDateString()) {
      return language === 'bm' ? 'Esok' : 'Tomorrow';
    }
    return date.toLocaleDateString(language === 'bm' ? 'ms-MY' : 'en-US', {
      weekday: 'short',
      day: 'numeric',
      month: 'short',
    });
  };

  if (loading) {
    return (
      <Card className={cn("", className)}>
        <CardContent className="p-5 flex justify-center">
          <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
        </CardContent>
      </Card>
    );
  }

  if (upcoming.length === 0) {
    return null; // Don't show widget if no upcoming reminders
  }

  return (
    <Card 
      className={cn("cursor-pointer transition-all hover:shadow-md", className)}
      onClick={() => navigate('/reminders')}
    >
      <CardHeader className="pb-2">
        <CardTitle className="text-base flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
              <Bell className="w-4 h-4 text-primary" />
            </div>
            <span>{language === 'bm' ? 'Peringatan Akan Datang' : 'Upcoming Reminders'}</span>
          </div>
          <ChevronRight className="w-4 h-4 text-muted-foreground" />
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-0">
        <div className="space-y-2">
          {upcoming.map((reminder) => (
            <div 
              key={reminder.id}
              className="flex items-center gap-3 p-2 rounded-lg bg-muted/50"
            >
              <div className={cn(
                "w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0",
                reminder.event_type === 'routine' 
                  ? "bg-primary/10 text-primary" 
                  : "bg-amber-500/10 text-amber-600"
              )}>
                <Calendar className="w-4 h-4" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-foreground truncate">
                  {reminder.title}
                </p>
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <span>{formatRelativeDate(reminder.event_date)}</span>
                  <span>•</span>
                  <span className="flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {formatTime(reminder.event_time)}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
        
        <Button 
          variant="ghost" 
          size="sm" 
          className="w-full mt-3 text-xs text-muted-foreground"
          onClick={(e) => {
            e.stopPropagation();
            navigate('/reminders');
          }}
        >
          {language === 'bm' ? 'Lihat semua peringatan' : 'View all reminders'}
        </Button>
      </CardContent>
    </Card>
  );
};
