import "server-only";

import { cache } from "react";
import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/auth";
import { connectToDatabase } from "@/lib/mongodb";
import { User } from "@/models/User";
import {
  canAccessStep,
  ONBOARDING_STEPS,
  type OnboardingStep,
} from "@/lib/onboarding";

// Share a single lookup between the layout and the page within this render.
export const getPlannerUser = cache(async () => {
  const session = await getServerSession(authOptions);
  const userId = session?.user?.id;
  if (!userId) redirect("/login");

  await connectToDatabase();
  const user = await User.findById(userId)
    .select("onboardingStep onboardingCompleted name email createdAt")
    .lean<{
      onboardingStep?: OnboardingStep;
      onboardingCompleted?: boolean;
      name?: string | null;
      email: string;
      createdAt?: Date;
    }>();
  if (!user) redirect("/login");

  // Legacy accounts predate the step field. Vision unlocks both planning boards.
  const stored = user.onboardingStep;
  const step: OnboardingStep =
    user.onboardingCompleted || stored === undefined || stored === "year"
      ? "month"
      : ONBOARDING_STEPS.includes(stored)
        ? stored
        : "brainstorm";
  return {
    userId,
    step,
    name: user.name?.trim() ?? "",
    email: user.email,
    createdAt: user.createdAt,
  };
});

export async function getOnboardingStep() {
  return (await getPlannerUser()).step;
}

export async function requirePlannerStep(requested: OnboardingStep) {
  const { userId, step } = await getPlannerUser();
  if (!canAccessStep(step, requested)) redirect(`/${step}`);
  return userId;
}
