"use server";

import { setPlannedDeadline } from "@/server/planning/commands";

export async function savePlannedDeadline(
  goalId: string,
  value: string | null,
) {
  return setPlannedDeadline(goalId, value);
}
