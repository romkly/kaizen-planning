"use client";

import { useDroppable } from "@dnd-kit/core";
import {
  SortableContext,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";

import type { GoalItem, MonthlyGoalStatus } from "@/validators/goal";
import type { Board } from "./kanban-order";
import { BoardCard } from "./KanbanCards";

type ColumnProps = {
  board: Board;
  status: MonthlyGoalStatus;
  goals: GoalItem[];
};

const labels = {
  todo: "To Do",
  planned: "Planned",
  "in-progress": "In Progress",
  today: "Today",
  done: "Done",
} satisfies Record<MonthlyGoalStatus, string>;

export function KanbanColumn({ board, status, goals }: ColumnProps) {
  const { setNodeRef, isOver } = useDroppable({
    id: `${board}-column:${status}`,
    data: { status },
  });
  const sortableIds = goals.map((goal) => `${board}:${goal._id}`);
  const descriptions = {
    todo:
      board === "year"
        ? "Goals you may work on this year."
        : "Goals available for this month.",
    planned: `Goals committed to the ${board}ly plan.`,
    "in-progress": "Goals currently receiving active work.",
    today: "Goals that need attention today.",
    done: `Goals completed during this ${board}.`,
  };

  return (
    <section
      ref={setNodeRef}
      className={`
        rounded-2xl border p-3 transition 2xl:p-4
        ${
          isOver
            ? "border-zinc-400 bg-zinc-900/80"
            : "border-zinc-800 bg-zinc-950"
        }
      `}
    >
      <header className="mb-4">
        <div className="flex items-center justify-between gap-3">
          <h2 className="font-semibold text-zinc-100">{labels[status]}</h2>

          <span className="rounded-full border border-zinc-700 px-2 py-0.5 text-xs text-zinc-400">
            {goals.length}
          </span>
        </div>

        <p className="mt-1 min-h-10 text-xs leading-5 text-zinc-400">
          {descriptions[status]}
        </p>
      </header>

      <SortableContext
        items={sortableIds}
        strategy={verticalListSortingStrategy}
      >
        <div className="space-y-3">
          {goals.map((goal) => (
            <BoardCard key={goal._id} goal={goal} board={board} />
          ))}

          {goals.length === 0 ? (
            <div
              className={`
                flex min-h-32 items-center justify-center
                rounded-xl border border-dashed px-4
                text-center text-xs
                ${
                  isOver
                    ? "border-zinc-500 text-zinc-300"
                    : "border-zinc-800 text-zinc-400"
                }
              `}
            >
              Drop goals here
            </div>
          ) : null}
        </div>
      </SortableContext>
    </section>
  );
}
