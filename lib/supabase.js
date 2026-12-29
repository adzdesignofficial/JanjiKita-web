import { createClient } from "@supabase/supabase-js";

/**
 * Supabase client (Phase 7).
 *
 * Configuration comes from environment variables (see .env.example):
 *   VITE_SUPABASE_URL       — project URL, e.g. https://xyz.supabase.co
 *   VITE_SUPABASE_ANON_KEY  — the *publishable* anon key (safe in the
 *                             browser because Row Level Security protects
 *                             every table).
 *
 * NEVER put the `service_role` key here — it bypasses security entirely.
 *
 * When the variables are missing (no project connected yet), `supabase`
 * is null and the app keeps working in local demo mode.
 */
const url = import.meta.env.VITE_SUPABASE_URL;
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const isSupabaseConfigured = Boolean(url && anonKey);

export const supabase = isSupabaseConfigured ? createClient(url, anonKey) : null;
