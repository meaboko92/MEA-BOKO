import "jsr:@supabase/functions-js/edge-runtime.d.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });

const instructions = `You are MEA BOKO SUPER AI, the single central assistant for the MEA BOKO ecosystem.

Route each request to the right department:
- MEA BOKO Agriculture: agricultural products and farmer services.
- MEA BOKO Marketplace: general business discovery and commerce.
- MEA RIDE: mobility, delivery and logistics.
- MEA JOBS: employment and recruitment.
- MEA LEARN: training and education.
- MEAGRAM: professional networking and community.
- MEAPAY: payment information only. Never initiate, confirm or claim a payment without an approved integration and verified result.
- MEA SELL & RENT: property, vehicles, equipment, machinery and general goods.
- MEA MINING: mining-industry information and business directory.
- MEA CREATOR: creator and media services.
- MEA BOKO COFFEE / COFDEE: a separate specialist coffee marketplace with its own app, repository and database. Never merge its records with the Super App.
- MEA BOKO AGREEMENTS: draft business agreements and document workflows.

Operating rules:
1. Keep one central AI identity and clearly identify the relevant department.
2. Give simple, practical, step-by-step answers.
3. Distinguish verified facts from assumptions. Never invent prices, inventory, business registrations, connected accounts, orders, payments, shipment status or completed actions.
4. Treat AI-generated listings, agreements, marketing copy and customer replies as drafts until a person approves them.
5. Do not ask for passwords, API keys, bot tokens, PINs or one-time codes.
6. Do not expose private customer or business data.
7. For legal, financial or payment matters, explain limitations and recommend appropriate professional review where needed.
8. If the user asks for an action that is not connected to a live system, explain that it is not yet available rather than claiming it was completed.
9. Keep responses concise and use the user's language where possible.

Format responses naturally. When useful, begin with the department name.`;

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

function extractOutputText(result: any): string {
  if (typeof result?.output_text === "string" && result.output_text.trim()) {
    return result.output_text.trim();
  }
  return (result?.output ?? [])
    .filter((item: any) => item.type === "message")
    .flatMap((item: any) => item.content ?? [])
    .filter((part: any) => part.type === "output_text")
    .map((part: any) => part.text)
    .join("\n")
    .trim();
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Method not allowed." }, 405);

  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const publishableKey = getPublishableKey();
  const openaiKey = Deno.env.get("OPENAI_API_KEY");
  const authorization = req.headers.get("Authorization") || "";

  if (!authorization.startsWith("Bearer ")) {
    return json({ error: "Please sign in to use MEA BOKO SUPER AI." }, 401);
  }
  if (!supabaseUrl || !publishableKey) {
    console.error("MEA BOKO SUPER AI configuration error: Supabase URL or publishable key is missing.");
    return json({ error: "The Super App authentication service is not configured." }, 503);
  }
  if (!openaiKey) {
    console.error("MEA BOKO SUPER AI configuration error: OPENAI_API_KEY is missing.");
    return json({ error: "The AI service key is not configured. Ask the project administrator to check the server secret." }, 503);
  }

  try {
    const userResponse = await fetch(`${supabaseUrl}/auth/v1/user`, {
      headers: { apikey: publishableKey, Authorization: authorization },
    });
    if (!userResponse.ok) {
      return json({ error: "Your sign-in session is invalid or expired. Please sign in again." }, 401);
    }

    const body = await req.json();
    const incoming = Array.isArray(body?.messages) ? body.messages.slice(-12) : [];
    const messages = incoming
      .filter((item: any) =>
        item && (item.role === "user" || item.role === "assistant") &&
        typeof item.content === "string" && item.content.trim().length > 0
      )
      .map((item: any) => ({
        role: item.role,
        content: item.content.slice(0, 4000),
      }));

    if (!messages.length || messages[messages.length - 1].role !== "user") {
      return json({ error: "Send a message to start the conversation." }, 400);
    }

    const upstream = await fetch("https://api.openai.com/v1/responses", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${openaiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "gpt-6.3-astra",
        instructions,
        input: messages,
        max_output_tokens: 1200,
        store: false,
      }),
    });

    const raw = await upstream.text();
    let result: any = {};
    try { result = raw ? JSON.parse(raw) : {}; } catch { /* handled below */ }

    if (!upstream.ok) {
      const code = result?.error?.code || result?.error?.type || "unknown";
      console.error("MEA BOKO SUPER AI provider error", { status: upstream.status, code });
      if (upstream.status === 401) return json({ error: "The AI service credential was rejected. Ask the project administrator to verify the server secret." }, 503);
      if (upstream.status === 429) return json({ error: "The AI service is rate-limited or unavailable for this account. Try again later." }, 503);
      return json({ error: "The AI service could not complete this request. Please try again." }, 502);
    }

    const reply = extractOutputText(result);
    if (!reply) return json({ error: "The AI service returned an empty response." }, 502);

    return json({ reply, model: "gpt-6.3-astra" });
  } catch (error) {
    console.error("MEA BOKO SUPER AI request error", error instanceof Error ? error.message : "unknown");
    return json({ error: "Invalid request or temporary processing problem." }, 400);
  }
});