import "server-only";
import { requirePlannerStep } from "./get-onboarding-step";
import { Goal } from "@/models/Goal";

export async function getMonthlyGoals() {
  const userId = await requirePlannerStep("month");

  const goals = await Goal.find({
    userId,

    // Only goals that have been placed into a yearly plan
    "planning.year.year": {
      $exists: true,
    },
  })
    .select(
      "_id title category priorityType parentGoalId icon deadline completed progress planning placement.visionBoard",
    )
    .sort({
      "planning.year.order": 1,
      createdAt: 1,
    })
    .lean();

  return JSON.parse(JSON.stringify(goals));
}
