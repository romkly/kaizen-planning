import "server-only";
import { requirePlannerStep } from "./get-onboarding-step";
import { Goal } from "@/models/Goal";

export async function getBrainstormGoals() {
  const userId = await requirePlannerStep("brainstorm");

  const goals = await Goal.find({
    userId,
  })
    .select("_id title")
    .sort({
      "order.brainstorm": 1,
      createdAt: -1,
    })
    .lean();

  return goals.map(({ _id, title }) => ({ _id: String(_id), title }));
}
