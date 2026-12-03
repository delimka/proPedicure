import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { env } from "@/lib/env";
import { supabase } from "@/lib/supabase";
import type { Database } from "@/lib/database.types";
import { DEFAULT_SERVICES, sortServices, type Service } from "./catalog";

type ServiceInsert = Database["public"]["Tables"]["services"]["Insert"];

export const serviceKeys = {
  all: ["services"] as const,
  list: (scope: "public" | "admin") => [...serviceKeys.all, scope] as const,
};

export async function fetchServices(includeInactive: boolean): Promise<Service[]> {
  let query = supabase.from("services").select("*");
  if (!includeInactive) query = query.eq("is_active", true);
  const { data, error } = await query;
  if (error) throw error;
  // numeric comes back as a string
  return sortServices((data ?? []).map((s) => ({ ...s, price: Number(s.price) })));
}

declare global {
  interface Window {
    __SERVICES__?: Service[];
  }
}

// prices baked into the prerendered page, shown until the fresh list arrives
const prerendered = typeof window === "undefined" ? undefined : window.__SERVICES__;

export function useServices() {
  return useQuery({
    queryKey: serviceKeys.list("public"),
    queryFn: () =>
      env.isBackendConfigured ? fetchServices(false) : Promise.resolve(DEFAULT_SERVICES),
    initialData: prerendered,
    initialDataUpdatedAt: 0,
    staleTime: 5 * 60_000,
  });
}

export function useAdminServices() {
  return useQuery({ queryKey: serviceKeys.list("admin"), queryFn: () => fetchServices(true) });
}

export function useSaveService() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, values }: { id?: number; values: ServiceInsert }) => {
      const { error } = id
        ? await supabase.from("services").update(values).eq("id", id)
        : await supabase.from("services").insert(values);
      if (error) throw error;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: serviceKeys.all }),
  });
}

export function useDeleteService() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      const { error } = await supabase.from("services").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: serviceKeys.all }),
  });
}
