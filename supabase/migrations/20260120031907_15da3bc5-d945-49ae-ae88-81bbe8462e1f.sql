-- Create reminders table for routines and appointments
CREATE TABLE public.reminders (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id TEXT NOT NULL,
  child_id TEXT,
  title TEXT NOT NULL,
  event_type TEXT NOT NULL CHECK (event_type IN ('routine', 'appointment')),
  event_date DATE NOT NULL,
  event_time TIME NOT NULL,
  location TEXT,
  notes TEXT,
  repeat_days INTEGER[] DEFAULT NULL,
  reminder_enabled BOOLEAN NOT NULL DEFAULT true,
  reminder_1_day_sent BOOLEAN NOT NULL DEFAULT false,
  reminder_3_hours_sent BOOLEAN NOT NULL DEFAULT false,
  timezone TEXT NOT NULL DEFAULT 'Asia/Kuala_Lumpur',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE public.reminders ENABLE ROW LEVEL SECURITY;

-- Create RLS policies for user access
CREATE POLICY "Users can view their own reminders" 
ON public.reminders 
FOR SELECT 
USING (auth.uid()::text = user_id);

CREATE POLICY "Users can create their own reminders" 
ON public.reminders 
FOR INSERT 
WITH CHECK (auth.uid()::text = user_id);

CREATE POLICY "Users can update their own reminders" 
ON public.reminders 
FOR UPDATE 
USING (auth.uid()::text = user_id);

CREATE POLICY "Users can delete their own reminders" 
ON public.reminders 
FOR DELETE 
USING (auth.uid()::text = user_id);

-- Create index for better query performance
CREATE INDEX idx_reminders_user_id ON public.reminders(user_id);
CREATE INDEX idx_reminders_event_date ON public.reminders(event_date);
CREATE INDEX idx_reminders_event_type ON public.reminders(event_type);

-- Create function to update timestamps
CREATE OR REPLACE FUNCTION public.update_reminders_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

-- Create trigger for automatic timestamp updates
CREATE TRIGGER update_reminders_updated_at
BEFORE UPDATE ON public.reminders
FOR EACH ROW
EXECUTE FUNCTION public.update_reminders_updated_at();