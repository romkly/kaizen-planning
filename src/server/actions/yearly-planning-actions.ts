"use server";

import type { YearMove } from "@/server/planning/board-engine";
import {
  removeAssignment,
  saveBoard,
} from "@/server/planning/commands";

export type { YearlyGoalStatus } from "@/models/Goal";

export async function saveYearlyGoalPositions(
  updates: YearMove[],
) {
  return saveBoard("year", updates);
}

export async function removeGoalFromYear(
  goalId: string,
) {
  return removeAssignment("year", goalId);
}