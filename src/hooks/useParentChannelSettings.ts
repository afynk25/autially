import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { useActiveChild } from '@/contexts/ActiveChildContext';

interface ParentChannelSettings {
  enabled_channel_ids: string[];
}

const defaultSettings: ParentChannelSettings = {
  enabled_channel_ids: [], // Empty means all channels are enabled
};

export const useParentChannelSettings = () => {
  const { user } = useAuth();
  const { activeChildId } = useActiveChild();
  const [settings, setSettings] = useState<ParentChannelSettings>(defaultSettings);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const userId = user?.uid;
  const childId = activeChildId;

  // Fetch settings
  const fetchSettings = useCallback(async () => {
    if (!userId || !childId) return;

    try {
      const { data, error: fetchError } = await supabase
        .from('parent_channel_settings')
        .select('*')
        .eq('user_id', userId)
        .eq('child_id', childId)
        .maybeSingle();

      if (fetchError) throw fetchError;

      if (data) {
        setSettings({
          enabled_channel_ids: (data.enabled_channel_ids as string[]) || [],
        });
      } else {
        // No settings yet - default to all enabled (empty array = all enabled)
        setSettings(defaultSettings);
      }
    } catch (err) {
      console.error('Error fetching parent channel settings:', err);
      setError('Failed to load channel settings');
    }
  }, [userId, childId]);

  // Update enabled channels
  const updateEnabledChannels = useCallback(async (channelIds: string[]) => {
    if (!userId || !childId) return;

    try {
      // Check if record exists
      const { data: existing } = await supabase
        .from('parent_channel_settings')
        .select('id')
        .eq('user_id', userId)
        .eq('child_id', childId)
        .maybeSingle();

      if (existing) {
        // Update existing
        const { error: updateError } = await supabase
          .from('parent_channel_settings')
          .update({
            enabled_channel_ids: channelIds,
            updated_at: new Date().toISOString(),
          })
          .eq('id', existing.id);

        if (updateError) throw updateError;
      } else {
        // Insert new
        const { error: insertError } = await supabase
          .from('parent_channel_settings')
          .insert({
            user_id: userId,
            child_id: childId,
            enabled_channel_ids: channelIds,
          });

        if (insertError) throw insertError;
      }

      setSettings({ enabled_channel_ids: channelIds });
    } catch (err) {
      console.error('Error updating channel settings:', err);
      throw err;
    }
  }, [userId, childId]);

  // Toggle a specific channel
  const toggleChannel = useCallback(async (channelId: string, allChannelIds: string[]) => {
    const currentEnabled = settings.enabled_channel_ids;
    
    // If empty array (all enabled), start with all channel IDs minus the toggled one
    if (currentEnabled.length === 0) {
      const newEnabled = allChannelIds.filter(id => id !== channelId);
      await updateEnabledChannels(newEnabled);
      return;
    }

    // Toggle in existing list
    const isCurrentlyEnabled = currentEnabled.includes(channelId);
    let newEnabled: string[];
    
    if (isCurrentlyEnabled) {
      // Disable channel
      newEnabled = currentEnabled.filter(id => id !== channelId);
    } else {
      // Enable channel
      newEnabled = [...currentEnabled, channelId];
    }

    // If all channels are now enabled, reset to empty array
    if (newEnabled.length === allChannelIds.length) {
      newEnabled = [];
    }

    await updateEnabledChannels(newEnabled);
  }, [settings.enabled_channel_ids, updateEnabledChannels]);

  // Check if a channel is enabled
  const isChannelEnabled = useCallback((channelId: string) => {
    // Empty array means all are enabled
    if (settings.enabled_channel_ids.length === 0) {
      return true;
    }
    return settings.enabled_channel_ids.includes(channelId);
  }, [settings.enabled_channel_ids]);

  // Initial fetch
  useEffect(() => {
    const load = async () => {
      setLoading(true);
      await fetchSettings();
      setLoading(false);
    };

    if (userId && childId) {
      load();
    }
  }, [userId, childId, fetchSettings]);

  return {
    settings,
    loading,
    error,
    updateEnabledChannels,
    toggleChannel,
    isChannelEnabled,
    refetch: fetchSettings,
  };
};
