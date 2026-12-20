import "jsr:@supabase/functions-js/edge-runtime.d.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Content-Type": "application/json",
};

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: corsHeaders });
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Method not allowed." }, 405);

  const authorization = req.headers.get("Authorization") || "";
  if (!authorization.startsWith("Bearer ")) {
    return json({ error: "A signed-in MEA BOKO session is required." }, 401);
  }

  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const publicKey = Deno.env.get("SUPABASE_ANON_KEY") || Deno.env.get("SUPABASE_PUBLISHABLE_KEY");
  const gatewayUrl = Deno.env.get("CENTRAL_AI_GATEWAY_URL");
  const gatewayToken = Deno.env.get("CENTRAL_AI_API_TOKEN");

  if (!supabaseUrl || !publicKey) {
    return json({ error: "Supabase authentication is not configured on the server." }, 503);
  }
  if (!gatewayUrl || !gatewayToken) {
    return json({ error: "Central AI gateway credentials are not configured. Ask an administrator to finish server-side setup." }, 503);
  }

  // Validate the caller's access token against Supabase Auth before using the private gateway token.
  const authBase = supabaseUrl.endsWith("/") ? supabaseUrl.slice(0, -1) : supabaseUrl;
  let userResponse: Response;
  try {
    userResponse = await fetch(`${authBase}/auth/v1/user`, {
      method: "GET",
      headers: {
        "apikey": publicKey,
        "Authorization": authorization,
      },
    });
  } catch {
    return json({ error: "Supabase authentication could not be reached. Please try again shortly." }, 502);
  }
  if (!userResponse.ok) {
    return json({ error: "Your MEA BOKO session is invalid or expired. Please sign in again." }, 401);
  }

  let input: { agent?: unknown; message?: unknown };
  try {
    input = await req.json();
  } catch {
    return json({ error: "Request body must be valid JSON." }, 400);
  }

  const allowedAgents = new Set(["general", "trade", "marketplace", "support"]);
  const agent = typeof input.agent === "string" ? input.agent : "general";
  const message = typeof input.message === "string" ? input.message.trim() : "";
  if (!allowedAgents.has(agent)) return json({ error: "Unsupported Central AI department." }, 400);
  if (!message || message.length > 1200) return json({ error: "Message must contain 1–1200 characters." }, 400);

  const gatewayBase = gatewayUrl.endsWith("/") ? gatewayUrl.slice(0, -1) : gatewayUrl;
  let upstream: Response;
  try {
    upstream = await fetch(`${gatewayBase}/v1/dispatch`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${gatewayToken}`,
      },
      body: JSON.stringify({ agent, message }),
    });
  } catch {
    return json({ error: "The Central AI gateway could not be reached. Please try again shortly." }, 502);
  }

  const payload = await upstream.json().catch(() => ({}));
  if (!upstream.ok) {
    return json({ error: typeof payload?.error === "string" ? payload.error : "The Central AI gateway returned an error." }, 502);
  }
  const reply = typeof payload?.response === "string" ? payload.response : "";
  if (!reply.trim()) return json({ error: "The Central AI gateway returned an empty response." }, 502);

  return json({
    reply,
    department: typeof payload?.agent === "string" ? payload.agent : "MEA BOKO CENTRAL AI GATEWAY",
  });
});
