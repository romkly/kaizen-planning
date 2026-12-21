"use server";

import { changeGoalTree } from "@/server/planning/change-goal-tree";

export async function setGoalCompleted(goalId: string, completed: boolean) {
  return changeGoalTree({ type: "complete", goalId, completed });
}
