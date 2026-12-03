import type { User } from "@supabase/supabase-js";

export function isAdminUser(user: User | null | undefined): boolean {
  return user?.app_metadata?.role === "super-admin";
}

export function displayName(user: User | null | undefined): string {
  const meta = user?.user_metadata as { full_name?: string } | undefined;
  return meta?.full_name?.trim() || user?.email || "";
}
