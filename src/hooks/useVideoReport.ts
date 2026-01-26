import { useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';

export interface VideoReport {
  id: string;
  video_id: string | null;
  creator_video_id: string | null;
  reported_by: string;
  reason: string;
  details: string | null;
  status: 'pending' | 'reviewed' | 'resolved' | 'dismissed';
  created_at: string;
}

const REPORT_REASONS = [
  { id: 'inappropriate', en: 'Inappropriate content', bm: 'Kandungan tidak sesuai' },
  { id: 'misleading', en: 'Misleading or false information', bm: 'Maklumat mengelirukan atau palsu' },
  { id: 'not_educational', en: 'Not educational', bm: 'Bukan pendidikan' },
  { id: 'harmful', en: 'Potentially harmful for children', bm: 'Berpotensi berbahaya untuk kanak-kanak' },
  { id: 'copyright', en: 'Copyright violation', bm: 'Pelanggaran hak cipta' },
  { id: 'other', en: 'Other', bm: 'Lain-lain' },
] as const;

export const useVideoReport = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [myReports, setMyReports] = useState<VideoReport[]>([]);

  // Submit a video report
  const submitReport = async (data: {
    video_id?: string;
    creator_video_id?: string;
    reason: string;
    details?: string;
  }) => {
    if (!user?.uid) throw new Error('Not authenticated');
    if (!data.video_id && !data.creator_video_id) throw new Error('No video specified');

    setLoading(true);
    try {
      const { data: report, error } = await supabase
        .from('video_reports')
        .insert({
          video_id: data.video_id || null,
          creator_video_id: data.creator_video_id || null,
          reported_by: user.uid,
          reason: data.reason,
          details: data.details || null,
          status: 'pending',
        })
        .select()
        .single();

      if (error) throw error;
      return report;
    } finally {
      setLoading(false);
    }
  };

  // Fetch user's own reports
  const fetchMyReports = async () => {
    if (!user?.uid) {
      setMyReports([]);
      return;
    }

    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('video_reports')
        .select('*')
        .eq('reported_by', user.uid)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setMyReports((data || []) as VideoReport[]);
    } catch (err) {
      console.error('Error fetching reports:', err);
      setMyReports([]);
    } finally {
      setLoading(false);
    }
  };

  return {
    loading,
    myReports,
    submitReport,
    fetchMyReports,
    reportReasons: REPORT_REASONS,
  };
};
