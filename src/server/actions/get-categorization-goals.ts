import "server-only";
import { requirePlannerStep } from "./get-onboarding-step";
import { Goal } from "@/models/Goal";

export async function getCategorizationGoals() {
  const userId = await requirePlannerStep("categorize");

  const goals = await Goal.find({
    userId,
  })
    .select("_id title category")
    .sort({
      "order.categorization": 1,
      createdAt: 1,
    })
    .lean();

  return goals.map(({ _id, title, category }) => ({
    _id: String(_id),
    title,
    category,
  }));
}
