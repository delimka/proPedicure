import type { User } from "@supabase/supabase-js";
import { formatPersonName } from "@/lib/format";

export function isAdminUser(user: User | null | undefined): boolean {
  return user?.app_metadata?.role === "super-admin";
}

export function displayName(user: User | null | undefined): string {
  const meta = user?.user_metadata as { full_name?: string } | undefined;
  return (meta?.full_name && formatPersonName(meta.full_name)) || user?.email || "";
}
