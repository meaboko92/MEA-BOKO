import "jsr:@supabase/functions-js/edge-runtime.d.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });

const allowedDepartments = new Set([
  "agriculture", "marketplace", "ride", "jobs", "learn",
  "meagram", "sell_rent", "mining", "creator", "shopping", "other",
]);

function outputText(result: any): string {
  return (result.output ?? [])
    .filter((item: any) => item.type === "message")
    .flatMap((item: any) => item.content ?? [])
    .filter((part: any) => part.type === "output_text")
    .map((part: any) => part.text)
    .join("\n").trim();
}
function parseJson(text: string): any {
  const cleaned = text.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, "");
  return JSON.parse(cleaned);
}
function encodedPath(path: string): string {
  return path.split("/").map(encodeURIComponent).join("/");
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Method not allowed." }, 405);

  const supabaseUrl = Deno.env.get("SUPABASE_URL");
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
const publishableKey = getPublishableKey();
  const openaiKey = Deno.env.get("OPENAI_API_KEY");
  const auth = req.headers.get("Authorization") || "";
  if (!auth.startsWith("Bearer ")) return json({ error: "Please sign in first." }, 401);
  if (!supabaseUrl || !publishableKey) return json({ error: "Supabase function configuration is incomplete." }, 503);
  if (!openaiKey) return json({ error: "MEA BOKO SUPER AI needs an administrator to configure its AI service." }, 503);

  try {
    const body = await req.json();
    const intakeId = typeof body?.intake_id === "string" ? body.intake_id : "";
    if (!/^[0-9a-f-]{36}$/i.test(intakeId)) return json({ error: "A valid intake_id is required." }, 400);

    const headers = { apikey: publishableKey, Authorization: auth, "Content-Type": "application/json" };
    const userResponse = await fetch(`${supabaseUrl}/auth/v1/user`, {
      headers: { apikey: publishableKey, Authorization: auth },
    });
    if (!userResponse.ok) return json({ error: "Your sign-in session is invalid or expired." }, 401);
    const user = await userResponse.json();

    const rowResponse = await fetch(
      `${supabaseUrl}/rest/v1/super_ai_photo_intakes?id=eq.${encodeURIComponent(intakeId)}&select=id,owner_id,department_key,source_image_paths,customer_notes,status`,
      { headers },
    );
    if (!rowResponse.ok) return json({ error: "Could not load the photo request." }, 400);
    const rows = await rowResponse.json();
    const intake = rows?.[0];
    if (!intake || intake.owner_id !== user.id) return json({ error: "Photo request not found." }, 404);
    if (!allowedDepartments.has(intake.department_key)) return json({ error: "Unsupported department." }, 400);
    if (!["draft", "submitted", "needs_more_info"].includes(intake.status)) {
      return json({ error: "This photo request is not available for analysis." }, 409);
    }

    const paths: string[] = Array.isArray(intake.source_image_paths) ? intake.source_image_paths : [];
    if (paths.length < 1 || paths.length > 4) return json({ error: "Upload between 1 and 4 product photos." }, 400);
    if (paths.some((p) => typeof p !== "string" || p.split("/")[0] !== user.id)) {
      return json({ error: "The photo path does not belong to this account." }, 403);
    }

    const imageParts = [];
    for (const path of paths) {
      const signResponse = await fetch(
        `${supabaseUrl}/storage/v1/object/sign/super-ai-product-intake/${encodedPath(path)}`,
        { method: "POST", headers, body: JSON.stringify({ expiresIn: 300 }) },
      );
      if (!signResponse.ok) return json({ error: "Could not securely open an uploaded photo." }, 400);
      const signed = await signResponse.json();
      const signedUrl = signed.signedURL?.startsWith("http")
        ? signed.signedURL
        : `${supabaseUrl}/storage/v1${signed.signedURL}`;
      imageParts.push({ type: "input_image", image_url: signedUrl, detail: "high" });
    }

    const prompt = `You are MEA BOKO SUPER AI's visual product intake assistant for department: ${intake.department_key}.
Inspect the customer photos and return ONLY valid JSON with keys:
product_name, brand, model, category, confidence, attributes, suggested_title, suggested_description, tags, visible_price_text, questions_for_owner.
Describe only what is visibly supported. If brand/model cannot be read clearly, use null. Do not guess hidden specifications, origin, authenticity, condition, quantity, certification, or legal status. Use concise listing copy. visible_price_text is only text visibly printed in the image, not a verified price. Never set or imply a confirmed selling price or stock. Put uncertain details in questions_for_owner. confidence must be a number from 0 to 1. attributes must be an object; tags and questions_for_owner must be arrays of strings.
Customer notes: ${String(intake.customer_notes ?? "").slice(0, 1000)}`;

    const upstream = await fetch("https://api.openai.com/v1/responses", {
      method: "POST",
      headers: { Authorization: `Bearer ${openaiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "gpt-6.3-astra",
        input: [{ role: "user", content: [{ type: "input_text", text: prompt }, ...imageParts] }],
        max_output_tokens: 900,
        store: false,
      }),
    });
    const raw = await upstream.text();
    let result: any = {};
    try { result = raw ? JSON.parse(raw) : {}; } catch { /* handled below */ }
    if (!upstream.ok) {
      const err = result?.error ?? {};
      console.error("SUPER AI photo provider error", { status: upstream.status, code: err.code ?? "unknown" });
      if (upstream.status === 401) return json({ error: "The AI service key needs administrator attention." }, 503);
      if (upstream.status === 429) return json({ error: "AI service rate limit or credits reached. Try again later." }, 503);
      return json({ error: "The image analysis service could not complete the request." }, 502);
    }

    const text = outputText(result);
    if (!text) return json({ error: "The AI returned no product analysis." }, 502);
    const analysis = parseJson(text);
    const confidence = Number(analysis.confidence);
    const update = {
      detected_product_name: typeof analysis.product_name === "string" ? analysis.product_name.slice(0, 180) : null,
      detected_brand: typeof analysis.brand === "string" ? analysis.brand.slice(0, 120) : null,
      detected_model: typeof analysis.model === "string" ? analysis.model.slice(0, 120) : null,
      detected_category: typeof analysis.category === "string" ? analysis.category.slice(0, 120) : null,
      detected_attributes: {
        ...(analysis.attributes && typeof analysis.attributes === "object" && !Array.isArray(analysis.attributes) ? analysis.attributes : {}),
        visible_price_text: typeof analysis.visible_price_text === "string" ? analysis.visible_price_text.slice(0, 100) : null,
        questions_for_owner: Array.isArray(analysis.questions_for_owner) ? analysis.questions_for_owner.filter((x: unknown) => typeof x === "string").slice(0, 12) : [],
      },
      ai_confidence: Number.isFinite(confidence) ? Math.min(1, Math.max(0, confidence)) : null,
      suggested_title: typeof analysis.suggested_title === "string" ? analysis.suggested_title.slice(0, 180) : null,
      suggested_description: typeof analysis.suggested_description === "string" ? analysis.suggested_description.slice(0, 3000) : null,
      suggested_tags: Array.isArray(analysis.tags) ? analysis.tags.filter((x: unknown) => typeof x === "string").slice(0, 20) : [],
      status: "needs_more_info",
      updated_at: new Date().toISOString(),
    };
    const saveResponse = await fetch(
      `${supabaseUrl}/rest/v1/super_ai_photo_intakes?id=eq.${encodeURIComponent(intakeId)}`,
      { method: "PATCH", headers: { ...headers, Prefer: "return=minimal" }, body: JSON.stringify(update) },
    );
    if (!saveResponse.ok) {
      console.error("SUPER AI photo draft save failed", saveResponse.status);
      return json({ error: "Analysis completed, but the draft could not be saved." }, 500);
    }
    return json({ intake_id: intakeId, department: intake.department_key, status: "needs_more_info", analysis: update });
  } catch (error) {
    console.error("SUPER AI photo intake error", error instanceof Error ? error.message : "unknown");
    return json({ error: "Invalid request or temporary processing problem." }, 400);
  }
});