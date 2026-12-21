"use server";

import { changeGoalTree } from "@/server/planning/change-goal-tree";

type VisionUpdateInput = {
  isOnVisionBoard: boolean;
  parentGoalId?: string | null;
};

export async function updateVisionGoal(goalId: string, input: VisionUpdateInput) {
  return changeGoalTree({
    type: "move",
    goalId,
    onBoard: input?.isOnVisionBoard,
    parentId: input?.parentGoalId ?? null,
  });
}
