import type { SupabaseClient } from "@supabase/supabase-js";
import type { RecommendationCandidate } from "./algorithm-service";

export type ModuleDataOptions = {
  marketplace?: boolean;
  social?: boolean;
  limit?: number;
};

export class ModuleDataError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ModuleDataError";
  }
}

const DEFAULT_LIMIT = 50;
const MAX_LIMIT = 100;

function boundedLimit(value: number | undefined): number {
  if (value === undefined || !Number.isFinite(value)) return DEFAULT_LIMIT;
  return Math.max(1, Math.min(MAX_LIMIT, Math.floor(value)));
}

function recency(createdAt: string | null | undefined): number {
  if (!createdAt) return 0.25;
  const timestamp = Date.parse(createdAt);
  if (!Number.isFinite(timestamp)) return 0.25;
  const ageDays = Math.max(0, (Date.now() - timestamp) / 86_400_000);
  // Transparent freshness signal: full weight today, declining to zero over 30 days.
  return Math.max(0, 1 - ageDays / 30);
}

function requireData<T>(data: T[] | null, error: { message: string } | null, source: string): T[] {
  if (error) throw new ModuleDataError(`Could not load ${source}: ${error.message}`);
  return data ?? [];
}

/**
 * Read-only module data bridge. Pass the signed-in user's Supabase client.
 * Every query runs with that user's JWT and existing Postgres RLS policies.
 * No service-role key, admin bypass, direct DB connection, or Coffee database.
 */
export async function loadAuthorizedModuleCandidates(
  supabase: SupabaseClient,
  options: ModuleDataOptions = {},
): Promise<RecommendationCandidate[]> {
  const limit = boundedLimit(options.limit);
  const includeMarketplace = options.marketplace !== false;
  const includeSocial = options.social === true;

  const tasks: Promise<RecommendationCandidate[]>[] = [];

  if (includeMarketplace) {
    tasks.push((async () => {
      const { data, error } = await supabase
        .from("sell_rent_listings")
        .select("id,title,description,category,city,region,status,created_at")
        .eq("status", "published")
        .order("created_at", { ascending: false })
        .limit(limit);
      const rows = requireData(data, error, "published marketplace listings");
      return rows.map((row) => ({
        id: row.id,
        module: "marketplace" as const,
        title: row.title,
        tags: [row.category, row.city, row.region].filter((value): value is string => Boolean(value)),
        signals: [
          { key: "published listing", value: 1, weight: 1 },
          { key: "recent listing", value: recency(row.created_at), weight: 0.5 },
        ],
      }));
    })());
  }

  if (includeSocial) {
    tasks.push((async () => {
      const { data, error } = await supabase
        .from("social_posts")
        .select("id,title,body,status,platform_targets,created_at")
        .in("status", ["draft", "pending_approval", "approved", "scheduled", "published"])
        .order("created_at", { ascending: false })
        .limit(limit);
      const rows = requireData(data, error, "your social media posts");
      return rows.map((row) => ({
        id: row.id,
        module: "social" as const,
        title: row.title?.trim() || row.body?.slice(0, 100) || "Untitled social post",
        tags: row.platform_targets ?? [],
        signals: [
          { key: "social content", value: 1, weight: 1 },
          { key: "recent content", value: recency(row.created_at), weight: 0.5 },
          { key: "approved or published", value: ["approved", "scheduled", "published"].includes(row.status) ? 1 : 0.5, weight: 0.25 },
        ],
      }));
    })());
  }

  const groups = await Promise.all(tasks);
  return groups.flat();
}
