import "server-only";

import { connectToDatabase } from "@/lib/mongodb";
import { Goal } from "@/models/Goal";
import { planChanges, PlanError, type Command, type Row } from "./board-engine";

export async function applyPlan(userId: string, command: Command) {
  await connectToDatabase();
  return Goal.db.transaction(
    async (session) => {
      // One projected snapshot keeps the number of queries independent of tree depth.
      const docs = await Goal.find({ userId })
        .select(
          "_id parentGoalId completed completedAt progress planning.year planning.month",
        )
        .session(session)
        .lean()
        .exec();

      const rows: Row[] = docs.map((doc) => ({
        id: String(doc._id),
        parent: doc.parentGoalId ? String(doc.parentGoalId) : null,
        year: doc.planning?.year ?? null,
        month: doc.planning?.month ?? null,
        completed: doc.completed ?? false,
        completedAt: doc.completedAt ?? null,
        progress: doc.progress ?? 0,
      }));
      const { patches, byId } = planChanges(rows, command);
      if (patches.size) {
        const operations = Array.from(patches, ([id, fields]) => ({
          updateOne: {
            filter: { _id: id, userId },
            update: { $set: fields },
          },
        }));
        const result = await Goal.bulkWrite(operations, { session });
        if (result.matchedCount !== operations.length) {
          throw new PlanError("Goals changed during saving. Reload and retry.");
        }
      }
      return byId;
    },
    { readPreference: "primary", readConcern: { level: "snapshot" } },
  );
}
