export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.1"
  }
  public: {
    Tables: {
      behavior_logs: {
        Row: {
          ai_response: string | null
          category: string
          child_id: string
          created_at: string
          description: string
          id: string
          logged_at: string
          severity: number
          updated_at: string
          user_id: string
        }
        Insert: {
          ai_response?: string | null
          category?: string
          child_id: string
          created_at?: string
          description: string
          id?: string
          logged_at?: string
          severity?: number
          updated_at?: string
          user_id: string
        }
        Update: {
          ai_response?: string | null
          category?: string
          child_id?: string
          created_at?: string
          description?: string
          id?: string
          logged_at?: string
          severity?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      creator_earnings: {
        Row: {
          calculated_earnings_cents: number
          created_at: string
          creator_id: string
          id: string
          period_end: string
          period_start: string
          status: string
          total_completions: number
          total_watch_minutes: number
          unique_families: number
          updated_at: string
        }
        Insert: {
          calculated_earnings_cents?: number
          created_at?: string
          creator_id: string
          id?: string
          period_end: string
          period_start: string
          status?: string
          total_completions?: number
          total_watch_minutes?: number
          unique_families?: number
          updated_at?: string
        }
        Update: {
          calculated_earnings_cents?: number
          created_at?: string
          creator_id?: string
          id?: string
          period_end?: string
          period_start?: string
          status?: string
          total_completions?: number
          total_watch_minutes?: number
          unique_families?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "creator_earnings_creator_id_fkey"
            columns: ["creator_id"]
            isOneToOne: false
            referencedRelation: "creator_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "creator_earnings_creator_id_fkey"
            columns: ["creator_id"]
            isOneToOne: false
            referencedRelation: "creator_profiles_public"
            referencedColumns: ["id"]
          },
        ]
      }
      creator_payouts: {
        Row: {
          amount_cents: number
          created_at: string
          creator_id: string
          currency: string
          id: string
          notes: string | null
          payout_method: string
          payout_reference: string | null
          processed_at: string | null
          status: string
          updated_at: string
        }
        Insert: {
          amount_cents: number
          created_at?: string
          creator_id: string
          currency?: string
          id?: string
          notes?: string | null
          payout_method?: string
          payout_reference?: string | null
          processed_at?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          amount_cents?: number
          created_at?: string
          creator_id?: string
          currency?: string
          id?: string
          notes?: string | null
          payout_method?: string
          payout_reference?: string | null
          processed_at?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "creator_payouts_creator_id_fkey"
            columns: ["creator_id"]
            isOneToOne: false
            referencedRelation: "creator_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "creator_payouts_creator_id_fkey"
            columns: ["creator_id"]
            isOneToOne: false
            referencedRelation: "creator_profiles_public"
            referencedColumns: ["id"]
          },
        ]
      }
      creator_profiles: {
        Row: {
          bio: string | null
          category: string[]
          created_at: string
          display_name: string
          guidelines_accepted_at: string | null
          id: string
          identity_verified: boolean
          is_active: boolean
          school_name: string | null
          school_verified: boolean
          total_families_reached: number
          total_minutes_watched: number
          updated_at: string
          user_id: string
        }
        Insert: {
          bio?: string | null
          category?: string[]
          created_at?: string
          display_name: string
          guidelines_accepted_at?: string | null
          id?: string
          identity_verified?: boolean
          is_active?: boolean
          school_name?: string | null
          school_verified?: boolean
          total_families_reached?: number
          total_minutes_watched?: number
          updated_at?: string
          user_id: string
        }
        Update: {
          bio?: string | null
          category?: string[]
          created_at?: string
          display_name?: string
          guidelines_accepted_at?: string | null
          id?: string
          identity_verified?: boolean
          is_active?: boolean
          school_name?: string | null
          school_verified?: boolean
          total_families_reached?: number
          total_minutes_watched?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      creator_videos: {
        Row: {
          age_range_max: number
          age_range_min: number
          aspect_ratio: string
          category: string
          created_at: string
          creator_id: string
          description: string | null
          duration_seconds: number | null
          id: string
          is_active: boolean
          learning_goal: string | null
          learning_goal_bm: string | null
          min_tier: string
          moderated_at: string | null
          moderated_by: string | null
          moderation_notes: string | null
          moderation_status: string
          orientation: string
          thumbnail_url: string | null
          title: string
          title_bm: string | null
          total_completions: number
          total_watch_minutes: number
          updated_at: string
          youtube_video_id: string
        }
        Insert: {
          age_range_max?: number
          age_range_min?: number
          aspect_ratio?: string
          category?: string
          created_at?: string
          creator_id: string
          description?: string | null
          duration_seconds?: number | null
          id?: string
          is_active?: boolean
          learning_goal?: string | null
          learning_goal_bm?: string | null
          min_tier?: string
          moderated_at?: string | null
          moderated_by?: string | null
          moderation_notes?: string | null
          moderation_status?: string
          orientation?: string
          thumbnail_url?: string | null
          title: string
          title_bm?: string | null
          total_completions?: number
          total_watch_minutes?: number
          updated_at?: string
          youtube_video_id: string
        }
        Update: {
          age_range_max?: number
          age_range_min?: number
          aspect_ratio?: string
          category?: string
          created_at?: string
          creator_id?: string
          description?: string | null
          duration_seconds?: number | null
          id?: string
          is_active?: boolean
          learning_goal?: string | null
          learning_goal_bm?: string | null
          min_tier?: string
          moderated_at?: string | null
          moderated_by?: string | null
          moderation_notes?: string | null
          moderation_status?: string
          orientation?: string
          thumbnail_url?: string | null
          title?: string
          title_bm?: string | null
          total_completions?: number
          total_watch_minutes?: number
          updated_at?: string
          youtube_video_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "creator_videos_creator_id_fkey"
            columns: ["creator_id"]
            isOneToOne: false
            referencedRelation: "creator_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "creator_videos_creator_id_fkey"
            columns: ["creator_id"]
            isOneToOne: false
            referencedRelation: "creator_profiles_public"
            referencedColumns: ["id"]
          },
        ]
      }
      creator_watch_sessions: {
        Row: {
          calm_session: boolean
          child_id: string
          completed: boolean
          created_at: string
          creator_video_id: string
          id: string
          updated_at: string
          user_id: string
          watch_date: string
          watch_duration_seconds: number
          watched_at: string
        }
        Insert: {
          calm_session?: boolean
          child_id: string
          completed?: boolean
          created_at?: string
          creator_video_id: string
          id?: string
          updated_at?: string
          user_id: string
          watch_date?: string
          watch_duration_seconds?: number
          watched_at?: string
        }
        Update: {
          calm_session?: boolean
          child_id?: string
          completed?: boolean
          created_at?: string
          creator_video_id?: string
          id?: string
          updated_at?: string
          user_id?: string
          watch_date?: string
          watch_duration_seconds?: number
          watched_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "creator_watch_sessions_creator_video_id_fkey"
            columns: ["creator_video_id"]
            isOneToOne: false
            referencedRelation: "creator_videos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "creator_watch_sessions_creator_video_id_fkey"
            columns: ["creator_video_id"]
            isOneToOne: false
            referencedRelation: "creator_videos_public"
            referencedColumns: ["id"]
          },
        ]
      }
      custom_video_settings: {
        Row: {
          child_id: string
          created_at: string
          custom_mode_enabled: boolean
          daily_time_limit_minutes: number
          id: string
          updated_at: string
          user_id: string
        }
        Insert: {
          child_id: string
          created_at?: string
          custom_mode_enabled?: boolean
          daily_time_limit_minutes?: number
          id?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          child_id?: string
          created_at?: string
          custom_mode_enabled?: boolean
          daily_time_limit_minutes?: number
          id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      custom_videos: {
        Row: {
          added_by: string
          added_by_role: string
          aspect_ratio: string
          category: string
          child_id: string | null
          class_id: string | null
          created_at: string
          duration_seconds: number | null
          id: string
          is_active: boolean
          is_approved: boolean
          min_tier: string
          notes: string | null
          orientation: string
          tags: string[] | null
          thumbnail_url: string | null
          title: string
          title_bm: string | null
          updated_at: string
          youtube_video_id: string
        }
        Insert: {
          added_by: string
          added_by_role?: string
          aspect_ratio?: string
          category?: string
          child_id?: string | null
          class_id?: string | null
          created_at?: string
          duration_seconds?: number | null
          id?: string
          is_active?: boolean
          is_approved?: boolean
          min_tier?: string
          notes?: string | null
          orientation?: string
          tags?: string[] | null
          thumbnail_url?: string | null
          title: string
          title_bm?: string | null
          updated_at?: string
          youtube_video_id: string
        }
        Update: {
          added_by?: string
          added_by_role?: string
          aspect_ratio?: string
          category?: string
          child_id?: string | null
          class_id?: string | null
          created_at?: string
          duration_seconds?: number | null
          id?: string
          is_active?: boolean
          is_approved?: boolean
          min_tier?: string
          notes?: string | null
          orientation?: string
          tags?: string[] | null
          thumbnail_url?: string | null
          title?: string
          title_bm?: string | null
          updated_at?: string
          youtube_video_id?: string
        }
        Relationships: []
      }
      kindergarten_certifications: {
        Row: {
          certificate_issued_at: string | null
          certificate_url: string | null
          certification_status: string
          created_at: string
          id: string
          kindergarten_name: string
          modules_completed: number
          total_modules: number
          updated_at: string
          user_id: string
        }
        Insert: {
          certificate_issued_at?: string | null
          certificate_url?: string | null
          certification_status?: string
          created_at?: string
          id?: string
          kindergarten_name: string
          modules_completed?: number
          total_modules?: number
          updated_at?: string
          user_id: string
        }
        Update: {
          certificate_issued_at?: string | null
          certificate_url?: string | null
          certification_status?: string
          created_at?: string
          id?: string
          kindergarten_name?: string
          modules_completed?: number
          total_modules?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      kindergarten_students: {
        Row: {
          created_at: string
          id: string
          is_active: boolean
          kindergarten_user_id: string
          last_activity_at: string | null
          notes: string | null
          risk_level: string
          screening_score: number | null
          sessions_completed: number
          sessions_this_week: number
          student_age: number | null
          student_name: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          id?: string
          is_active?: boolean
          kindergarten_user_id: string
          last_activity_at?: string | null
          notes?: string | null
          risk_level?: string
          screening_score?: number | null
          sessions_completed?: number
          sessions_this_week?: number
          student_age?: number | null
          student_name: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          is_active?: boolean
          kindergarten_user_id?: string
          last_activity_at?: string | null
          notes?: string | null
          risk_level?: string
          screening_score?: number | null
          sessions_completed?: number
          sessions_this_week?: number
          student_age?: number | null
          student_name?: string
          updated_at?: string
        }
        Relationships: []
      }
      parent_channel_settings: {
        Row: {
          child_id: string
          created_at: string
          enabled_channel_ids: string[]
          id: string
          updated_at: string
          user_id: string
        }
        Insert: {
          child_id: string
          created_at?: string
          enabled_channel_ids?: string[]
          id?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          child_id?: string
          created_at?: string
          enabled_channel_ids?: string[]
          id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      parent_creator_settings: {
        Row: {
          child_id: string
          created_at: string
          creator_content_enabled: boolean
          daily_creator_limit_minutes: number
          enabled_creator_ids: string[]
          enabled_playlist_ids: string[]
          id: string
          school_content_enabled: boolean
          updated_at: string
          user_id: string
        }
        Insert: {
          child_id: string
          created_at?: string
          creator_content_enabled?: boolean
          daily_creator_limit_minutes?: number
          enabled_creator_ids?: string[]
          enabled_playlist_ids?: string[]
          id?: string
          school_content_enabled?: boolean
          updated_at?: string
          user_id: string
        }
        Update: {
          child_id?: string
          created_at?: string
          creator_content_enabled?: boolean
          daily_creator_limit_minutes?: number
          enabled_creator_ids?: string[]
          enabled_playlist_ids?: string[]
          id?: string
          school_content_enabled?: boolean
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      push_subscriptions: {
        Row: {
          auth: string
          created_at: string
          endpoint: string
          id: string
          p256dh: string
          updated_at: string
          user_id: string
        }
        Insert: {
          auth: string
          created_at?: string
          endpoint: string
          id?: string
          p256dh: string
          updated_at?: string
          user_id: string
        }
        Update: {
          auth?: string
          created_at?: string
          endpoint?: string
          id?: string
          p256dh?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      reminders: {
        Row: {
          child_id: string | null
          created_at: string
          event_date: string
          event_time: string
          event_type: string
          id: string
          location: string | null
          notes: string | null
          reminder_1_day_sent: boolean
          reminder_3_hours_sent: boolean
          reminder_enabled: boolean
          repeat_days: number[] | null
          timezone: string
          title: string
          updated_at: string
          user_id: string
        }
        Insert: {
          child_id?: string | null
          created_at?: string
          event_date: string
          event_time: string
          event_type: string
          id?: string
          location?: string | null
          notes?: string | null
          reminder_1_day_sent?: boolean
          reminder_3_hours_sent?: boolean
          reminder_enabled?: boolean
          repeat_days?: number[] | null
          timezone?: string
          title: string
          updated_at?: string
          user_id: string
        }
        Update: {
          child_id?: string | null
          created_at?: string
          event_date?: string
          event_time?: string
          event_type?: string
          id?: string
          location?: string | null
          notes?: string | null
          reminder_1_day_sent?: boolean
          reminder_3_hours_sent?: boolean
          reminder_enabled?: boolean
          repeat_days?: number[] | null
          timezone?: string
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      school_playlists: {
        Row: {
          category: string
          created_at: string
          creator_id: string
          description: string | null
          id: string
          is_active: boolean
          min_tier: string
          skill_focus: string | null
          subject: string | null
          title: string
          title_bm: string | null
          updated_at: string
          video_ids: string[]
          week_number: number | null
        }
        Insert: {
          category?: string
          created_at?: string
          creator_id: string
          description?: string | null
          id?: string
          is_active?: boolean
          min_tier?: string
          skill_focus?: string | null
          subject?: string | null
          title: string
          title_bm?: string | null
          updated_at?: string
          video_ids?: string[]
          week_number?: number | null
        }
        Update: {
          category?: string
          created_at?: string
          creator_id?: string
          description?: string | null
          id?: string
          is_active?: boolean
          min_tier?: string
          skill_focus?: string | null
          subject?: string | null
          title?: string
          title_bm?: string | null
          updated_at?: string
          video_ids?: string[]
          week_number?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "school_playlists_creator_id_fkey"
            columns: ["creator_id"]
            isOneToOne: false
            referencedRelation: "creator_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "school_playlists_creator_id_fkey"
            columns: ["creator_id"]
            isOneToOne: false
            referencedRelation: "creator_profiles_public"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      video_reports: {
        Row: {
          created_at: string
          creator_video_id: string | null
          details: string | null
          id: string
          reason: string
          reported_by: string
          resolution_notes: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          status: string
          updated_at: string
          video_id: string | null
        }
        Insert: {
          created_at?: string
          creator_video_id?: string | null
          details?: string | null
          id?: string
          reason: string
          reported_by: string
          resolution_notes?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
          updated_at?: string
          video_id?: string | null
        }
        Update: {
          created_at?: string
          creator_video_id?: string | null
          details?: string | null
          id?: string
          reason?: string
          reported_by?: string
          resolution_notes?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
          updated_at?: string
          video_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "video_reports_creator_video_id_fkey"
            columns: ["creator_video_id"]
            isOneToOne: false
            referencedRelation: "creator_videos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "video_reports_creator_video_id_fkey"
            columns: ["creator_video_id"]
            isOneToOne: false
            referencedRelation: "creator_videos_public"
            referencedColumns: ["id"]
          },
        ]
      }
      video_room_settings: {
        Row: {
          allowed_categories: string[]
          autoplay_enabled: boolean
          child_id: string
          created_at: string
          daily_time_limit_minutes: number
          id: string
          is_enabled: boolean
          min_subscription_tier: string
          tracking_enabled: boolean
          updated_at: string
          user_id: string
          volume_default: number
        }
        Insert: {
          allowed_categories?: string[]
          autoplay_enabled?: boolean
          child_id: string
          created_at?: string
          daily_time_limit_minutes?: number
          id?: string
          is_enabled?: boolean
          min_subscription_tier?: string
          tracking_enabled?: boolean
          updated_at?: string
          user_id: string
          volume_default?: number
        }
        Update: {
          allowed_categories?: string[]
          autoplay_enabled?: boolean
          child_id?: string
          created_at?: string
          daily_time_limit_minutes?: number
          id?: string
          is_enabled?: boolean
          min_subscription_tier?: string
          tracking_enabled?: boolean
          updated_at?: string
          user_id?: string
          volume_default?: number
        }
        Relationships: []
      }
      video_watch_sessions: {
        Row: {
          channel_id: string | null
          child_id: string
          completed: boolean
          created_at: string
          id: string
          updated_at: string
          user_id: string
          video_id: string
          watch_date: string
          watch_duration_seconds: number
          watched_at: string
        }
        Insert: {
          channel_id?: string | null
          child_id: string
          completed?: boolean
          created_at?: string
          id?: string
          updated_at?: string
          user_id: string
          video_id: string
          watch_date?: string
          watch_duration_seconds?: number
          watched_at?: string
        }
        Update: {
          channel_id?: string | null
          child_id?: string
          completed?: boolean
          created_at?: string
          id?: string
          updated_at?: string
          user_id?: string
          video_id?: string
          watch_date?: string
          watch_duration_seconds?: number
          watched_at?: string
        }
        Relationships: []
      }
      whitelisted_channels: {
        Row: {
          added_by: string
          categories: string[]
          channel_id: string
          channel_name: string
          channel_name_bm: string | null
          channel_thumbnail_url: string | null
          created_at: string
          description: string | null
          icon: string | null
          id: string
          is_active: boolean
          min_tier: string
          updated_at: string
        }
        Insert: {
          added_by: string
          categories?: string[]
          channel_id: string
          channel_name: string
          channel_name_bm?: string | null
          channel_thumbnail_url?: string | null
          created_at?: string
          description?: string | null
          icon?: string | null
          id?: string
          is_active?: boolean
          min_tier?: string
          updated_at?: string
        }
        Update: {
          added_by?: string
          categories?: string[]
          channel_id?: string
          channel_name?: string
          channel_name_bm?: string | null
          channel_thumbnail_url?: string | null
          created_at?: string
          description?: string | null
          icon?: string | null
          id?: string
          is_active?: boolean
          min_tier?: string
          updated_at?: string
        }
        Relationships: []
      }
      whitelisted_videos: {
        Row: {
          added_by: string
          aspect_ratio: string
          categories: string[]
          channel_id: string | null
          created_at: string
          description: string | null
          duration_seconds: number | null
          id: string
          is_active: boolean
          min_tier: string
          orientation: string
          suggested_activity: string | null
          suggested_activity_bm: string | null
          thumbnail_url: string | null
          title: string
          title_bm: string | null
          updated_at: string
          video_id: string
        }
        Insert: {
          added_by: string
          aspect_ratio?: string
          categories?: string[]
          channel_id?: string | null
          created_at?: string
          description?: string | null
          duration_seconds?: number | null
          id?: string
          is_active?: boolean
          min_tier?: string
          orientation?: string
          suggested_activity?: string | null
          suggested_activity_bm?: string | null
          thumbnail_url?: string | null
          title: string
          title_bm?: string | null
          updated_at?: string
          video_id: string
        }
        Update: {
          added_by?: string
          aspect_ratio?: string
          categories?: string[]
          channel_id?: string | null
          created_at?: string
          description?: string | null
          duration_seconds?: number | null
          id?: string
          is_active?: boolean
          min_tier?: string
          orientation?: string
          suggested_activity?: string | null
          suggested_activity_bm?: string | null
          thumbnail_url?: string | null
          title?: string
          title_bm?: string | null
          updated_at?: string
          video_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      creator_profiles_public: {
        Row: {
          bio: string | null
          category: string[] | null
          created_at: string | null
          display_name: string | null
          id: string | null
          total_families_reached: number | null
          total_minutes_watched: number | null
        }
        Insert: {
          bio?: string | null
          category?: string[] | null
          created_at?: string | null
          display_name?: string | null
          id?: string | null
          total_families_reached?: number | null
          total_minutes_watched?: number | null
        }
        Update: {
          bio?: string | null
          category?: string[] | null
          created_at?: string | null
          display_name?: string | null
          id?: string | null
          total_families_reached?: number | null
          total_minutes_watched?: number | null
        }
        Relationships: []
      }
      creator_videos_public: {
        Row: {
          age_range_max: number | null
          age_range_min: number | null
          aspect_ratio: string | null
          category: string | null
          created_at: string | null
          creator_display_name: string | null
          description: string | null
          duration_seconds: number | null
          id: string | null
          learning_goal: string | null
          learning_goal_bm: string | null
          min_tier: string | null
          orientation: string | null
          thumbnail_url: string | null
          title: string | null
          title_bm: string | null
          total_completions: number | null
          total_watch_minutes: number | null
          youtube_video_id: string | null
        }
        Relationships: []
      }
      school_playlists_public: {
        Row: {
          category: string | null
          created_at: string | null
          description: string | null
          id: string | null
          is_active: boolean | null
          min_tier: string | null
          skill_focus: string | null
          subject: string | null
          title: string | null
          title_bm: string | null
          updated_at: string | null
          video_ids: string[] | null
          week_number: number | null
        }
        Insert: {
          category?: string | null
          created_at?: string | null
          description?: string | null
          id?: string | null
          is_active?: boolean | null
          min_tier?: string | null
          skill_focus?: string | null
          subject?: string | null
          title?: string | null
          title_bm?: string | null
          updated_at?: string | null
          video_ids?: string[] | null
          week_number?: number | null
        }
        Update: {
          category?: string | null
          created_at?: string | null
          description?: string | null
          id?: string | null
          is_active?: boolean | null
          min_tier?: string | null
          skill_focus?: string | null
          subject?: string | null
          title?: string | null
          title_bm?: string | null
          updated_at?: string | null
          video_ids?: string[] | null
          week_number?: number | null
        }
        Relationships: []
      }
    }
    Functions: {
      cleanup_old_watch_sessions: { Args: never; Returns: undefined }
      get_trending_video_stats: {
        Args: never
        Returns: {
          popularity_score: number
          total_completions: number
          total_watches: number
          video_id: string
        }[]
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
    }
    Enums: {
      app_role: "admin" | "moderator" | "user" | "creator" | "school_creator"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: ["admin", "moderator", "user", "creator", "school_creator"],
    },
  },
} as const
