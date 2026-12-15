import { assessRisk, forecastNext, matchScore, rankItems, searchMatch, type RiskSignal, type WeightedSignal } from "../mea-boko-algorithm-engine";

/** Module namespace prevents cross-product data and policy assumptions from leaking. */
export type ModuleId =
  | "marketplace" | "ride" | "mining" | "social" | "events"
  | "sponsors" | "information" | "coffee-external";

export type RecommendationCandidate = {
  id: string;
  module: Exclude<ModuleId, "coffee-external">;
  title: string;
  tags: string[];
  signals: WeightedSignal[];
};

export type Recommendation = {
  id: string;
  module: RecommendationCandidate["module"];
  title: string;
  score: number;
  explanation: string[];
};

/**
 * Shared ranking entry point. Caller MUST provide only records the signed-in
 * user is authorized to see. Coffee remains an external/separate app and is
 * intentionally excluded from this service's candidate type.
 */
export function getRecommendations(
  candidates: RecommendationCandidate[],
  limit = 10,
): Recommendation[] {
  return rankItems(candidates, (candidate) => candidate.signals, limit).map(({ item, score, reasons }) => ({
    id: item.id,
    module: item.module,
    title: item.title,
    score,
    explanation: reasons,
  }));
}

export function findAcrossAuthorizedModules(
  query: string,
  records: Array<{ id: string; module: Exclude<ModuleId, "coffee-external">; title: string; description?: string }>,
) {
  if (!query.trim()) return [];
  return records.filter((record) =>
    searchMatch(query, record.title) ||
    searchMatch(query, record.description ?? ""),
  );
}

export function calculateMatch(required: string[], offered: string[], locationCompatible = true) {
  return matchScore(required, offered, locationCompatible);
}

export function estimateDemand(observations: number[], windowSize = 5) {
  return forecastNext(observations, windowSize);
}

/** Return review recommendations only; never auto-block, accuse, or adjudicate. */
export function flagForHumanReview(signals: RiskSignal[]) {
  return assessRisk(signals);
}

/** Safe-by-default module policy metadata; actual authorization belongs server-side. */
export const modulePolicy = {
  marketplace: { dataBoundary: "marketplace", humanReviewForRisk: true },
  ride: { dataBoundary: "ride", humanReviewForRisk: true },
  mining: { dataBoundary: "mining", humanReviewForRisk: true },
  social: { dataBoundary: "social", humanReviewForRisk: true },
  events: { dataBoundary: "events", humanReviewForRisk: true },
  sponsors: { dataBoundary: "sponsors", humanReviewForRisk: true },
  information: { dataBoundary: "information", humanReviewForRisk: true },
} as const;
