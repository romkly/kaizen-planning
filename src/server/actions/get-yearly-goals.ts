import "server-only";
import { requirePlannerStep } from "./get-onboarding-step";
import { Goal } from "@/models/Goal";

export async function getYearlyGoals() {
  const userId = await requirePlannerStep("year");

  const goals = await Goal.find({
    userId,
    category: { $ne: null },
    priorityType: { $ne: null },
  })
    .select(
      "_id title category priorityType parentGoalId icon deadline completed progress planning placement.visionBoard",
    )
    .sort({ createdAt: 1 })
    .lean();

  return JSON.parse(JSON.stringify(goals));
}
