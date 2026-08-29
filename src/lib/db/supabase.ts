import { createClient } from '@supabase/supabase-js';
import { APP_CONFIG } from '@/lib/config';

export function getSupabaseClient() {
  if (!APP_CONFIG.supabase.url || !APP_CONFIG.supabase.anonKey) {
    return null;
  }
  return createClient(APP_CONFIG.supabase.url, APP_CONFIG.supabase.anonKey);
}

export function getSupabaseAdminClient() {
  if (!APP_CONFIG.supabase.url || !APP_CONFIG.supabase.serviceKey) {
    return null;
  }
  return createClient(APP_CONFIG.supabase.url, APP_CONFIG.supabase.serviceKey);
}

export const isSupabaseConfigured = Boolean(
  APP_CONFIG.supabase.url && APP_CONFIG.supabase.serviceKey
);
