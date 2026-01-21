import React, { useState } from 'react';
import { Calendar as CalendarIcon, Clock, MapPin, FileText, Repeat, Bell } from 'lucide-react';
import { format } from 'date-fns';
import { z } from 'zod';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useLanguage } from '@/contexts/LanguageContext';
import { useActiveChild } from '@/contexts/ActiveChildContext';
import { cn } from '@/lib/utils';
import type { CreateReminderInput } from '@/hooks/useReminders';

interface CreateReminderDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (input: CreateReminderInput) => Promise<string | null>;
}

const WEEKDAYS = [
  { value: 1, label: { bm: 'Isnin', en: 'Mon' } },
  { value: 2, label: { bm: 'Selasa', en: 'Tue' } },
  { value: 3, label: { bm: 'Rabu', en: 'Wed' } },
  { value: 4, label: { bm: 'Khamis', en: 'Thu' } },
  { value: 5, label: { bm: 'Jumaat', en: 'Fri' } },
  { value: 6, label: { bm: 'Sabtu', en: 'Sat' } },
  { value: 0, label: { bm: 'Ahad', en: 'Sun' } },
];

// Smart time suggestions for routines
const TIME_SUGGESTIONS = [
  { time: '08:00', label: { bm: '🎒 Sekolah', en: '🎒 School' }, icon: 'school' },
  { time: '12:00', label: { bm: '🍽️ Makan tengahari', en: '🍽️ Lunch' }, icon: 'meal' },
  { time: '15:00', label: { bm: '💊 Terapi', en: '💊 Therapy' }, icon: 'therapy' },
  { time: '18:00', label: { bm: '🛁 Mandi', en: '🛁 Bath' }, icon: 'bath' },
  { time: '20:00', label: { bm: '🌙 Tidur', en: '🌙 Sleep' }, icon: 'sleep' },
];

// Validation schema
const reminderSchema = z.object({
  title: z.string().trim().min(1, 'Title is required').max(100, 'Title too long'),
  event_date: z.string().min(1, 'Date is required'),
  event_time: z.string().min(1, 'Time is required'),
  location: z.string().max(200).optional(),
  notes: z.string().max(500).optional(),
});

export const CreateReminderDialog: React.FC<CreateReminderDialogProps> = ({
  open,
  onOpenChange,
  onSubmit,
}) => {
  const { language } = useLanguage();
  const { activeChildId } = useActiveChild();
  
  const [eventType, setEventType] = useState<'routine' | 'appointment'>('appointment');
  const [title, setTitle] = useState('');
  const [date, setDate] = useState<Date | undefined>(new Date());
  const [time, setTime] = useState('09:00');
  const [location, setLocation] = useState('');
  const [notes, setNotes] = useState('');
  const [repeatDays, setRepeatDays] = useState<number[]>([]);
  const [reminderEnabled, setReminderEnabled] = useState(true);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const resetForm = () => {
    setEventType('appointment');
    setTitle('');
    setDate(new Date());
    setTime('09:00');
    setLocation('');
    setNotes('');
    setRepeatDays([]);
    setReminderEnabled(true);
    setErrors({});
  };

  const toggleDay = (day: number) => {
    setRepeatDays(prev => 
      prev.includes(day) 
        ? prev.filter(d => d !== day)
        : [...prev, day].sort((a, b) => a - b)
    );
  };

  const selectWeekdays = () => {
    setRepeatDays([1, 2, 3, 4, 5]);
  };

  const handleSubmit = async () => {
    // Validate
    const validation = reminderSchema.safeParse({
      title,
      event_date: date ? format(date, 'yyyy-MM-dd') : '',
      event_time: time,
      location,
      notes,
    });

    if (!validation.success) {
      const newErrors: Record<string, string> = {};
      validation.error.errors.forEach(err => {
        if (err.path[0]) {
          newErrors[err.path[0] as string] = err.message;
        }
      });
      setErrors(newErrors);
      return;
    }

    setLoading(true);
    const newReminderId = await onSubmit({
      title: title.trim(),
      event_type: eventType,
      event_date: format(date!, 'yyyy-MM-dd'),
      event_time: time,
      location: location.trim() || undefined,
      notes: notes.trim() || undefined,
      repeat_days: eventType === 'routine' && repeatDays.length > 0 ? repeatDays : undefined,
      child_id: activeChildId || undefined,
      reminder_enabled: reminderEnabled,
    });

    setLoading(false);
    
    if (newReminderId) {
      resetForm();
      onOpenChange(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Bell className="w-5 h-5 text-primary" />
            {language === 'bm' ? 'Peringatan Baru' : 'New Reminder'}
          </DialogTitle>
          <DialogDescription>
            {language === 'bm' 
              ? 'Tambah rutin harian atau temujanji' 
              : 'Add a daily routine or appointment'
            }
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {/* Event Type Tabs */}
          <Tabs value={eventType} onValueChange={(v) => setEventType(v as 'routine' | 'appointment')}>
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="appointment" className="flex items-center gap-2">
                <CalendarIcon className="w-4 h-4" />
                {language === 'bm' ? 'Temujanji' : 'Appointment'}
              </TabsTrigger>
              <TabsTrigger value="routine" className="flex items-center gap-2">
                <Repeat className="w-4 h-4" />
                {language === 'bm' ? 'Rutin' : 'Routine'}
              </TabsTrigger>
            </TabsList>
          </Tabs>

          {/* Title */}
          <div className="space-y-2">
            <Label htmlFor="title">{language === 'bm' ? 'Tajuk' : 'Title'} *</Label>
            <Input
              id="title"
              placeholder={language === 'bm' ? 'cth: Sesi terapi' : 'e.g., Therapy session'}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              maxLength={100}
              className={errors.title ? 'border-destructive' : ''}
            />
            {errors.title && <p className="text-xs text-destructive">{errors.title}</p>}
          </div>

          {/* Date */}
          <div className="space-y-2">
            <Label>{language === 'bm' ? 'Tarikh' : 'Date'} *</Label>
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  className={cn(
                    "w-full justify-start text-left font-normal",
                    !date && "text-muted-foreground",
                    errors.event_date && "border-destructive"
                  )}
                >
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {date ? format(date, 'PPP') : <span>{language === 'bm' ? 'Pilih tarikh' : 'Pick a date'}</span>}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <Calendar
                  mode="single"
                  selected={date}
                  onSelect={setDate}
                  initialFocus
                  className="p-3 pointer-events-auto"
                />
              </PopoverContent>
            </Popover>
          </div>

          {/* Time */}
          <div className="space-y-2">
            <Label htmlFor="time">{language === 'bm' ? 'Masa' : 'Time'} *</Label>
            <div className="relative">
              <Clock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                id="time"
                type="time"
                value={time}
                onChange={(e) => setTime(e.target.value)}
                className="pl-10"
              />
            </div>
            
            {/* Smart time suggestions for routines */}
            {eventType === 'routine' && (
              <div className="space-y-1.5">
                <p className="text-xs text-muted-foreground">
                  {language === 'bm' ? 'Cadangan masa:' : 'Quick suggestions:'}
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {TIME_SUGGESTIONS.map((suggestion) => (
                    <Button
                      key={suggestion.time}
                      type="button"
                      variant={time === suggestion.time ? "default" : "outline"}
                      size="sm"
                      className="text-xs h-7 px-2"
                      onClick={() => {
                        setTime(suggestion.time);
                        if (!title) {
                          const labelText = suggestion.label[language];
                          // Extract just the text without emoji
                          setTitle(labelText.replace(/^[^\w\s]+\s*/, ''));
                        }
                      }}
                    >
                      {suggestion.label[language]}
                    </Button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Repeat Days (for routines) */}
          {eventType === 'routine' && (
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label>{language === 'bm' ? 'Hari Berulang' : 'Repeat Days'}</Label>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="text-xs"
                  onClick={selectWeekdays}
                >
                  {language === 'bm' ? 'Isnin-Jumaat' : 'Weekdays'}
                </Button>
              </div>
              <div className="flex flex-wrap gap-2">
                {WEEKDAYS.map((day) => (
                  <Button
                    key={day.value}
                    type="button"
                    variant={repeatDays.includes(day.value) ? "default" : "outline"}
                    size="sm"
                    onClick={() => toggleDay(day.value)}
                    className="w-10 h-10 rounded-full p-0"
                  >
                    {day.label[language].slice(0, 2)}
                  </Button>
                ))}
              </div>
            </div>
          )}

          {/* Location */}
          <div className="space-y-2">
            <Label htmlFor="location">
              <MapPin className="w-4 h-4 inline mr-1" />
              {language === 'bm' ? 'Lokasi' : 'Location'} ({language === 'bm' ? 'pilihan' : 'optional'})
            </Label>
            <Input
              id="location"
              placeholder={language === 'bm' ? 'cth: Hospital XYZ' : 'e.g., XYZ Hospital'}
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              maxLength={200}
            />
          </div>

          {/* Notes */}
          <div className="space-y-2">
            <Label htmlFor="notes">
              <FileText className="w-4 h-4 inline mr-1" />
              {language === 'bm' ? 'Nota' : 'Notes'} ({language === 'bm' ? 'pilihan' : 'optional'})
            </Label>
            <Textarea
              id="notes"
              placeholder={language === 'bm' ? 'Nota tambahan...' : 'Additional notes...'}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              maxLength={500}
              rows={2}
            />
          </div>

          {/* Reminder Toggle */}
          <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
            <div className="flex items-center gap-2">
              <Bell className="w-4 h-4 text-primary" />
              <span className="text-sm font-medium">
                {language === 'bm' ? 'Peringatan Auto' : 'Auto Reminders'}
              </span>
            </div>
            <Switch
              checked={reminderEnabled}
              onCheckedChange={setReminderEnabled}
            />
          </div>
          <p className="text-xs text-muted-foreground">
            {language === 'bm' 
              ? 'Peringatan akan dihantar 1 hari dan 3 jam sebelum'
              : 'Reminders will be sent 1 day and 3 hours before'
            }
          </p>

          {/* Submit */}
          <Button
            className="w-full"
            onClick={handleSubmit}
            disabled={loading || !title.trim() || !date || !time}
          >
            {loading ? '...' : (language === 'bm' ? 'Simpan' : 'Save')}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};
