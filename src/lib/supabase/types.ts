// Hand-written to match supabase/migrations/0001_initial_schema.sql.
// Can be regenerated later with `supabase gen types typescript`.

export type Profile = {
  id: string;
  display_name: string | null;
  city: string | null;
  region: string | null;
  country: string | null;
  lat: number | null;
  lng: number | null;
  couple_id: string | null;
  notify_email: boolean;
  created_at: string;
  updated_at: string;
};

export type Couple = {
  id: string;
  invite_code: string;
  created_by: string | null;
  created_at: string;
  paired_at: string | null;
};

export type Letter = {
  id: string;
  couple_id: string;
  sender_id: string;
  recipient_id: string | null;
  body: string;
  status: "draft" | "sent";
  from_city: string | null;
  to_city: string | null;
  distance_km: number | null;
  from_lat: number | null;
  from_lng: number | null;
  to_lat: number | null;
  to_lng: number | null;
  sent_at: string | null;
  deliver_at: string | null;
  read_at: string | null;
  notified_at: string | null;
  created_at: string;
  updated_at: string;
};

type Table<Row, Insert, Update> = { Row: Row; Insert: Insert; Update: Update; Relationships: [] };

export type Database = {
  public: {
    Tables: {
      profiles: Table<Profile, Partial<Profile> & { id: string }, Partial<Pick<Profile, "display_name" | "notify_email">>>;
      couples: Table<Couple, never, never>;
      letters: Table<Letter, { couple_id: string; body?: string }, { body?: string }>;
    };
    Views: Record<string, never>;
    Functions: {
      my_couple_id: { Args: Record<string, never>; Returns: string | null };
      create_invite: { Args: Record<string, never>; Returns: string };
      join_couple: { Args: { p_code: string }; Returns: string };
      send_letter: { Args: { p_letter: string }; Returns: Letter };
      update_location: {
        Args: { p_target: string; p_city: string; p_region: string; p_country: string; p_lat: number; p_lng: number };
        Returns: undefined;
      };
      mark_read: { Args: { p_letter: string }; Returns: undefined };
      delete_account: { Args: Record<string, never>; Returns: undefined };
    };
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};
