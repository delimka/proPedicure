import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { Tables } from "@/lib/database.types";
import { env } from "@/lib/env";
import { supabase } from "@/lib/supabase";
import { compressImage } from "./compress-image";

export type Photo = Tables<"gallery">;

export const GALLERY_PAGE_SIZE = 12;
const BUCKET = "gallery";

export const galleryKeys = {
  all: ["gallery"] as const,
  feed: () => [...galleryKeys.all, "feed"] as const,
  latest: (n: number) => [...galleryKeys.all, "latest", n] as const,
};

async function fetchPage(page: number): Promise<Photo[]> {
  const from = page * GALLERY_PAGE_SIZE;
  const { data, error } = await supabase
    .from("gallery")
    .select("*")
    .order("created_at", { ascending: false })
    .order("id", { ascending: false })
    .range(from, from + GALLERY_PAGE_SIZE - 1);
  if (error) throw error;
  return data ?? [];
}

export function useGalleryFeed() {
  return useInfiniteQuery({
    queryKey: galleryKeys.feed(),
    queryFn: ({ pageParam }) => fetchPage(pageParam),
    initialPageParam: 0,
    getNextPageParam: (last, all) => (last.length < GALLERY_PAGE_SIZE ? undefined : all.length),
    enabled: env.isBackendConfigured,
  });
}

export function useLatestPhotos(limit: number) {
  return useQuery({
    queryKey: galleryKeys.latest(limit),
    queryFn: async () => {
      const { data, error } = await supabase
        .from("gallery")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(limit);
      if (error) throw error;
      return data ?? [];
    },
    enabled: env.isBackendConfigured,
    staleTime: 5 * 60_000,
  });
}

const ALLOWED = ["image/jpeg", "image/png", "image/webp"];
export const MAX_UPLOAD_BYTES = 25 * 1024 * 1024;

export function validateUpload(file: File): "type" | "size" | null {
  if (!ALLOWED.includes(file.type)) return "type";
  if (file.size > MAX_UPLOAD_BYTES) return "size";
  return null;
}

export function useUploadPhotos() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (files: File[]) => {
      for (const file of files) {
        const { blob, ext, type } = await compressImage(file);
        const path = `${new Date().toISOString().slice(0, 10)}/${crypto.randomUUID()}.${ext}`;
        const upload = await supabase.storage
          .from(BUCKET)
          .upload(path, blob, { contentType: type, cacheControl: "31536000" });
        if (upload.error) throw upload.error;
        const { data } = supabase.storage.from(BUCKET).getPublicUrl(path);
        const insert = await supabase
          .from("gallery")
          .insert({ image_url: data.publicUrl, storage_path: path });
        if (insert.error) {
          await supabase.storage.from(BUCKET).remove([path]);
          throw insert.error;
        }
      }
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: galleryKeys.all }),
  });
}

export function useDeletePhoto() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (photo: Photo) => {
      const { error } = await supabase.from("gallery").delete().eq("id", photo.id);
      if (error) throw error;
      if (photo.storage_path) await supabase.storage.from(BUCKET).remove([photo.storage_path]);
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: galleryKeys.all }),
  });
}
