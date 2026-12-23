import "server-only";
import { requirePlannerStep } from "./get-onboarding-step";
import { Goal } from "@/models/Goal";

export async function getPriorityGoals() {
  const userId = await requirePlannerStep("priorities");

  const goals = await Goal.find({
    userId,
    category: {
      $ne: null,
    },
  })
    .select("_id title category priorityType")
    .sort({
      createdAt: 1,
    })
    .lean();

  return goals.flatMap(({ _id, title, category, priorityType }) =>
    category ? [{ _id: String(_id), title, category, priorityType }] : [],
  );
}
