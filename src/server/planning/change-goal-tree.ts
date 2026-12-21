import "server-only";

import { Types, type ClientSession } from "mongoose";
import { revalidatePath } from "next/cache";
import { getServerSession } from "next-auth";
import { z } from "zod";

import { authOptions } from "@/auth";
import { connectToDatabase } from "@/lib/mongodb";
import { Goal } from "@/models/Goal";
import { planChanges, PlanError } from "./board-engine";
import { readRows, writePatches, type GoalRow } from "./store";

const id = z
  .string()
  .regex(/^[0-9a-f]{24}$/i)
  .transform((value) => value.toLowerCase());
const changeSchema = z.discriminatedUnion("type", [
  z.object({ type: z.literal("delete"), goalId: id }),
  z.object({ type: z.literal("complete"), goalId: id, completed: z.boolean() }),
  z.object({
    type: z.literal("move"),
    goalId: id,
    onBoard: z.boolean(),
    parentId: id.nullable(),
  }),
]);
type Change = z.infer<typeof changeSchema>;

function checkParent(
  rows: Map<string, GoalRow>,
  goalId: string,
  parentId: string,
) {
  if (!rows.get(parentId)?.onBoard) {
    throw new PlanError("Parent goal not found on the Vision Board.");
  }

  const visited = new Set([goalId]);
  let current: string | null = parentId;
  while (current) {
    if (visited.has(current))
      throw new PlanError("This move would create a cycle.");
    visited.add(current);
    current = rows.get(current)?.parent ?? null;
  }
}

async function saveChange(
  userId: string,
  change: Change,
  session: ClientSession,
) {
  const snapshot = await readRows(userId, session);
  const rows = new Map(snapshot.map((row) => [row.id, row]));
  const goal = rows.get(change.goalId);
  if (!goal) throw new PlanError("Goal not found.");

  const hasChildren = snapshot.some((row) => row.parent === goal.id);
  const affected = new Set<string>();
  const fields: Record<string, unknown> = {};
  const previous = goal.parent;
  if (previous && rows.has(previous)) affected.add(previous);

  switch (change.type) {
    case "delete": {
      if (hasChildren) {
        throw new PlanError(
          "Move the subgoals to another parent or to the Vision Board root before deleting this goal.",
        );
      }
      const result = await Goal.deleteOne(
        { _id: goal.id, userId },
        { session },
      );
      if (result.deletedCount !== 1) throw new PlanError("Goal not found.");
      rows.delete(goal.id);
      break;
    }
    case "complete": {
      if (hasChildren)
        throw new PlanError("Complete the subgoals to finish this goal.");
      goal.completed = change.completed;
      fields.completed = change.completed;
      break;
    }
    case "move": {
      if (!change.onBoard && hasChildren) {
        throw new PlanError(
          "Move the subgoals first to keep them visible on the Vision Board.",
        );
      }
      const parent = change.onBoard ? change.parentId : null;
      if (parent) {
        checkParent(rows, goal.id, parent);
        affected.add(parent);
      }
      goal.parent = parent;
      fields.parentGoalId = parent ? new Types.ObjectId(parent) : null;
      fields["placement.visionBoard"] = change.onBoard;
      break;
    }
  }

  if (rows.has(goal.id)) affected.add(goal.id);
  if (!affected.size) return;

  // Compute progress on the new tree, including both sides of a move.
  const { patches } = planChanges(Array.from(rows.values()), {
    board: "progress",
    ids: [...affected],
    descendants: false,
    previousParentId:
      change.type === "delete" || goal.parent !== previous ? previous : null,
  });
  if (rows.has(goal.id))
    patches.set(goal.id, { ...patches.get(goal.id), ...fields });

  // Concurrent moves/deletions must conflict even if the percentage stayed the same.
  const parents = [...affected].filter(
    (key) => key !== goal.id && !patches.has(key),
  );
  if (parents.length) {
    await Goal.updateMany(
      { _id: { $in: parents }, userId },
      { $inc: { __v: 1 } },
      { session },
    );
  }
  await writePatches(userId, session, patches);
}

export async function changeGoalTree(input: Change) {
  const auth = await getServerSession(authOptions);
  const userId = auth?.user?.id;
  if (!userId) return { success: false as const, error: "Unauthorized" };

  const parsed = changeSchema.safeParse(input);
  if (!parsed.success)
    return { success: false as const, error: "Invalid goal change." };

  try {
    await connectToDatabase();
    await Goal.db.transaction(
      (session) => saveChange(userId, parsed.data, session),
      { readPreference: "primary", readConcern: { level: "snapshot" } },
    );
  } catch (error) {
    if (error instanceof PlanError)
      return { success: false as const, error: error.message };
    console.error(
      "Goal change failed",
      error instanceof Error ? error.name : "Unknown error",
    );
    return {
      success: false as const,
      error: "Could not save the goal. Please retry.",
    };
  }

  if (parsed.data.type === "delete") {
    revalidatePath("/brainstorm");
    revalidatePath("/categorize");
    revalidatePath("/priorities");
  }
  revalidatePath("/vision");
  revalidatePath("/year");
  revalidatePath("/month");
  return { success: true as const };
}
