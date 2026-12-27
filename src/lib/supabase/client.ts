import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type { Database } from './database.types';

const supabaseUrl = (process.env.NEXT_PUBLIC_SUPABASE_URL || '').trim();
const supabaseAnonKey = (process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '').trim();

export const isSupabaseConfigured = /^https?:\/\//i.test(supabaseUrl) && supabaseAnonKey.length > 20;

let browserClient: SupabaseClient<Database> | null = null;

export function getSupabaseClient(): SupabaseClient<Database> | null {
  if (!isSupabaseConfigured) return null;
  if (!browserClient) {
    browserClient = createClient<Database>(supabaseUrl, supabaseAnonKey, {
      auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: false },
    });
  }
  return browserClient;
}

export const CMS_TABLES = ['temples', 'poojas', 'temple_poojas', 'online_pujas', 'banners', 'nav_buttons', 'site_sections', 'site_settings', 'media'] as const;
export type CmsTable = (typeof CMS_TABLES)[number];
/** Admin-only table: do not subscribe to it on public pages (visitors cannot read bookings). */
export const ADMIN_REALTIME_TABLES = [...CMS_TABLES, 'booking_requests'] as const;
