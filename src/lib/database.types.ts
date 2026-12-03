/**
 * Database types for supabase-js. Mirrors supabase/migrations/0001_initial_schema.sql.
 * Regenerate with: npx supabase gen types typescript --project-id <ref> > src/lib/database.types.ts
 */
export type ServiceCategory = "medical" | "aesthetic" | "therapy";

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: { id: string; full_name: string; phone: string; email: string; created_at: string };
        Insert: { id: string; full_name?: string; phone?: string; email?: string; created_at?: string };
        Update: { full_name?: string; phone?: string; email?: string };
        Relationships: [];
      };
      services: {
        Row: {
          id: number;
          category: ServiceCategory;
          name_et: string;
          name_en: string;
          name_ru: string;
          duration_minutes: number;
          price: number;
          sort_order: number;
          is_active: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          category?: ServiceCategory;
          name_et: string;
          name_en: string;
          name_ru: string;
          duration_minutes: number;
          price: number;
          sort_order?: number;
          is_active?: boolean;
        };
        Update: Partial<Database["public"]["Tables"]["services"]["Insert"]>;
        Relationships: [];
      };
      bookings: {
        Row: {
          id: number;
          user_id: string;
          date: string;
          time: string;
          name: string;
          email: string;
          phone: string;
          comment: string;
          service_ids: number[];
          created_at: string;
        };
        Insert: {
          user_id?: string;
          date: string;
          time: string;
          name: string;
          email: string;
          phone?: string;
          comment?: string;
          service_ids: number[];
        };
        Update: Partial<Database["public"]["Tables"]["bookings"]["Insert"]>;
        Relationships: [];
      };
      gallery: {
        Row: {
          id: number;
          image_url: string;
          storage_path: string;
          uploaded_by: string | null;
          created_at: string;
        };
        Insert: { image_url: string; storage_path?: string; uploaded_by?: string | null };
        Update: { image_url?: string; storage_path?: string };
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: {
      booked_slots: {
        Args: { p_from: string; p_to: string };
        Returns: { date: string; time: string }[];
      };
      is_admin: { Args: Record<string, never>; Returns: boolean };
    };
    Enums: { service_category: ServiceCategory };
    CompositeTypes: Record<string, never>;
  };
}

export type Tables<T extends keyof Database["public"]["Tables"]> =
  Database["public"]["Tables"][T]["Row"];
