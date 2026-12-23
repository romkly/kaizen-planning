import "server-only";
import { requirePlannerStep } from "./get-onboarding-step";
import { Goal } from "@/models/Goal";

export async function getVisionGoals() {
  const userId = await requirePlannerStep("vision");

  const goals = await Goal.find({
    userId,
    category: { $ne: null },
    priorityType: { $ne: null },
  })
    .select(
      [
        "_id",
        "title",
        "description",
        "icon",
        "color",
        "deadline",
        "estimatedHours",
        "notes",
        "progress",
        "category",
        "priorityType",
        "level",
        "parentGoalId",
        "placement",
        "order",
        "completed",
      ].join(" "),
    )
    .sort({
      "order.vision": 1,
      createdAt: 1,
    })
    .lean();

  // Lean queries do not apply schema defaults to older documents.
  const items = goals.map((goal) => ({
    ...goal,
    level: goal.level ?? "lifetime",
  }));
  return JSON.parse(JSON.stringify(items));
}
