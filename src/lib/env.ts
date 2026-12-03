const supabaseUrl = import.meta.env.VITE_SUPABASE_URL?.trim() ?? "";
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim() ?? "";

export const env = {
  supabaseUrl,
  supabaseAnonKey,
  /** False when the app runs without a Supabase project (demo / first run). */
  isBackendConfigured: Boolean(supabaseUrl && supabaseAnonKey),
} as const;
