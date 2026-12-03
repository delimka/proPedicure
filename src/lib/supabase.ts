import { createClient } from "@supabase/supabase-js";
import { env } from "./env";
import type { Database } from "./database.types";

export const supabase = createClient<Database>(
  env.supabaseUrl || "http://localhost:54321",
  env.supabaseAnonKey || "public-anon-key",
  {
    auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true },
  },
);
