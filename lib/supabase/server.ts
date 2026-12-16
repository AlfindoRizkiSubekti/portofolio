import { createClient } from "@supabase/supabase-js";

/**
 * Client Supabase untuk Server Components (membaca data publik tanpa cookie
 * agar halaman bisa di-cache / di-revalidate).
 */
export function createServerSupabase() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) throw new Error("Supabase belum dikonfigurasi (.env.local)");
  return createClient(url, key, { auth: { persistSession: false } });
}
