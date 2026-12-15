/**
 * MEA BOKO Central AI — shared, deterministic algorithm primitives.
 *
 * This module is deliberately provider- and database-agnostic. Callers must
 * enforce authentication, authorization, tenant isolation and input validation.
 * Scores are advisory: never use them as the sole basis for financial,
 * employment, access, identity or other high-impact decisions.
 */

export type WeightedSignal = { key: string; value: number; weight: number };
export type ScoredItem<T> = { item: T; score: number; reasons: string[] };

const clamp01 = (n: number): number => Math.max(0, Math.min(1, n));
const finite = (n: number, fallback = 0): number =>
  Number.isFinite(n) ? n : fallback;

/** Normalize weighted numeric signals to a stable 0..1 score. */
export function scoreSignals(signals: WeightedSignal[]): number {
  let weighted = 0;
  let totalWeight = 0;
  for (const signal of signals) {
    const weight = Math.max(0, finite(signal.weight));
    if (!weight) continue;
    weighted += clamp01(finite(signal.value)) * weight;
    totalWeight += weight;
  }
  return totalWeight ? clamp01(weighted / totalWeight) : 0;
}

/** Rank candidates using caller-supplied, explainable signals. */
export function rankItems<T>(
  items: T[],
  signalsFor: (item: T) => WeightedSignal[],
  limit = items.length,
): ScoredItem<T>[] {
  return items
    .map((item) => {
      const signals = signalsFor(item);
      return {
        item,
        score: scoreSignals(signals),
        reasons: signals
          .filter((s) => finite(s.weight) > 0 && clamp01(finite(s.value)) > 0)
          .map((s) => s.key),
      };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, Math.max(0, Math.floor(limit)));
}

/** Explainable buyer/seller or service matching; inputs remain caller-owned. */
export function matchScore(
  required: string[],
  offered: string[],
  locationCompatible = true,
): number {
  const wants = new Set(required.map((x) => x.trim().toLowerCase()).filter(Boolean));
  if (!wants.size) return locationCompatible ? 1 : 0.5;
  const has = new Set(offered.map((x) => x.trim().toLowerCase()).filter(Boolean));
  let hits = 0;
  for (const value of wants) if (has.has(value)) hits++;
  const coverage = hits / wants.size;
  return clamp01(coverage * (locationCompatible ? 1 : 0.75));
}

/** Lightweight demand estimate from chronological non-negative observations. */
export function forecastNext(values: number[], windowSize = 5): number | null {
  const valid = values.filter((v) => Number.isFinite(v) && v >= 0);
  const size = Math.max(1, Math.floor(windowSize));
  const recent = valid.slice(-size);
  if (!recent.length) return null;
  // Recent observations receive linearly greater weight.
  let numerator = 0;
  let denominator = 0;
  recent.forEach((value, index) => {
    const weight = index + 1;
    numerator += value * weight;
    denominator += weight;
  });
  return numerator / denominator;
}

export type RiskSignal = { key: string; triggered: boolean; severity: "low" | "medium" | "high" };
export type RiskAssessment = {
  flagged: boolean;
  level: "none" | "low" | "medium" | "high";
  reasons: string[];
};

/**
 * Rule-based review flag only. This does not determine fraud or block a user.
 * A trained human reviewer must assess context and possible false positives.
 */
export function assessRisk(signals: RiskSignal[]): RiskAssessment {
  const active = signals.filter((s) => s.triggered);
  const levels = active.map((s) => s.severity);
  const level = levels.includes("high") ? "high"
    : levels.includes("medium") ? "medium"
    : levels.includes("low") ? "low" : "none";
  return { flagged: active.length > 0, level, reasons: active.map((s) => s.key) };
}

/** Simple multilingual search normalization; not machine translation. */
export function normalizeSearchText(value: string): string {
  return value
    .normalize("NFKC")
    .toLocaleLowerCase()
    .replace(/[\u200B-\u200D\uFEFF]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

export function searchMatch(query: string, candidate: string): boolean {
  const q = normalizeSearchText(query);
  return q.length > 0 && normalizeSearchText(candidate).includes(q);
}
