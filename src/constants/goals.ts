export const GOAL_LEVELS = ["lifetime", "yearly", "monthly", "daily"] as const;

export const GOAL_CATEGORIES = [
  "self-development",
  "business",
  "family",
  "hobby",
  "public-affairs",
] as const;

export const GOAL_PRIORITY_TYPES = ["must", "want"] as const;

export const YEARLY_KANBAN_STATUSES = [
  "todo",
  "planned",
  "in-progress",
  "done",
] as const;

export const MONTHLY_KANBAN_STATUSES = [
  "todo",
  "planned",
  "in-progress",
  "today",
  "done",
] as const;

export const DAILY_KANBAN_STATUSES = ["todo", "in-progress", "done"] as const;

export type GoalLevel = (typeof GOAL_LEVELS)[number];
export type GoalCategory = (typeof GOAL_CATEGORIES)[number];
export type GoalPriorityType = (typeof GOAL_PRIORITY_TYPES)[number];
export type YearlyGoalStatus = (typeof YEARLY_KANBAN_STATUSES)[number];
export type MonthlyGoalStatus = (typeof MONTHLY_KANBAN_STATUSES)[number];

export type YearlyPlanning = {
  year: number;
  status: YearlyGoalStatus;
  order: number;
};

export type MonthlyPlanning = {
  year: number;
  month: number;
  status: MonthlyGoalStatus;
  order: number;
};
