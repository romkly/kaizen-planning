import "server-only";

import { applyPlan } from "@/server/planning/store";

export async function calculateGoalProgress(
  goalId: string,
  userId: string,
  visited = new Set<string>(),
) {
  if (visited.has(goalId)) {
    throw new Error("Circular goal hierarchy detected");
  }

  const goals = await applyPlan(userId, {
    board: "progress",
    ids: [goalId],
    descendants: true,
  });

  const goal = goals.get(goalId);

  if (!goal) {
    throw new Error("Goal not found");
  }

  return {
    goalId,
    progress: goal.progress,
    completed: goal.completed,
  };
}

export async function recalculateGoalAndAncestors(
  goalId: string,
  userId: string,
): Promise<void> {
  await applyPlan(userId, {
    board: "progress",
    ids: [goalId],
    descendants: false,
  });
}

export async function recalculateAfterReparenting(
  input: {
    goalId: string;
    previousParentGoalId: string | null;
    newParentGoalId: string | null;
    userId: string;
  },
): Promise<void> {
  const {
    goalId,
    previousParentGoalId,
    newParentGoalId,
    userId,
  } = input;

  const ids = [
    goalId,
    previousParentGoalId,
    newParentGoalId,
  ].filter(
    (id): id is string => id !== null,
  );

  await applyPlan(userId, {
    board: "progress",
    ids,
    descendants: false,
  });
}