import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { useCreatorProfile } from './useCreatorProfile';

export interface SchoolPlaylist {
  id: string;
  creator_id?: string; // Only available to creators/admins, hidden from public view
  title: string;
  title_bm: string | null;
  description: string | null;
  category: string;
  week_number: number | null;
  subject: string | null;
  skill_focus: string | null;
  video_ids: string[];
  is_active: boolean;
  min_tier: string;
  created_at: string;
  updated_at: string;
}

// Public view interface (excludes creator_id for security)
export interface SchoolPlaylistPublic {
  id: string;
  title: string;
  title_bm: string | null;
  description: string | null;
  category: string;
  week_number: number | null;
  subject: string | null;
  skill_focus: string | null;
  video_ids: string[];
  is_active: boolean;
  min_tier: string;
  created_at: string;
  updated_at: string;
}

export const useSchoolPlaylists = () => {
  const { user } = useAuth();
  const { profile: creatorProfile, isCreator } = useCreatorProfile();
  const [playlists, setPlaylists] = useState<SchoolPlaylist[]>([]);
  const [loading, setLoading] = useState(true);

  // Fetch playlists for current creator
  const fetchPlaylists = useCallback(async () => {
    if (!creatorProfile?.id) {
      setPlaylists([]);
      setLoading(false);
      return;
    }

    try {
      const { data, error } = await supabase
        .from('school_playlists')
        .select('*')
        .eq('creator_id', creatorProfile.id)
        .order('week_number', { ascending: true });

      if (error) throw error;
      setPlaylists((data || []) as SchoolPlaylist[]);
    } catch (err) {
      console.error('Error fetching school playlists:', err);
      setPlaylists([]);
    } finally {
      setLoading(false);
    }
  }, [creatorProfile?.id]);

  // Fetch all active playlists (for parents) - uses public view that hides creator_id
  const fetchAllActivePlaylists = useCallback(async (): Promise<SchoolPlaylistPublic[]> => {
    try {
      // Use the school_playlists_public view which excludes creator_id for security
      // Cast to unknown first to avoid type errors since view is not in generated types
      const { data, error } = await (supabase
        .from('school_playlists_public' as any)
        .select('*')
        .order('week_number', { ascending: true }) as unknown as Promise<{ data: SchoolPlaylistPublic[] | null; error: any }>);

      if (error) throw error;
      return data || [];
    } catch (err) {
      console.error('Error fetching all playlists:', err);
      return [];
    }
  }, []);

  // Create playlist
  const createPlaylist = async (data: {
    title: string;
    title_bm?: string;
    description?: string;
    week_number?: number;
    subject?: string;
    skill_focus?: string;
    video_ids?: string[];
  }) => {
    if (!creatorProfile?.id) throw new Error('No creator profile');

    const { data: newPlaylist, error } = await supabase
      .from('school_playlists')
      .insert({
        creator_id: creatorProfile.id,
        title: data.title,
        title_bm: data.title_bm || null,
        description: data.description || null,
        week_number: data.week_number || null,
        subject: data.subject || null,
        skill_focus: data.skill_focus || null,
        video_ids: data.video_ids || [],
        is_active: true,
        category: 'school',
        min_tier: 'expert_plus',
      })
      .select()
      .single();

    if (error) throw error;
    setPlaylists(prev => [...prev, newPlaylist as SchoolPlaylist]);
    return newPlaylist;
  };

  // Update playlist
  const updatePlaylist = async (playlistId: string, data: Partial<SchoolPlaylist>) => {
    const { error } = await supabase
      .from('school_playlists')
      .update(data)
      .eq('id', playlistId);

    if (error) throw error;
    await fetchPlaylists();
  };

  // Delete playlist
  const deletePlaylist = async (playlistId: string) => {
    const { error } = await supabase
      .from('school_playlists')
      .delete()
      .eq('id', playlistId);

    if (error) throw error;
    setPlaylists(prev => prev.filter(p => p.id !== playlistId));
  };

  // Add video to playlist
  const addVideoToPlaylist = async (playlistId: string, videoId: string) => {
    const playlist = playlists.find(p => p.id === playlistId);
    if (!playlist) throw new Error('Playlist not found');

    const newVideoIds = [...playlist.video_ids, videoId];
    await updatePlaylist(playlistId, { video_ids: newVideoIds });
  };

  // Remove video from playlist
  const removeVideoFromPlaylist = async (playlistId: string, videoId: string) => {
    const playlist = playlists.find(p => p.id === playlistId);
    if (!playlist) throw new Error('Playlist not found');

    const newVideoIds = playlist.video_ids.filter(id => id !== videoId);
    await updatePlaylist(playlistId, { video_ids: newVideoIds });
  };

  // Reorder videos in playlist
  const reorderVideos = async (playlistId: string, videoIds: string[]) => {
    await updatePlaylist(playlistId, { video_ids: videoIds });
  };

  useEffect(() => {
    if (isCreator) {
      fetchPlaylists();
    }
  }, [isCreator, fetchPlaylists]);

  return {
    playlists,
    loading,
    createPlaylist,
    updatePlaylist,
    deletePlaylist,
    addVideoToPlaylist,
    removeVideoFromPlaylist,
    reorderVideos,
    fetchAllActivePlaylists,
    refresh: fetchPlaylists,
  };
};
