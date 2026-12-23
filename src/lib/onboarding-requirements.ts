import type { OnboardingStep } from "./onboarding";

export type SetupStep = Exclude<OnboardingStep, "year" | "month">;

// Each setup page already has the fields it needs to check its own step.
export type SetupGoal = {
  _id: string;
  category?: string | null;
  priorityType?: string | null;
  placement?: { visionBoard?: boolean } | null;
};

export function onboardingRequirement(step: SetupStep) {
  const categorized = step !== "brainstorm";
  const prioritized = step === "priorities" || step === "vision";
  const placed = step === "vision";

  // All required fields must belong to the same goal.
  return {
    matches(goal: SetupGoal) {
      return (
        (!categorized || goal.category != null) &&
        (!prioritized || goal.priorityType != null) &&
        (!placed || goal.placement?.visionBoard === true)
      );
    },
    filter: {
      ...(categorized && { category: { $ne: null } }),
      ...(prioritized && { priorityType: { $ne: null } }),
      ...(placed && { "placement.visionBoard": true }),
    },
  };
}
