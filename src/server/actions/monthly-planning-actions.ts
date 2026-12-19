"use server";

import type { MonthMove } from "@/server/planning/board-engine";
import {
  removeAssignment,
  saveBoard,
} from "@/server/planning/commands";

export async function saveMonthlyGoalPositions(
  updates: MonthMove[],
) {
  return saveBoard("month", updates);
}

export async function removeGoalFromMonth(
  goalId: string,
) {
  return removeAssignment("month", goalId);
}