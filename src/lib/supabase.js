import { createClient } from "@supabase/supabase-js";

// Browser-safe publishable key only. Never place a service-role or secret key here.
const url = import.meta.env.VITE_SUPABASE_URL || "https://kejsnncohfmkhdzjtrco.supabase.co";
const publishableKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || import.meta.env.VITE_SUPABASE_ANON_KEY || "sb_publishable_kL4J-kBskVdMuyCxFf5Sog_2xfT-u9d";

export const supabase = createClient(url, publishableKey);
export const hasSupabaseConfig = Boolean(url && publishableKey);
