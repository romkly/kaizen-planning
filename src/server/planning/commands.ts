import "server-only";

import { revalidatePath } from "next/cache";
import { getServerSession } from "next-auth";
import { z } from "zod";

import { authOptions } from "@/auth";
import { connectToDatabase } from "@/lib/mongodb";
import {
  Goal,
  MONTHLY_GOAL_STATUSES,
  YEARLY_GOAL_STATUSES,
} from "@/models/Goal";
import { PlanError, type Command } from "./board-engine";
import { applyPlan } from "./store";

const objectId = z
  .string()
  .regex(/^[a-f0-9]{24}$/i)
  .transform((id) => id.toLowerCase());
const position = z
  .object({
    goalId: objectId,
    year: z.number().int().min(1900).max(3000),
    order: z
      .number()
      .int()
      .min(0)
      .max(Number.MAX_SAFE_INTEGER - 1),
    status: z.enum(YEARLY_GOAL_STATUSES),
  })
  .strict();

const batch = z.discriminatedUnion("board", [
  z.object({ board: z.literal("year"), moves: z.array(position) }),
  z.object({
    board: z.literal("month"),
    moves: z.array(
      position.extend({
        month: z.number().int().min(0).max(11),
        status: z.enum(MONTHLY_GOAL_STATUSES),
      }),
    ),
  }),
]);

type Result = { success: true } | { success: false; error: string };
type Board = "year" | "month";

function validateBatch(
  board: Board,
  moves: unknown,
): Exclude<Command, { board: "progress" }> {
  const parsed = batch.safeParse({ board, moves });
  if (!parsed.success) throw new PlanError("Invalid planning positions.");
  const ids = new Set<string>();
  const slots = new Set<string>();
  const periods = new Set<string>();
  for (const move of parsed.data.moves) {
    const slot = move.status + "/" + move.order;
    if (ids.has(move.goalId) || slots.has(slot)) {
      throw new PlanError("Duplicate goal or position. Reload the board.");
    }
    ids.add(move.goalId);
    slots.add(slot);
    periods.add([move.year, "month" in move ? move.month : ""].join("/"));
  }
  if (periods.size > 1) throw new PlanError("Save one board period at a time.");
  return parsed.data;
}

async function run(action: (userId: string) => Promise<void>): Promise<Result> {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) return { success: false, error: "Unauthorized" };
  if (process.env.DEMO_MODE === "true") return { success: true };
  try {
    await action(session.user.id);
  } catch (err) {
    if (err instanceof PlanError) return { success: false, error: err.message };
    console.error(
      "Planning write failed",
      err instanceof Error ? err.name : "Unknown error",
    );
    return {
      success: false,
      error: "Could not save the plan. Refresh and retry.",
    };
  }
  revalidatePath("/year");
  revalidatePath("/month");
  revalidatePath("/vision");
  return { success: true };
}

export function saveBoard(board: Board, moves: unknown) {
  return run(async (userId) => {
    const command = validateBatch(board, moves);
    if (command.moves.length) await applyPlan(userId, command);
  });
}

// Removing a month keeps its yearly plan. Protect the month from accidental loss.
export function removeAssignment(board: Board, goalId: string) {
  return run(async (userId) => {
    const id = objectId.safeParse(goalId);
    if (!id.success) throw new PlanError("Invalid goal ID.");
    await connectToDatabase();
    const result = await Goal.updateOne(
      {
        _id: id.data,
        userId,
        ...(board === "year" ? { "planning.month": null } : {}),
      },
      { $unset: { ["planning." + board]: "" } },
    );
    if (!result.matchedCount) {
      throw new PlanError(
        board === "year"
          ? "Goal unavailable or scheduled for a month. Remove the monthly plan first."
          : "Goal not found.",
      );
    }
  });
}

// Store calendar dates at UTC midnight and format them using the UTC date.
export function setPlannedDeadline(goalId: string, date: string | null) {
  return run(async (userId) => {
    const id = objectId.safeParse(goalId);
    const parsed = z
      .string()
      .regex(/^[1-9]\d{3}-\d{2}-\d{2}$/)
      .nullable()
      .safeParse(date);
    if (!id.success || !parsed.success)
      throw new PlanError("Invalid goal or date.");
    const deadline =
      parsed.data === null ? null : new Date(parsed.data + "T00:00:00.000Z");
    if (
      deadline &&
      (!Number.isFinite(deadline.getTime()) ||
        deadline.toISOString().slice(0, 10) !== parsed.data)
    ) {
      throw new PlanError("Invalid date.");
    }
    await connectToDatabase();
    const result = await Goal.updateOne(
      {
        _id: id.data,
        userId,
        $or: [
          { "planning.year.status": "planned" },
          { "planning.month.status": "planned" },
        ],
      },
      { $set: { deadline } },
    );
    if (!result.matchedCount)
      throw new PlanError("Goal unavailable or no longer in Planned.");
  });
}
