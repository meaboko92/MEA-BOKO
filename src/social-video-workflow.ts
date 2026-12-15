/**
 * MEA BOKO Social Video workflow contracts.
 *
 * This module defines a safe orchestration boundary. It does not call a paid
 * provider, store credentials, render media, or publish to social platforms.
 */

import type { ShortVideoPlatform, VideoBrief } from "./social-video-algorithms";

export type VideoJobStatus =
  | "draft"
  | "awaiting_review"
  | "approved_for_generation"
  | "queued"
  | "generating"
  | "rendered"
  | "approved_for_publish"
  | "published"
  | "rejected"
  | "failed"
  | "cancelled";

export type VideoRightsDeclaration = {
  sourceMediaRightsConfirmed: boolean;
  peopleAndVoiceConsentConfirmed: boolean;
  musicAndAssetRightsConfirmed: boolean;
  syntheticMediaDisclosureReviewed: boolean;
};

export type VideoBudget = {
  maxEstimatedCost: number;
  estimatedCost: number;
  currency: string;
};

export type VideoProject = {
  id: string;
  brief: VideoBrief;
  status: VideoJobStatus;
  rights: VideoRightsDeclaration;
  budget: VideoBudget;
  providerJobId?: string;
  renderedAssetUrl?: string;
  approvedPlatforms: ShortVideoPlatform[];
  createdAt: string;
  updatedAt: string;
  reviewNotes?: string;
};

export type VideoGenerationRequest = {
  projectId: string;
  prompt: string;
  brief: VideoBrief;
  output: { aspectRatio: "9:16"; container: "mp4" };
  maxEstimatedCost: number;
};

export type VideoGenerationResult = {
  providerJobId: string;
  status: "queued" | "generating" | "rendered" | "failed";
  assetUrl?: string;
  estimatedCost?: number;
};

export interface VideoGenerationProvider {
  readonly providerName: string;
  estimateCost(request: VideoGenerationRequest): Promise<number>;
  submit(request: VideoGenerationRequest): Promise<VideoGenerationResult>;
  getStatus(providerJobId: string): Promise<VideoGenerationResult>;
}

/** Build a concise provider prompt from reviewed project content. */
export function buildVideoPrompt(input: {
  topic: string;
  audience: string;
  language: "en" | "am" | "om";
  storyboard: string[];
  brand: "mea-boko";
}): string {
  const languageName = { en: "English", am: "Amharic", om: "Afaan Oromo" }[input.language];
  return [
    "Create an original vertical 9:16 short-form video.",
    "Brand: MEA BOKO; use a premium navy, gold and white visual identity.",
    "Topic: " + input.topic,
    "Audience: " + input.audience,
    "Language: " + languageName,
    "Storyboard: " + input.storyboard.join(" | "),
    "Use only supplied or properly licensed assets. Do not imitate a real person's identity or voice.",
    "Do not invent factual claims, endorsements, statistics, or news events.",
  ].join("\\n");
}

export function validateRightsDeclaration(rights: VideoRightsDeclaration): string[] {
  const issues: string[] = [];
  if (!rights.sourceMediaRightsConfirmed) issues.push("Confirm rights to all source media.");
  if (!rights.peopleAndVoiceConsentConfirmed) issues.push("Confirm consent for identifiable people and voices.");
  if (!rights.musicAndAssetRightsConfirmed) issues.push("Confirm rights to music, graphics, and other assets.");
  if (!rights.syntheticMediaDisclosureReviewed) issues.push("Review whether synthetic-media disclosure is required.");
  return issues;
}

export function validateGenerationBudget(budget: VideoBudget): string[] {
  if (!Number.isFinite(budget.maxEstimatedCost) || budget.maxEstimatedCost < 0) {
    return ["Set a valid non-negative generation budget."];
  }
  if (!Number.isFinite(budget.estimatedCost) || budget.estimatedCost < 0) {
    return ["Estimated cost must be a valid non-negative number."];
  }
  if (budget.estimatedCost > budget.maxEstimatedCost) {
    return ["Estimated cost exceeds the user's approved budget."];
  }
  return [];
}

/** State transitions are deliberately explicit; publishing always needs approval. */
const ALLOWED_TRANSITIONS: Record<VideoJobStatus, VideoJobStatus[]> = {
  draft: ["awaiting_review", "cancelled"],
  awaiting_review: ["approved_for_generation", "rejected", "cancelled"],
  approved_for_generation: ["queued", "cancelled"],
  queued: ["generating", "failed", "cancelled"],
  generating: ["rendered", "failed", "cancelled"],
  rendered: ["approved_for_publish", "rejected", "cancelled"],
  approved_for_publish: ["published", "cancelled"],
  published: [],
  rejected: ["draft"],
  failed: ["draft", "cancelled"],
  cancelled: [],
};

export function canTransitionVideoJob(from: VideoJobStatus, to: VideoJobStatus): boolean {
  return ALLOWED_TRANSITIONS[from].includes(to);
}

export function transitionVideoJob(
  project: VideoProject,
  next: VideoJobStatus,
  now = new Date().toISOString(),
): VideoProject {
  if (!canTransitionVideoJob(project.status, next)) {
    throw new Error("Invalid video job transition: " + project.status + " -> " + next);
  }
  if (next === "approved_for_generation") {
    const rightsIssues = validateRightsDeclaration(project.rights);
    const budgetIssues = validateGenerationBudget(project.budget);
    if (rightsIssues.length || budgetIssues.length) {
      throw new Error([...rightsIssues, ...budgetIssues].join(" "));
    }
  }
  if (next === "approved_for_publish" && !project.renderedAssetUrl) {
    throw new Error("A rendered asset is required before publish approval.");
  }
  return { ...project, status: next, updatedAt: now };
}

/** A provider result cannot bypass the user's publish-approval transition. */
export function applyProviderResult(
  project: VideoProject,
  result: VideoGenerationResult,
  now = new Date().toISOString(),
): VideoProject {
  if (!project.providerJobId && !["queued", "approved_for_generation"].includes(project.status)) {
    throw new Error("Project is not ready to accept a provider result.");
  }
  if (result.estimatedCost !== undefined && result.estimatedCost > project.budget.maxEstimatedCost) {
    return { ...project, status: "failed", reviewNotes: "Provider estimate exceeded approved budget.", updatedAt: now };
  }
  const nextStatus = result.status;
  if (!canTransitionVideoJob(project.status, nextStatus)) {
    throw new Error("Provider result cannot transition project from " + project.status + " to " + nextStatus);
  }
  return {
    ...project,
    status: nextStatus,
    providerJobId: result.providerJobId,
    renderedAssetUrl: result.assetUrl ?? project.renderedAssetUrl,
    budget: {
      ...project.budget,
      estimatedCost: result.estimatedCost ?? project.budget.estimatedCost,
    },
    updatedAt: now,
  };
}
