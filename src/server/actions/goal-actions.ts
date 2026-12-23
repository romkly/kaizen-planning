"use server";

import { revalidatePath } from "next/cache";
import { Goal } from "@/models/Goal";
import { changeGoalTree } from "@/server/planning/change-goal-tree";
import { createGoalSchema } from "@/validators/goal";
import { requirePlannerStep } from "./get-onboarding-step";

export async function createGoal(input: unknown) {
  const userId = await requirePlannerStep("brainstorm");
  const validated = createGoalSchema.safeParse(input);
  if (!validated.success) {
    return {
      success: false,
      error: validated.error.issues[0]?.message ?? "Invalid input",
    };
  }
  await Goal.create({ userId, title: validated.data.title, level: "lifetime" });
  revalidatePath("/brainstorm");
  return { success: true };
}

export async function deleteGoal(goalId: string) {
  return changeGoalTree({ type: "delete", goalId });
}

export async function updateGoalTitle(goalId: string, title: string) {
  const userId = await requirePlannerStep("brainstorm");
  const validated = createGoalSchema.safeParse({ title });
  if (!validated.success) {
    return {
      success: false,
      error: validated.error.issues[0]?.message ?? "Invalid input",
    };
  }
  if (typeof goalId !== "string" || !/^[a-f\d]{24}$/i.test(goalId)) {
    return { success: false, error: "Invalid goal ID" };
  }
  const result = await Goal.updateOne(
    { _id: goalId, userId },
    { $set: { title: validated.data.title } },
  );
  if (!result.matchedCount) return { success: false, error: "Goal not found" };
  revalidatePath("/brainstorm");
  return { success: true };
}
