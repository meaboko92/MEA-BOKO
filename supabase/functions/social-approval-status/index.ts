import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return new Response(JSON.stringify({ error: "Method not allowed" }), {
    status: 405, headers: { ...corsHeaders, "Content-Type": "application/json" },
  });

  const token = (req.headers.get("Authorization") ?? "").replace(/^Bearer\\s+/i, "");
  if (!token) return new Response(JSON.stringify({ error: "Authentication required" }), {
    status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" },
  });

  const url = Deno.env.get("SUPABASE_URL");
  const key = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!url || !key) return new Response(JSON.stringify({ error: "Server configuration unavailable" }), {
    status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
  });

  const db = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
  const { data: auth, error: authError } = await db.auth.getUser(token);
  if (authError || !auth.user) return new Response(JSON.stringify({ error: "Invalid session" }), {
    status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
  if (auth.user.app_metadata?.role !== "admin") return new Response(JSON.stringify({ error: "Administrator access required" }), {
    status: 403, headers: { ...corsHeaders, "Content-Type": "application/json" },
  });

  const { data, error } = await db.rpc("get_social_approval_outbox_status");
  if (error) return new Response(JSON.stringify({ error: "Could not read approval outbox status" }), {
    status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
  });

  return new Response(JSON.stringify(data), {
    status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
});