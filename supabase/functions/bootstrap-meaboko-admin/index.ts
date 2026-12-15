import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });

function getPublishableKey(): string {
  const legacy = Deno.env.get("SUPABASE_ANON_KEY");
  if (legacy) return legacy;
  try {
    const keys = JSON.parse(Deno.env.get("SUPABASE_PUBLISHABLE_KEYS") || "{}");
    return keys.default || Object.values(keys)[0] || "";
  } catch {
    return "";
  }
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Method not allowed." }, 405);

  const authorization = req.headers.get("Authorization") || "";
  const token = authorization.startsWith("Bearer ") ? authorization.slice(7) : "";
  if (!token) return json({ error: "Sign in with the designated account first." }, 401);

  const url = Deno.env.get("SUPABASE_URL") || "";
  const anonKey = getPublishableKey();
  const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || "";
  if (!url || !anonKey || !serviceRoleKey) {
    console.error("Admin bootstrap configuration is missing required Supabase environment variables.");
    return json({ error: "Admin setup is not configured. No account changes were made." }, 503);
  }

  try {
    // Verify the caller's JWT with Supabase Auth. Never accept a user ID or email from the request body.
    const authResponse = await fetch(`${url}/auth/v1/user`, {
      headers: { apikey: anonKey, Authorization: `Bearer ${token}` },
    });
    if (!authResponse.ok) return json({ error: "Your session is invalid or expired. Sign in again." }, 401);

    const caller = await authResponse.json();
    const allowedEmail = "meaboko11@gmail.com";
    if (String(caller?.email || "").toLowerCase() !== allowedEmail) {
      return json({ error: "This one-time administrator setup is restricted to the designated account." }, 403);
    }
    if (!caller?.email_confirmed_at && !caller?.confirmed_at) {
      return json({ error: "Confirm the account email before administrator setup." }, 403);
    }

    const adminClient = createClient(url, serviceRoleKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    });
    const { data: existing, error: getError } = await adminClient.auth.admin.getUserById(caller.id);
    if (getError || !existing?.user) {
      console.error("Unable to load target Auth user:", getError?.message || "user not found");
      return json({ error: "Could not verify the registered account. No changes were made." }, 500);
    }

    const currentMeta = existing.user.app_metadata || {};
    const currentRoles = Array.isArray(currentMeta.roles) ? currentMeta.roles : [];
    if (currentMeta.role === "admin" || currentMeta.is_admin === true || currentRoles.includes("admin")) {
      return json({ status: "already_admin", email: allowedEmail, message: "Administrator access is already configured." });
    }

    const nextMeta = {
      ...currentMeta,
      role: "admin",
      roles: [...new Set([...currentRoles, "admin"])],
      is_admin: true,
    };
    const { data: updated, error: updateError } = await adminClient.auth.admin.updateUserById(
      caller.id,
      { app_metadata: nextMeta },
    );
    if (updateError || !updated?.user) {
      console.error("Administrator metadata update failed:", updateError?.message || "unknown error");
      return json({ error: "Administrator role could not be assigned. No changes were confirmed." }, 500);
    }

    return json({
      status: "admin_assigned",
      email: allowedEmail,
      role: updated.user.app_metadata?.role || "admin",
      message: "Administrator role assigned. Sign out and sign in again to refresh the session.",
    });
  } catch (error) {
    console.error("Admin bootstrap failed:", error instanceof Error ? error.message : "unknown error");
    return json({ error: "Unexpected setup error. No success was recorded." }, 500);
  }
});
