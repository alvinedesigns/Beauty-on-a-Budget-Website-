import { createClient, type User } from '@supabase/supabase-js';

const env = import.meta.env;
const supabaseUrl = env.NEXT_PUBLIC_SUPABASE_URL ?? env.VITE_SUPABASE_URL;
const supabaseKey =
  env.NEXT_PUBLIC_SUPABASE_ANON_KEY ??
  env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ??
  env.VITE_SUPABASE_ANON_KEY;

export const supabase = supabaseUrl && supabaseKey ? createClient(supabaseUrl, supabaseKey) : null;

// app_metadata is set only by the Supabase Admin API, so users cannot grant themselves staff access.
export function isStaffUser(user: User | null | undefined): boolean {
  return user?.app_metadata?.role === 'admin';
}
