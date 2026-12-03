import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { Database, Tables } from "@/lib/database.types";
import { env } from "@/lib/env";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/features/auth/auth-context";
import { normalizeTime, toDateKey } from "./schedule";

export type Booking = Tables<"bookings">;
type BookingInsert = Database["public"]["Tables"]["bookings"]["Insert"];
type GuestBookingArgs = Database["public"]["Functions"]["create_guest_booking"]["Args"];

export type BookingSummary = Pick<Booking, "id" | "date" | "time" | "service_ids"> & {
  guest_token?: string | null;
};

export const bookingKeys = {
  all: ["bookings"] as const,
  mine: (userId: string) => [...bookingKeys.all, "mine", userId] as const,
  guest: (tokens: string[]) => [...bookingKeys.all, "guest", tokens] as const,
  slots: (dateKey: string) => [...bookingKeys.all, "slots", dateKey] as const,
  admin: (params: AdminBookingParams) => [...bookingKeys.all, "admin", params] as const,
};

export function useMyBookings() {
  const { user } = useAuth();
  return useQuery({
    queryKey: bookingKeys.mine(user?.id ?? "anonymous"),
    enabled: env.isBackendConfigured && Boolean(user),
    queryFn: async () => {
      const { data, error } = await supabase
        .from("bookings")
        .select("*")
        .eq("user_id", user!.id)
        .order("date", { ascending: true })
        .order("time", { ascending: true });
      if (error) throw error;
      return data ?? [];
    },
  });
}

export function useBookedSlots(dateKey: string) {
  return useQuery({
    queryKey: bookingKeys.slots(dateKey),
    enabled: env.isBackendConfigured && Boolean(dateKey),
    staleTime: 20_000,
    refetchInterval: 60_000,
    queryFn: async () => {
      const { data, error } = await supabase.rpc("booked_slots", {
        p_from: dateKey,
        p_to: dateKey,
      });
      if (error) throw error;
      return new Set((data ?? []).map((row) => normalizeTime(row.time)));
    },
  });
}

export function useCreateBooking() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (values: BookingInsert) => {
      const { data, error } = await supabase.from("bookings").insert(values).select().single();
      if (error) throw error;
      return data;
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: bookingKeys.all }),
  });
}

const GUEST_TOKENS_KEY = "guest-bookings";
const MAX_GUEST_TOKENS = 20;

export function readGuestTokens(): string[] {
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(GUEST_TOKENS_KEY) ?? "[]");
    return Array.isArray(parsed) ? parsed.filter((t): t is string => typeof t === "string") : [];
  } catch {
    return [];
  }
}

function writeGuestTokens(tokens: string[]) {
  localStorage.setItem(GUEST_TOKENS_KEY, JSON.stringify(tokens.slice(-MAX_GUEST_TOKENS)));
}

export function useGuestBookings(enabled: boolean) {
  const tokens = readGuestTokens();
  return useQuery({
    queryKey: bookingKeys.guest(tokens),
    enabled: env.isBackendConfigured && enabled && tokens.length > 0,
    queryFn: async (): Promise<BookingSummary[]> => {
      const { data, error } = await supabase.rpc("guest_bookings", { p_tokens: tokens });
      if (error) throw error;
      const rows = data ?? [];
      const alive = new Set(rows.map((r) => r.guest_token));
      if (alive.size !== tokens.length) writeGuestTokens(tokens.filter((t) => alive.has(t)));
      return rows;
    },
  });
}

export function useCreateGuestBooking() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (args: GuestBookingArgs) => {
      const { data, error } = await supabase.rpc("create_guest_booking", args);
      if (error) throw error;
      writeGuestTokens([...readGuestTokens(), data]);
      return data;
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: bookingKeys.all }),
  });
}

export function useCancelGuestBooking() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (token: string) => {
      const { error } = await supabase.rpc("cancel_guest_booking", { p_token: token });
      if (error) throw error;
      writeGuestTokens(readGuestTokens().filter((t) => t !== token));
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: bookingKeys.all }),
  });
}

export function useCancelBooking() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      const { error } = await supabase.from("bookings").delete().eq("id", id);
      if (error) throw error;
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: bookingKeys.all }),
  });
}

export interface AdminBookingParams {
  search: string;
  upcomingOnly: boolean;
  page: number;
  pageSize: number;
}

function sanitizeSearch(value: string): string {
  return value.replace(/[,()%*\\]/g, " ").trim();
}

export function useAdminBookings(params: AdminBookingParams) {
  return useQuery({
    queryKey: bookingKeys.admin(params),
    placeholderData: keepPreviousData,
    queryFn: async () => {
      const from = params.page * params.pageSize;
      let query = supabase.from("bookings").select("*", { count: "exact" });
      const term = sanitizeSearch(params.search);
      if (term)
        query = query.or(`name.ilike.%${term}%,email.ilike.%${term}%,phone.ilike.%${term}%`);
      if (params.upcomingOnly) {
        query = query.gte("date", toDateKey(new Date())).order("date").order("time");
      } else {
        query = query.order("date", { ascending: false }).order("time", { ascending: false });
      }
      const { data, error, count } = await query.range(from, from + params.pageSize - 1);
      if (error) throw error;
      return { rows: data ?? [], total: count ?? 0 };
    },
  });
}

export function useDeleteBookings() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (ids: number[]) => {
      const { error } = await supabase.from("bookings").delete().in("id", ids);
      if (error) throw error;
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: bookingKeys.all }),
  });
}

export const closedDayKeys = {
  all: ["closed-days"] as const,
};

export function useClosedDays() {
  return useQuery({
    queryKey: closedDayKeys.all,
    enabled: env.isBackendConfigured,
    staleTime: 60_000,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("closed_days")
        .select("date")
        .gte("date", toDateKey(new Date()))
        .order("date");
      // the table may not exist yet before the migration is applied
      if (error) return new Set<string>();
      return new Set((data ?? []).map((row) => row.date));
    },
  });
}

export function useSetClosedDay() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ date, closed }: { date: string; closed: boolean }) => {
      const { error } = closed
        ? await supabase.from("closed_days").upsert({ date })
        : await supabase.from("closed_days").delete().eq("date", date);
      if (error) throw error;
    },
    onMutate: async ({ date, closed }) => {
      await queryClient.cancelQueries({ queryKey: closedDayKeys.all });
      const previous = queryClient.getQueryData<Set<string>>(closedDayKeys.all);
      const next = new Set(previous);
      if (closed) next.add(date);
      else next.delete(date);
      queryClient.setQueryData(closedDayKeys.all, next);
      return { previous };
    },
    onError: (_error, _vars, context) =>
      queryClient.setQueryData(closedDayKeys.all, context?.previous),
    onSettled: () => queryClient.invalidateQueries({ queryKey: closedDayKeys.all }),
  });
}

export function useBookingCountsByDay(from: string, to: string) {
  return useQuery({
    queryKey: [...bookingKeys.all, "counts", from, to],
    enabled: env.isBackendConfigured,
    queryFn: async () => {
      const { data, error } = await supabase.rpc("booked_slots", { p_from: from, p_to: to });
      if (error) throw error;
      const counts = new Map<string, number>();
      for (const row of data ?? []) counts.set(row.date, (counts.get(row.date) ?? 0) + 1);
      return counts;
    },
  });
}
