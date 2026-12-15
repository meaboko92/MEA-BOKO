import "jsr:@supabase/functions-js/edge-runtime.d.ts";

type ChatMessage = { role: "user" | "assistant"; content: string };

const allowedOrigins = (Deno.env.get("CENTRAL_AI_ALLOWED_ORIGINS") || "")
  .split(",").map((value) => value.trim()).filter(Boolean);

function corsHeaders(origin: string | null): Record<string, string> {
  const allowed = origin && (allowedOrigins.length === 0 || allowedOrigins.includes(origin));
  return {
    "Access-Control-Allow-Origin": allowed && origin ? origin : (allowedOrigins.length === 0 ? "*" : "null"),
    "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Vary": "Origin",
  };
}

function json(body: unknown, status: number, headers: Record<string, string>) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...headers, "Content-Type": "application/json", "Cache-Control": "no-store" },
  });
}

const systemPrompt = `You are MEA BOKO CENTRAL AI, the central assistant for the MEA BOKO SUPER APP.
You coordinate requests across business departments while respecting their separate data ownership and permissions.
The independent MEA BOKO Coffee Ethiopia / COFDEE application remains a separate system; never imply that its database or credentials are shared.
Be clear about what is confirmed, what is planned, and what requires administrator approval.
You do not have connected business tools in this initial gateway. Never claim to have changed repositories, deployed software, sent messages, published content, changed payments, or modified customer records.
For external actions, explain the proposed action and request the required approval through the proper workflow.
Protect credentials and personal information. Never ask users to paste API keys, passwords, access tokens, or private customer data into chat.
Use concise, practical language. Support English, Afaan Oromo, and Amharic when requested.`;

Deno.serve(async (req: Request) => {
  const headers = corsHeaders(req.headers.get("Origin"));
  if (req.method === "OPTIONS") return new Response("ok", { headers });
  if (req.method !== "POST") return json({ error: "Method not allowed." }, 405, headers);

  const authorization = req.headers.get("Authorization") || "";
  const token = authorization.startsWith("Bearer ") ? authorization.slice(7) : "";
  if (!token) return json({ error: "Sign in to MEA BOKO before using Central AI." }, 401, headers);

  const supabaseUrl = Deno.env.get("SUPABASE_URL") || "";
  const publishableKey = Deno.env.get("SUPABASE_ANON_KEY") || Deno.env.get("SUPABASE_PUBLISHABLE_KEY") || "";
  if (!supabaseUrl || !publishableKey) {
    return json({ error: "Central AI authentication is not configured. No request was sent to an AI provider." }, 503, headers);
  }

  try {
    const authResponse = await fetch(`${supabaseUrl}/auth/v1/user`, {
      headers: { apikey: publishableKey, Authorization: `Bearer ${token}` },
    });
    if (!authResponse.ok) return json({ error: "Your session is invalid or expired. Sign in again." }, 401, headers);
    const caller = await authResponse.json();
    if (!caller?.id) return json({ error: "Unable to verify your MEA BOKO account." }, 401, headers);

    const body = await req.json();
    const messages = body?.messages;
    if (!Array.isArray(messages) || messages.length < 1 || messages.length > 12) {
      return json({ error: "Send between 1 and 12 chat messages." }, 400, headers);
    }

    const safeMessages: ChatMessage[] = [];
    for (const message of messages) {
      if (!message || !["user", "assistant"].includes(message.role) ||
          typeof message.content !== "string" || !message.content.trim() ||
          message.content.length > 6000) {
        return json({ error: "Each message must have a valid role and contain 1–6,000 characters." }, 400, headers);
      }
      safeMessages.push({ role: message.role, content: message.content.trim() });
    }
    if (safeMessages[safeMessages.length - 1]?.role !== "user") {
      return json({ error: "The last chat message must be from the user." }, 400, headers);
    }

    const provider = (Deno.env.get("CENTRAL_AI_PROVIDER") || "openai").toLowerCase();
    const isXai = provider === "xai";
    if (!isXai && provider !== "openai") {
      return json({ error: "CENTRAL_AI_PROVIDER must be openai or xai." }, 503, headers);
    }
    const apiKey = Deno.env.get(isXai ? "XAI_API_KEY" : "OPENAI_API_KEY") || "";
    if (!apiKey) return json({ error: `Central AI provider is not configured. Add the ${isXai ? "XAI_API_KEY" : "OPENAI_API_KEY"} secret in Supabase.` }, 503, headers);

    const endpoint = isXai ? "https://api.x.ai/v1/chat/completions" : "https://api.openai.com/v1/chat/completions";
    const model = Deno.env.get(isXai ? "XAI_MODEL" : "OPENAI_MODEL") || (isXai ? "grok-3-mini" : "gpt-4o-mini");
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 30000);
    let providerResponse: Response;
    try {
      providerResponse = await fetch(endpoint, {
        method: "POST",
        headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          model,
          temperature: 0.3,
          max_tokens: 1200,
          messages: [{ role: "system", content: systemPrompt }, ...safeMessages],
        }),
        signal: controller.signal,
      });
    } finally {
      clearTimeout(timeout);
    }

    if (!providerResponse.ok) {
      console.error("Central AI provider returned HTTP", providerResponse.status);
      return json({ error: "The AI provider could not complete this request. Check provider configuration or try again." }, 502, headers);
    }
    const result = await providerResponse.json();
    const answer = result?.choices?.[0]?.message?.content;
    if (typeof answer !== "string" || !answer.trim()) {
      return json({ error: "The AI provider returned an empty response." }, 502, headers);
    }

    return json({ answer: answer.trim(), provider, model }, 200, headers);
  } catch (error) {
    if (error instanceof Error && error.name === "AbortError") {
      return json({ error: "Central AI timed out. Please try again." }, 504, headers);
    }
    console.error("Central AI request failed:", error instanceof Error ? error.message : "unknown error");
    return json({ error: "Central AI could not process this request." }, 500, headers);
  }
});
