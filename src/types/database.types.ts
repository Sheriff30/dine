/** The part of the shared Supabase project that belongs to this app: the `dine` schema. */
type Tables = {
  reservations: {
    Row: {
      id: string;
      number: number;
      user_id: string | null;
      starts_at: string;
      people: number;
      name: string;
      email: string;
      status: string;
      created_at: string;
    };
    Insert: never;
    Update: never;
    Relationships: [];
  };
};

type Functions = {
  is_staff: { Args: Record<string, never>; Returns: boolean };
  free_times: { Args: { day: string; people: number }; Returns: { starts_at: string }[] };
  book_table: { Args: { reservation_id: string; at: string; people: number; name: string; email: string }; Returns: unknown };
  claim: { Args: { ids: string[] }; Returns: number };
  cancel_reservation: { Args: { reservation_id: string }; Returns: undefined };
  set_status: { Args: { reservation_id: string; next_status: string }; Returns: undefined };
};

export type Database = {
  dine: {
    Tables: Tables;
    Views: Record<string, never>;
    Functions: Functions;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};
