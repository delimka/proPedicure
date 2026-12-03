import { createClient } from "@supabase/supabase-js";
import { env } from "./env";
import type { Database } from "./database.types";

/**
 * Single browser client. Supabase persists the session in localStorage and refreshes
 * tokens itself; `detectSessionInUrl` is required for e-mail links (sign-up, recovery).
 * Placeholder values keep the app renderable before a project is configured.
 */
export const supabase = createClient<Database>(
  env.supabaseUrl || "http://localhost:54321",
  env.supabaseAnonKey || "public-anon-key",
  {
    auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true },
  },
);
