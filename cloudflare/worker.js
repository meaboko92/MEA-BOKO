const corsHeaders = (origin) => ({
  "Access-Control-Allow-Origin": origin,
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
  "Vary": "Origin"
});

export default {
  async fetch(request, env) {
    const origin = request.headers.get("Origin") || "";
    if (!env.ALLOWED_ORIGIN || origin !== env.ALLOWED_ORIGIN) {
      return new Response("Forbidden", { status: 403 });
    }

    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: corsHeaders(origin) });
    }
    if (request.method !== "POST") {
      return new Response("Method not allowed", { status: 405, headers: corsHeaders(origin) });
    }
    if (!env.MAKE_WEBHOOK_URL) {
      return Response.json({ error: "AI service is not configured" }, { status: 503, headers: corsHeaders(origin) });
    }

    const contentType = request.headers.get("Content-Type") || "";
    if (!contentType.includes("application/json")) {
      return Response.json({ error: "JSON required" }, { status: 415, headers: corsHeaders(origin) });
    }

    let payload;
    try {
      const raw = await request.text();
      if (raw.length > 8000) return Response.json({ error: "Message too large" }, { status: 413, headers: corsHeaders(origin) });
      payload = JSON.parse(raw);
    } catch {
      return Response.json({ error: "Invalid JSON" }, { status: 400, headers: corsHeaders(origin) });
    }

    const message = typeof payload.message === "string" ? payload.message.trim() : "";
    if (!message || message.length > 2000) {
      return Response.json({ error: "Message must be 1–2000 characters" }, { status: 400, headers: corsHeaders(origin) });
    }

    try {
      const upstream = await fetch(env.MAKE_WEBHOOK_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message,
          channel: "super-app",
          conversation_id: String(payload.conversation_id || "web-visitor").slice(0, 100),
          user_name: "website-visitor"
        })
      });
      const body = await upstream.text();
      return new Response(body, {
        status: upstream.status,
        headers: { ...corsHeaders(origin), "Content-Type": upstream.headers.get("Content-Type") || "application/json", "Cache-Control": "no-store" }
      });
    } catch {
      return Response.json({ error: "AI service temporarily unavailable" }, { status: 502, headers: corsHeaders(origin) });
    }
  }
};
