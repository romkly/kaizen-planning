import "server-only";

import type { ClientSession } from "mongoose";

import { connectToDatabase } from "@/lib/mongodb";
import { Goal } from "@/models/Goal";

import {
  planChanges,
  PlanError,
  type Command,
  type Row,
} from "./board-engine";

export type GoalRow = Row & {
  onBoard: boolean;
};

export async function readRows(
  userId: string,
  session: ClientSession,
): Promise<GoalRow[]> {
  const docs = await Goal.find({ userId })
    .select(
      "_id parentGoalId placement.visionBoard completed completedAt progress planning.year planning.month",
    )
    .session(session)
    .lean()
    .exec();

  return docs.map((doc) => ({
    id: String(doc._id),

    parent: doc.parentGoalId
      ? String(doc.parentGoalId)
      : null,

    onBoard: doc.placement?.visionBoard === true,

    year: doc.planning?.year ?? null,
    month: doc.planning?.month ?? null,

    completed: doc.completed ?? false,
    completedAt: doc.completedAt ?? null,
    progress: doc.progress ?? 0,
  }));
}

export async function writePatches(
  userId: string,
  session: ClientSession,
  patches: Map<string, Record<string, unknown>>,
) {
  if (!patches.size) return;

  const operations = Array.from(
    patches,
    ([id, fields]) => ({
      updateOne: {
        filter: {
          _id: id,
          userId,
        },
        update: {
          $set: fields,
        },
      },
    }),
  );

  const result = await Goal.bulkWrite(
    operations,
    { session },
  );

  if (result.matchedCount !== operations.length) {
    throw new PlanError(
      "Goals changed during saving. Reload and retry.",
    );
  }
}

export async function applyPlan(
  userId: string,
  command: Command,
) {
  await connectToDatabase();

  return Goal.db.transaction(
    async (session) => {
      const rows = await readRows(userId, session);

      const { patches, byId } = planChanges(
        rows,
        command,
      );

      await writePatches(
        userId,
        session,
        patches,
      );

      return byId;
    },
    {
      readPreference: "primary",
      readConcern: {
        level: "snapshot",
      },
    },
  );
}