import { z } from "zod";
import type {
  GoalPriorityType,
  MonthlyPlanning,
  YearlyPlanning,
} from "@/constants/goals";

export type { YearlyGoalStatus, MonthlyGoalStatus } from "@/constants/goals";

export type GoalItem = {
  _id: string;

  title: string;
  description?: string;

  category: string | null;
  priorityType: GoalPriorityType | null;

  parentGoalId: string | null;

  icon?: string | null;
  color?: string | null;

  deadline?: string | null;
  estimatedHours?: number | null;
  notes?: string;

  progress: number;
  completed: boolean;
  completedAt?: string | null;

  placement?: {
    visionBoard?: boolean;
  };

  order?: {
    brainstorm?: number;
    categorization?: number;
    priority?: number;
    vision?: number;
  };

  planning?: {
    year?: YearlyPlanning | null;
    month?: MonthlyPlanning | null;
  };
};

export const createGoalSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, "Goal is required")
    .max(360, "Goal must be less than 360 characters"),
});

export type CreateGoalInput = z.infer<typeof createGoalSchema>;
