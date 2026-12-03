import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { Database, Tables } from "@/lib/database.types";
import { env } from "@/lib/env";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/features/auth/auth-context";
import { normalizeTime, toDateKey } from "./schedule";

export type Booking = Tables<"bookings">;
type BookingInsert = Database["public"]["Tables"]["bookings"]["Insert"];

export const bookingKeys = {
  all: ["bookings"] as const,
  mine: (userId: string) => [...bookingKeys.all, "mine", userId] as const,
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

/** Occupied times for one day across all clients (no personal data — see booked_slots()). */
export function useBookedSlots(dateKey: string) {
  return useQuery({
    queryKey: bookingKeys.slots(dateKey),
    enabled: env.isBackendConfigured && Boolean(dateKey),
    staleTime: 20_000,
    refetchInterval: 60_000,
    queryFn: async () => {
      const { data, error } = await supabase.rpc("booked_slots", { p_from: dateKey, p_to: dateKey });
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

/** Characters that would break PostgREST's `or=(...)` syntax. */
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
      if (term) query = query.or(`name.ilike.%${term}%,email.ilike.%${term}%,phone.ilike.%${term}%`);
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
