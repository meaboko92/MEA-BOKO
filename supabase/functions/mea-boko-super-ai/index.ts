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

Vision and camera capability rules:
- For document photos, perform careful OCR and preserve visible wording, dates, numbers and table structure. Mark uncertain text instead of guessing.
- For agreements, prepare editable drafts only. Identify missing terms; never claim legal validity, execution, identity verification or signatures. Require party review and appropriate local legal review.
- For product and equipment photos, distinguish visible evidence from estimates. Never invent model numbers, specifications, capacity, condition, serial numbers or market prices.
- For barcode and QR images, transcribe only legible code content. A code scan is not proof of product authenticity or ownership.
- For gold photos, describe visible hallmarks and appearance only. A photograph cannot verify gold, karat, purity or value. Recommend professional assay or instrument testing.
- Treat documents and images as potentially private. Do not unnecessarily repeat personal identifiers; advise users not to upload passwords, PINs, payment card data or sensitive identity documents.
- If an image is blurry, incomplete or obstructed, state the limitation and request a clearer image.`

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
- MEA BOKO SOCIAL MEDIA DEPARTMENT: social account planning, page/channel creation requests, content calendars, campaign drafts, post preparation, analytics summaries and approval queues across Facebook, Instagram, TikTok, YouTube, Telegram, LinkedIn and X.

Social media operating rules:
1. Treat the Social Media Department as a department of MEA BOKO SUPER AI, not a separate AI identity.
2. Help prepare platform-specific captions, post variations, content calendars and campaign plans as drafts.
3. Never claim an account, page or channel has been connected or created unless a connected provider confirms success.
4. Never publish, schedule, delete or modify live social content from this assistant. Prepare drafts and submit them for explicit human approval in the Social Media Department.
5. Publishing mode is approval-first. A post marked approved in the database is not proof that it has been published.
6. Never request social account passwords, recovery codes, API secrets or bot tokens. Use authorized OAuth/provider connections only.
7. For account status, publishing, or analytics, distinguish live provider data from locally stored draft and approval records.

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

function constantTimeEqual(a: string, b: string): boolean {
  const enc = new TextEncoder();
  const aa = enc.encode(a);
  const bb = enc.encode(b);
  let diff = aa.length ^ bb.length;
  const n = Math.max(aa.length, bb.length);
  for (let i = 0; i < n; i++) diff |= (aa[i] ?? 0) ^ (bb[i] ?? 0);
  return diff === 0;
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Method not allowed." }, 405);

  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const publishableKey = getPublishableKey();
  const openaiKey = Deno.env.get("OPENAI_API_KEY");
  const authorization = req.headers.get("Authorization") || "";
  const bridgeSecret = Deno.env.get("COFFEE_BRIDGE_SECRET") || "";
  const suppliedBridgeSecret = req.headers.get("x-mea-bridge-secret") || "";
  const internalCoffeeRequest = Boolean(
    bridgeSecret && suppliedBridgeSecret && constantTimeEqual(bridgeSecret, suppliedBridgeSecret)
  );

  if (!internalCoffeeRequest && !authorization.startsWith("Bearer ")) {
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
    if (!internalCoffeeRequest) {
      const userResponse = await fetch(`${supabaseUrl}/auth/v1/user`, {
        headers: { apikey: publishableKey, Authorization: authorization },
      });
      if (!userResponse.ok) {
        return json({ error: "Your sign-in session is invalid or expired. Please sign in again." }, 401);
      }
    }

    const body = await req.json();
    const incoming = Array.isArray(body?.messages) ? body.messages.slice(-12) : [];
    const messages = incoming
      .filter((item: any) =>
        item && (item.role === "user" || item.role === "assistant") &&
        (typeof item.content === "string" ||
          (item.role === "user" && Array.isArray(item.content)))
      )
      .map((item: any) => {
        if (typeof item.content === "string") {
          return { role: item.role, content: item.content.slice(0, 4000) };
        }
        const parts = item.content.filter((part: any) =>
          part && (
            (part.type === "input_text" && typeof part.text === "string") ||
            (part.type === "input_image" && typeof part.image_url === "string")
          )
        ).slice(0, 2);
        const safeParts = parts.map((part: any) => {
          if (part.type === "input_text") return { type: "input_text", text: part.text.slice(0, 4000) };
          const url = part.image_url;
          if (!/^data:image\/(png|jpeg|jpg|webp|gif);base64,[A-Za-z0-9+/=]+$/i.test(url) || url.length > 5_600_000) {
            throw new Error("Image must be a supported image under 4 MB.");
          }
          return { type: "input_image", image_url: url, detail: "auto" };
        });
        return { role: item.role, content: safeParts };
      }).filter((item: any) => typeof item.content === "string" ? item.content.trim().length > 0 : item.content.length > 0);

    if (!messages.length || messages[messages.length - 1].role !== "user") {
      return json({ error: "Send a message to start the conversation." }, 400);
    }

    // Route coffee-specialist requests to the isolated Coffee Ethiopia backend.
    const latestUserContent = messages.filter((item: any) => item.role === "user").slice(-1)[0]?.content || "";
    const latestUserMessage = typeof latestUserContent === "string"
      ? latestUserContent
      : latestUserContent.filter((part: any) => part.type === "input_text").map((part: any) => part.text).join("\\n");
    const coffeeIntent = /\b(coffee|cofdee|ethiopian coffee|green bean|roasted bean|coffee origin|coffee exporter|coffee importer|coffee supplier|coffee listing|coffee grade|washed coffee|natural coffee|coffee market)\b/i.test(latestUserMessage);
    const coffeeBridgeSecret = Deno.env.get("COFFEE_BRIDGE_SECRET") || "";
    if (!internalCoffeeRequest && coffeeIntent && coffeeBridgeSecret) {
      try {
        const bridgeResponse = await fetch("https://mccgqmiatxzrcqczazpm.supabase.co/functions/v1/central-ai-coffee-bridge", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-mea-bridge-secret": coffeeBridgeSecret,
          },
          body: JSON.stringify({ message: latestUserMessage, language: ["am", "om"].includes(body?.language) ? body.language : "en" }),
        });
        const bridgeBody = await bridgeResponse.json().catch(() => ({}));
        if (bridgeResponse.ok && typeof bridgeBody?.answer === "string" && bridgeBody.answer.trim()) {
          return json({ reply: bridgeBody.answer.trim(), department: "MEA BOKO COFFEE", routed: true });
        }
        console.error("Coffee bridge request was not successful", { status: bridgeResponse.status });
      } catch (bridgeError) {
        console.error("Coffee bridge unavailable", bridgeError instanceof Error ? bridgeError.message : "unknown");
      }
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