/**
 * MEA BOKO Social Video algorithms.
 * Planning/optimization only: actual video rendering and publishing require
 * approved provider adapters, user authorization, and platform API review.
 */

export type ShortVideoPlatform = "tiktok" | "instagram_reels" | "youtube_shorts";
export type VideoPreset = {
  platform: ShortVideoPlatform;
  aspectRatio: "9:16";
  recommendedMaxSeconds: number;
  exportContainer: "mp4";
  target: "vertical_short_form";
};

export const SHORT_VIDEO_PRESETS: Record<ShortVideoPlatform, VideoPreset> = {
  tiktok: { platform: "tiktok", aspectRatio: "9:16", recommendedMaxSeconds: 60, exportContainer: "mp4", target: "vertical_short_form" },
  instagram_reels: { platform: "instagram_reels", aspectRatio: "9:16", recommendedMaxSeconds: 90, exportContainer: "mp4", target: "vertical_short_form" },
  youtube_shorts: { platform: "youtube_shorts", aspectRatio: "9:16", recommendedMaxSeconds: 180, exportContainer: "mp4", target: "vertical_short_form" },
};

export type VideoBrief = {
  topic: string;
  audience: string;
  language: "en" | "am" | "om";
  durationSeconds: number;
  platforms: ShortVideoPlatform[];
  includeCaptions: boolean;
  includeBrandEndCard: boolean;
};

export type VideoQualitySignals = {
  openingClarity: number;
  storyCoherence: number;
  audioClarity: number;
  captionReadability: number;
  visualConsistency: number;
  audienceRelevance: number;
};

/** Weighted editorial quality score; not a prediction of virality or reach. */
export function scoreVideoDraft(s: VideoQualitySignals): number {
  const weights: [keyof VideoQualitySignals, number][] = [
    ["openingClarity", 0.18],
    ["storyCoherence", 0.18],
    ["audioClarity", 0.12],
    ["captionReadability", 0.14],
    ["visualConsistency", 0.14],
    ["audienceRelevance", 0.24],
  ];
  let total = 0;
  for (const [key, weight] of weights) {
    const value = s[key];
    total += (Number.isFinite(value) ? Math.max(0, Math.min(1, value)) : 0) * weight;
  }
  return Math.round(total * 100);
}

/** Returns per-platform technical checks; caller decides whether to block export. */
export function validateShortVideoBrief(brief: VideoBrief): string[] {
  const issues: string[] = [];
  if (!brief.topic.trim()) issues.push("Add a video topic.");
  if (!brief.audience.trim()) issues.push("Define the intended audience.");
  if (!brief.platforms.length) issues.push("Choose at least one platform.");
  if (!Number.isFinite(brief.durationSeconds) || brief.durationSeconds <= 0) {
    issues.push("Duration must be a positive number.");
    return issues;
  }
  for (const platform of brief.platforms) {
    const preset = SHORT_VIDEO_PRESETS[platform];
    if (brief.durationSeconds > preset.recommendedMaxSeconds) {
      issues.push(`${platform}: duration exceeds the recommended ${preset.recommendedMaxSeconds}s preset; shorten or confirm a platform-specific export policy.`);
    }
  }
  return issues;
}

/** Generates a reusable storyboard outline, not rendered media. */
export function createStoryboard(topic: string, durationSeconds: number) {
  const duration = Math.max(6, Math.min(180, Math.floor(durationSeconds || 30)));
  const hookEnd = Math.max(2, Math.round(duration * 0.12));
  const closeStart = Math.max(hookEnd + 1, Math.round(duration * 0.86));
  return [
    { section: "hook", start: 0, end: hookEnd, instruction: `Introduce the value of: ${topic}` },
    { section: "main_story", start: hookEnd, end: closeStart, instruction: "Deliver 2–3 clear points with supporting visuals." },
    { section: "call_to_action", start: closeStart, end: duration, instruction: "Use a clear, truthful next step and branded end card if enabled." },
  ];
}
