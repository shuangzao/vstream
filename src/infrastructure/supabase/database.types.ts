export type Json = string | number | boolean | null | { [k: string]: Json | undefined } | Json[];
type T<Row, Insert, Update> = { Row: Row; Insert: Insert; Update: Update; Relationships: [] };
export interface Database {
  public: {
    Tables: {
      profiles: T<
        {
          id: string;
          username: string;
          display_name: string;
          avatar_url: string | null;
          bio: string | null;
          role: "user" | "creator" | "moderator" | "admin";
          created_at: string;
          updated_at: string;
        },
        {
          id: string;
          username: string;
          display_name: string;
          avatar_url?: string | null;
          bio?: string | null;
          role?: "user" | "creator" | "moderator" | "admin";
        },
        {
          username?: string;
          display_name?: string;
          avatar_url?: string | null;
          bio?: string | null;
          role?: "user" | "creator" | "moderator" | "admin";
        }
      >;
      categories: T<
        { id: string; name: string; slug: string; description: string | null; created_at: string },
        { name: string; slug: string; description?: string | null },
        { name?: string; slug?: string; description?: string | null }
      >;
      tags: T<
        { id: string; name: string; slug: string; created_at: string },
        { name: string; slug: string },
        { name?: string; slug?: string }
      >;
      videos: T<
        {
          id: string;
          user_id: string;
          category_id: string | null;
          title: string;
          slug: string;
          description: string;
          thumbnail_url: string | null;
          playback_url: string | null;
          storage_path: string | null;
          duration: number | null;
          views_count: number;
          visibility: "public" | "unlisted" | "private";
          processing_status: "pending" | "processing" | "ready" | "failed";
          created_at: string;
          updated_at: string;
        },
        {
          user_id: string;
          category_id?: string | null;
          title: string;
          slug: string;
          description?: string;
          thumbnail_url?: string | null;
          playback_url?: string | null;
          storage_path?: string | null;
          duration?: number | null;
          visibility?: "public" | "unlisted" | "private";
          processing_status?: "pending" | "processing" | "ready" | "failed";
        },
        {
          category_id?: string | null;
          title?: string;
          slug?: string;
          description?: string;
          thumbnail_url?: string | null;
          playback_url?: string | null;
          storage_path?: string | null;
          duration?: number | null;
          visibility?: "public" | "unlisted" | "private";
          processing_status?: "pending" | "processing" | "ready" | "failed";
        }
      >;
      video_tags: T<
        { video_id: string; tag_id: string },
        { video_id: string; tag_id: string },
        { video_id?: string; tag_id?: string }
      >;
      comments: T<
        {
          id: string;
          video_id: string;
          user_id: string;
          parent_id: string | null;
          content: string;
          created_at: string;
          updated_at: string;
        },
        { video_id: string; user_id: string; parent_id?: string | null; content: string },
        { content?: string }
      >;
      reactions: T<
        {
          id: string;
          video_id: string;
          user_id: string;
          reaction_type: "like" | "dislike";
          created_at: string;
        },
        { video_id: string; user_id: string; reaction_type: "like" | "dislike" },
        { reaction_type?: "like" | "dislike" }
      >;
      playlists: T<
        {
          id: string;
          user_id: string;
          name: string;
          description: string;
          visibility: "public" | "unlisted" | "private";
          created_at: string;
          updated_at: string;
        },
        {
          user_id: string;
          name: string;
          description?: string;
          visibility?: "public" | "unlisted" | "private";
        },
        { name?: string; description?: string; visibility?: "public" | "unlisted" | "private" }
      >;
      playlist_videos: T<
        { playlist_id: string; video_id: string; position: number; created_at: string },
        { playlist_id: string; video_id: string; position?: number },
        { position?: number }
      >;
      watch_history: T<
        {
          id: string;
          user_id: string;
          video_id: string;
          watched_at: string;
          progress_seconds: number;
        },
        { user_id: string; video_id: string; progress_seconds?: number; watched_at?: string },
        { watched_at?: string; progress_seconds?: number }
      >;
      subscriptions: T<
        { id: string; subscriber_id: string; creator_id: string; created_at: string },
        { subscriber_id: string; creator_id: string },
        { subscriber_id?: string; creator_id?: string }
      >;
      notifications: T<
        {
          id: string;
          user_id: string;
          type: string;
          payload: Json;
          read_at: string | null;
          created_at: string;
        },
        { user_id: string; type: string; payload?: Json },
        { read_at?: string | null }
      >;
      reports: T<
        {
          id: string;
          reporter_id: string;
          video_id: string | null;
          comment_id: string | null;
          reason: string;
          description: string;
          status: "open" | "reviewing" | "resolved" | "dismissed";
          created_at: string;
          updated_at: string;
        },
        {
          reporter_id: string;
          video_id?: string | null;
          comment_id?: string | null;
          reason: string;
          description?: string;
        },
        { status?: "open" | "reviewing" | "resolved" | "dismissed" }
      >;
      admin_logs: T<
        {
          id: string;
          actor_id: string;
          action: string;
          target_type: string;
          target_id: string | null;
          detail: Json;
          created_at: string;
        },
        {
          actor_id: string;
          action: string;
          target_type: string;
          target_id?: string | null;
          detail?: Json;
        },
        { action?: string }
      >;
    };
    Views: Record<string, never>;
    Functions: { increment_video_views: { Args: { p_video_id: string }; Returns: void } };
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
}
export type ProfileRow = Database["public"]["Tables"]["profiles"]["Row"];
export type VideoRow = Database["public"]["Tables"]["videos"]["Row"];
export type CategoryRow = Database["public"]["Tables"]["categories"]["Row"];
export type CommentRow = Database["public"]["Tables"]["comments"]["Row"];
