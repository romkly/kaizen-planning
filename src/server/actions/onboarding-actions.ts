"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/auth";
import { connectToDatabase } from "@/lib/mongodb";
import { onboardingRequirement } from "@/lib/onboarding-requirements";
import { Goal } from "@/models/Goal";
import { User } from "@/models/User";
import { ONBOARDING_STEPS, type OnboardingStep } from "@/lib/onboarding";

const next = {
  brainstorm: "categorize",
  categorize: "priorities",
  priorities: "vision",
  vision: "month",
} as const;

export async function advanceOnboarding(current: OnboardingStep) {
  if (
    !ONBOARDING_STEPS.includes(current) ||
    current === "month" ||
    current === "year"
  )
    return;
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) redirect("/login");

  await connectToDatabase();
  // A second tab can remove or move the last eligible goal after the page loads.
  const eligible = await Goal.exists({
    userId: session.user.id,
    ...onboardingRequirement(current).filter,
  });
  if (!eligible) {
    revalidatePath(`/${current}`);
    redirect(`/${current}`);
  }

  const step = next[current];
  // Match the saved step atomically. Revisiting an earlier page never resets progress.
  const result = await User.updateOne(
    {
      _id: session.user.id,
      onboardingStep: current,
      onboardingCompleted: { $ne: true },
    },
    {
      $set: {
        onboardingStep: step,
        ...(current === "vision" ? { onboardingCompleted: true } : {}),
      },
    },
  );
  if (result.modifiedCount) revalidatePath("/", "layout");
  // The destination independently enforces the stored step, including for stale tabs.
  redirect(current === "vision" ? "/year" : `/${step}`);
}
