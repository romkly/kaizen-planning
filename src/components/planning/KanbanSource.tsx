"use client";

import { useDroppable } from "@dnd-kit/core";

import type { GoalItem } from "@/validators/goal";

import type { Period } from "./kanban-order";
import { SourceCard } from "./KanbanCards";

type Props = { goals: GoalItem[]; period: Period };

export function KanbanSource({ goals, period }: Props) {
  const { board, year } = period;
  const yearly = board === "year";
  const { setNodeRef, isOver } = useDroppable({
    id: `${board}-remove-zone`,
  });

  return (
    <aside
      ref={setNodeRef}
      className={`
        rounded-2xl border p-3 transition 2xl:p-4
        ${
          isOver
            ? "border-red-400/70 bg-red-950/20"
            : "border-zinc-800 bg-zinc-950"
        }
      `}
    >
      <header className="mb-4">
        <h2 className="font-semibold text-zinc-100">
          {yearly ? "Vision goals" : "Yearly goals"}
        </h2>

        <p className="mt-1 text-xs leading-5 text-zinc-400">
          {yearly
            ? `Drag a goal into the ${year} plan. Drop a scheduled goal back here to remove it.`
            : "Drag a yearly goal into this month. Drop a monthly goal back here to remove it from the selected month."}
        </p>
      </header>

      <div className="space-y-3">
        {goals.map((goal) => (
          <SourceCard key={goal._id} goal={goal} board={board} />
        ))}

        {goals.length === 0 ? (
          <div className="rounded-xl border border-dashed border-zinc-800 px-4 py-10 text-center text-xs text-zinc-400">
            {yearly
              ? `All available Vision goals are already scheduled for ${year}.`
              : "All yearly goals are already scheduled for this month."}
          </div>
        ) : null}
      </div>
    </aside>
  );
}
