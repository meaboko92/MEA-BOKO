import { createClient } from "@supabase/supabase-js";
import { getRecommendations, type RecommendationCandidate } from "../src/central-ai/algorithm-service";

interface Env {
  SUPABASE_URL: string;
  SUPABASE_PUBLISHABLE_KEY: string;
  ALLOWED_ORIGIN?: string;
}

const MODULES = new Set(["marketplace", "ride", "mining", "social", "events", "sponsors", "information"]);
const MAX_BODY_BYTES = 24_000;
const MAX_CANDIDATES = 100;

function json(data: unknown, status = 200, origin = "*") {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store",
      "access-control-allow-origin": origin,
      "access-control-allow-methods": "POST, OPTIONS",
      "access-control-allow-headers": "authorization, content-type",
      "vary": "Origin",
    },
  });
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function validCandidate(value: unknown): value is RecommendationCandidate {
  if (!isRecord(value)) return false;
  if (typeof value.id !== "string" || value.id.length > 128) return false;
  if (typeof value.title !== "string" || value.title.length > 240) return false;
  if (typeof value.module !== "string" || !MODULES.has(value.module)) return false;
  if (!Array.isArray(value.tags) || value.tags.length > 30 ||
      !value.tags.every((tag) => typeof tag === "string" && tag.length <= 80)) return false;
  if (!Array.isArray(value.signals) || value.signals.length > 30) return false;
  return value.signals.every((signal) =>
    isRecord(signal) && typeof signal.key === "string" && signal.key.length <= 80 &&
    typeof signal.value === "number" && Number.isFinite(signal.value) &&
    typeof signal.weight === "number" && Number.isFinite(signal.weight) &&
    signal.weight >= 0 && signal.weight <= 100
  );
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const origin = env.ALLOWED_ORIGIN ?? "null";
    if (request.method === "OPTIONS") return new Response(null, {
      status: 204,
      headers: {
        "access-control-allow-origin": origin,
        "access-control-allow-methods": "POST, OPTIONS",
        "access-control-allow-headers": "authorization, content-type",
        "vary": "Origin",
      },
    });
    if (request.method !== "POST") return json({ error: "Method not allowed" }, 405, origin);
    if (!env.SUPABASE_URL || !env.SUPABASE_PUBLISHABLE_KEY) {
      return json({ error: "Service is not configured" }, 503, origin);
    }
    const authorization = request.headers.get("authorization") ?? "";
    const token = authorization.startsWith("Bearer ") ? authorization.slice(7) : "";
    if (!token || token.length > 8192) return json({ error: "Authentication required" }, 401, origin);

    // Supabase validates the JWT with the Auth service. No service-role key is used.
    const supabase = createClient(env.SUPABASE_URL, env.SUPABASE_PUBLISHABLE_KEY, {
      auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
      global: { headers: { Authorization: `Bearer ${token}` } },
    });
    const { data: { user }, error } = await supabase.auth.getUser(token);
    if (error || !user) return json({ error: "Invalid or expired session" }, 401, origin);

    const length = Number(request.headers.get("content-length") ?? 0);
    if (length > MAX_BODY_BYTES) return json({ error: "Request too large" }, 413, origin);
    let body: unknown;
    try { body = await request.json(); } catch { return json({ error: "Invalid JSON" }, 400, origin); }
    if (!isRecord(body) || !Array.isArray(body.candidates) || body.candidates.length > MAX_CANDIDATES) {
      return json({ error: "Expected a candidates array with at most 100 items" }, 400, origin);
    }
    if (!body.candidates.every(validCandidate)) return json({ error: "Invalid candidate data" }, 400, origin);

    // Only rank records the caller has already fetched under RLS and is authorized to see.
    // This endpoint does not query tables or accept a user ID from the request body.
    const limit = typeof body.limit === "number" ? Math.max(1, Math.min(20, Math.floor(body.limit))) : 10;
    const recommendations = getRecommendations(body.candidates, limit);
    return json({ userId: user.id, recommendations }, 200, origin);
  },
};
