import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';

export interface Reminder {
  id: string;
  user_id: string;
  child_id: string | null;
  title: string;
  event_type: 'routine' | 'appointment';
  event_date: string;
  event_time: string;
  location: string | null;
  notes: string | null;
  repeat_days: number[] | null;
  reminder_enabled: boolean;
  reminder_1_day_sent: boolean;
  reminder_3_hours_sent: boolean;
  timezone: string;
  created_at: string;
  updated_at: string;
}

export interface CreateReminderInput {
  title: string;
  event_type: 'routine' | 'appointment';
  event_date: string;
  event_time: string;
  location?: string;
  notes?: string;
  repeat_days?: number[];
  child_id?: string;
  reminder_enabled?: boolean;
}

// Free plan limit
const FREE_REMINDER_LIMIT = 3;

export const useReminders = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Fetch reminders
  const fetchReminders = useCallback(async () => {
    if (!user) {
      setReminders([]);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      const { data, error: fetchError } = await supabase
        .from('reminders')
        .select('*')
        .eq('user_id', user.uid)
        .order('event_date', { ascending: true })
        .order('event_time', { ascending: true });

      if (fetchError) throw fetchError;
      
      setReminders((data || []) as Reminder[]);
      setError(null);
    } catch (err) {
      console.error('Error fetching reminders:', err);
      setError('Failed to load reminders');
    } finally {
      setLoading(false);
    }
  }, [user]);

  // Create reminder
  const createReminder = useCallback(async (input: CreateReminderInput): Promise<boolean> => {
    if (!user) return false;

    try {
      const { error: insertError } = await supabase
        .from('reminders')
        .insert({
          user_id: user.uid,
          title: input.title.trim(),
          event_type: input.event_type,
          event_date: input.event_date,
          event_time: input.event_time,
          location: input.location?.trim() || null,
          notes: input.notes?.trim() || null,
          repeat_days: input.repeat_days || null,
          child_id: input.child_id || null,
          reminder_enabled: input.reminder_enabled ?? true,
          timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || 'Asia/Kuala_Lumpur',
        });

      if (insertError) throw insertError;

      await fetchReminders();
      return true;
    } catch (err) {
      console.error('Error creating reminder:', err);
      toast({
        title: 'Error',
        description: 'Failed to create reminder',
        variant: 'destructive',
      });
      return false;
    }
  }, [user, fetchReminders, toast]);

  // Update reminder
  const updateReminder = useCallback(async (
    id: string, 
    updates: Partial<CreateReminderInput>
  ): Promise<boolean> => {
    if (!user) return false;

    try {
      const { error: updateError } = await supabase
        .from('reminders')
        .update({
          ...updates,
          title: updates.title?.trim(),
          location: updates.location?.trim() || null,
          notes: updates.notes?.trim() || null,
        })
        .eq('id', id)
        .eq('user_id', user.uid);

      if (updateError) throw updateError;

      await fetchReminders();
      return true;
    } catch (err) {
      console.error('Error updating reminder:', err);
      toast({
        title: 'Error',
        description: 'Failed to update reminder',
        variant: 'destructive',
      });
      return false;
    }
  }, [user, fetchReminders, toast]);

  // Delete reminder
  const deleteReminder = useCallback(async (id: string): Promise<boolean> => {
    if (!user) return false;

    try {
      const { error: deleteError } = await supabase
        .from('reminders')
        .delete()
        .eq('id', id)
        .eq('user_id', user.uid);

      if (deleteError) throw deleteError;

      await fetchReminders();
      return true;
    } catch (err) {
      console.error('Error deleting reminder:', err);
      toast({
        title: 'Error',
        description: 'Failed to delete reminder',
        variant: 'destructive',
      });
      return false;
    }
  }, [user, fetchReminders, toast]);

  // Toggle reminder enabled
  const toggleReminderEnabled = useCallback(async (id: string, enabled: boolean): Promise<boolean> => {
    if (!user) return false;

    try {
      const { error: updateError } = await supabase
        .from('reminders')
        .update({ reminder_enabled: enabled })
        .eq('id', id)
        .eq('user_id', user.uid);

      if (updateError) throw updateError;

      await fetchReminders();
      return true;
    } catch (err) {
      console.error('Error toggling reminder:', err);
      return false;
    }
  }, [user, fetchReminders]);

  // Get upcoming reminders (next 7 days)
  const getUpcomingReminders = useCallback((limit = 5): Reminder[] => {
    const now = new Date();
    const weekFromNow = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
    
    return reminders
      .filter(r => {
        const eventDate = new Date(r.event_date);
        return eventDate >= now && eventDate <= weekFromNow;
      })
      .slice(0, limit);
  }, [reminders]);

  // Get today's reminders
  const getTodayReminders = useCallback((): Reminder[] => {
    const today = new Date().toISOString().split('T')[0];
    return reminders.filter(r => r.event_date === today);
  }, [reminders]);

  // Check if user can create more reminders (for free plan limit)
  const canCreateReminder = useCallback((subscription: string | undefined): boolean => {
    if (!subscription || subscription === 'free') {
      return reminders.length < FREE_REMINDER_LIMIT;
    }
    return true; // Unlimited for paid plans
  }, [reminders.length]);

  // Get remaining reminder slots
  const getRemainingSlots = useCallback((subscription: string | undefined): number | null => {
    if (!subscription || subscription === 'free') {
      return Math.max(0, FREE_REMINDER_LIMIT - reminders.length);
    }
    return null; // Unlimited
  }, [reminders.length]);

  useEffect(() => {
    fetchReminders();
  }, [fetchReminders]);

  return {
    reminders,
    loading,
    error,
    createReminder,
    updateReminder,
    deleteReminder,
    toggleReminderEnabled,
    getUpcomingReminders,
    getTodayReminders,
    canCreateReminder,
    getRemainingSlots,
    refetch: fetchReminders,
    FREE_REMINDER_LIMIT,
  };
};
