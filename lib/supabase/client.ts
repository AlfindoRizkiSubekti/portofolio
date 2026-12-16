import { createClient } from "@supabase/supabase-js";

/**
 * Client Supabase untuk browser (dipakai form kontak).
 * Memakai anon key, aman dipublikasikan selama Row Level Security aktif (lihat supabase/schema.sql).
 */
export function createBrowserSupabase() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) throw new Error("Supabase belum dikonfigurasi (.env.local)");
  return createClient(url, key);
}
