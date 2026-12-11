import { createClient } from "@supabase/supabase-js";

// These are public browser credentials. Database access is protected by Supabase RLS.
const url = import.meta.env.VITE_SUPABASE_URL || "https://kejsnncohfmkhdzjtrco.supabase.co";
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || "sb_publishable_kL4J-kBskVdMuyCxFf5Sog_2xfT-u9d";

export const supabase = createClient(url, anonKey);
export const hasSupabaseConfig = true;
