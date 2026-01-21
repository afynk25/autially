import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { auth } from '@/lib/firebase';
import { useLanguage } from '@/contexts/LanguageContext';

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

// API base URL for reminders edge function
const REMINDERS_API_URL = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/reminders-api`;

// Helper to get Firebase ID token
const getFirebaseIdToken = async (): Promise<string | null> => {
  const currentUser = auth.currentUser;
  if (!currentUser) return null;
  
  try {
    return await currentUser.getIdToken();
  } catch (error) {
    console.error('Error getting Firebase ID token:', error);
    return null;
  }
};

export const useReminders = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const { language } = useLanguage();
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Fetch reminders via backend API
  const fetchReminders = useCallback(async () => {
    if (!user) {
      setReminders([]);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      const idToken = await getFirebaseIdToken();
      
      if (!idToken) {
        throw new Error('Not authenticated');
      }

      const response = await fetch(REMINDERS_API_URL, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${idToken}`,
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to fetch reminders');
      }

      const { data } = await response.json();
      setReminders((data || []) as Reminder[]);
      setError(null);
    } catch (err) {
      console.error('Error fetching reminders:', err);
      setError('Failed to load reminders');
    } finally {
      setLoading(false);
    }
  }, [user]);

  // Create reminder via backend API - returns the new reminder ID on success
  const createReminder = useCallback(async (input: CreateReminderInput): Promise<string | null> => {
    if (!user) return null;

    try {
      const idToken = await getFirebaseIdToken();
      
      if (!idToken) {
        throw new Error('Not authenticated');
      }

      const response = await fetch(REMINDERS_API_URL, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${idToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...input,
          timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || 'Asia/Kuala_Lumpur',
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        
        // Handle limit reached error
        if (errorData.error === 'LIMIT_REACHED') {
          toast({
            title: language === 'bm' ? 'Had Dicapai' : 'Limit Reached',
            description: language === 'bm' ? errorData.message : errorData.message_en,
            variant: 'destructive',
          });
          return null;
        }
        
        throw new Error(errorData.error || 'Failed to create reminder');
      }

      const result = await response.json();
      await fetchReminders();
      return result.data?.id || null;
    } catch (err) {
      console.error('Error creating reminder:', err);
      toast({
        title: language === 'bm' ? 'Ralat' : 'Error',
        description: language === 'bm' ? 'Gagal mencipta peringatan' : 'Failed to create reminder',
        variant: 'destructive',
      });
      return null;
    }
  }, [user, fetchReminders, toast, language]);

  // Update reminder via backend API
  const updateReminder = useCallback(async (
    id: string, 
    updates: Partial<CreateReminderInput>
  ): Promise<boolean> => {
    if (!user) return false;

    try {
      const idToken = await getFirebaseIdToken();
      
      if (!idToken) {
        throw new Error('Not authenticated');
      }

      const response = await fetch(`${REMINDERS_API_URL}/${id}`, {
        method: 'PATCH',
        headers: {
          'Authorization': `Bearer ${idToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(updates),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to update reminder');
      }

      await fetchReminders();
      return true;
    } catch (err) {
      console.error('Error updating reminder:', err);
      toast({
        title: language === 'bm' ? 'Ralat' : 'Error',
        description: language === 'bm' ? 'Gagal mengemaskini peringatan' : 'Failed to update reminder',
        variant: 'destructive',
      });
      return false;
    }
  }, [user, fetchReminders, toast, language]);

  // Delete reminder via backend API
  const deleteReminder = useCallback(async (id: string): Promise<boolean> => {
    if (!user) return false;

    try {
      const idToken = await getFirebaseIdToken();
      
      if (!idToken) {
        throw new Error('Not authenticated');
      }

      const response = await fetch(`${REMINDERS_API_URL}/${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${idToken}`,
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to delete reminder');
      }

      await fetchReminders();
      return true;
    } catch (err) {
      console.error('Error deleting reminder:', err);
      toast({
        title: language === 'bm' ? 'Ralat' : 'Error',
        description: language === 'bm' ? 'Gagal memadam peringatan' : 'Failed to delete reminder',
        variant: 'destructive',
      });
      return false;
    }
  }, [user, fetchReminders, toast, language]);

  // Toggle reminder enabled via backend API
  const toggleReminderEnabled = useCallback(async (id: string, enabled: boolean): Promise<boolean> => {
    if (!user) return false;

    try {
      const idToken = await getFirebaseIdToken();
      
      if (!idToken) {
        throw new Error('Not authenticated');
      }

      const response = await fetch(`${REMINDERS_API_URL}/${id}`, {
        method: 'PATCH',
        headers: {
          'Authorization': `Bearer ${idToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ reminder_enabled: enabled }),
      });

      if (!response.ok) {
        return false;
      }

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
