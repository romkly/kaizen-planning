"use server";

import { revalidatePath } from "next/cache";
import { requirePlannerStep } from "./get-onboarding-step";
import { z } from "zod";

import {
  GOAL_CATEGORIES,
  GOAL_LEVELS,
  GOAL_PRIORITY_TYPES,
} from "@/constants/goals";
import { Goal } from "@/models/Goal";

const optionalDateSchema = z
  .union([z.string().date(), z.literal(""), z.null()])
  .optional();

const updateGoalSchema = z
  .object({
    title: z.string().trim().min(1).max(360).optional(),

    description: z.string().trim().max(2000).optional(),

    icon: z.string().trim().max(10).optional(),

    color: z
      .string()
      .regex(/^#[0-9A-Fa-f]{6}$/, "Invalid color")
      .optional(),

    deadline: optionalDateSchema,

    estimatedHours: z.number().min(0).max(100000).nullable().optional(),

    notes: z.string().max(10000).optional(),

    category: z.enum(GOAL_CATEGORIES).nullable().optional(),

    priorityType: z.enum(GOAL_PRIORITY_TYPES).nullable().optional(),

    level: z.enum(GOAL_LEVELS).optional(),
  })
  .strict();

export type UpdateGoalInput = z.infer<typeof updateGoalSchema>;

export async function updateGoal(goalId: string, input: UpdateGoalInput) {
  if (typeof goalId !== "string" || !/^[a-f\d]{24}$/i.test(goalId)) {
    return { success: false as const, error: "Invalid goal ID" };
  }

  const validated = updateGoalSchema.safeParse(input);

  if (!validated.success) {
    return {
      success: false as const,
      error: validated.error.issues[0]?.message ?? "Invalid goal update",
    };
  }

  const data = validated.data;
  const fields = Object.keys(data);
  if (!fields.length)
    return { success: false as const, error: "No changes were provided" };

  const step =
    fields.length === 1 && fields[0] === "category"
      ? "categorize"
      : fields.length === 1 && fields[0] === "priorityType"
        ? "priorities"
        : "vision";
  const userId = await requirePlannerStep(step);
  const changes: Record<string, unknown> = { ...data };
  if (data.deadline !== undefined)
    changes.deadline = data.deadline ? new Date(data.deadline) : null;
  if (data.icon === "") changes.icon = "🎯";

  const result = await Goal.updateOne(
    { _id: goalId, userId },
    { $set: changes },
    { runValidators: true },
  );
  if (!result.matchedCount)
    return { success: false as const, error: "Goal not found" };
  revalidatePath("/" + step);
  return { success: true as const };
}
