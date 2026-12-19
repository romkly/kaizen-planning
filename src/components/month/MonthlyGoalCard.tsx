"use client";

import { useDraggable } from "@dnd-kit/core";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";

import { PlannedDeadline } from "@/components/planning/PlannedDeadline";
import type { GoalItem } from "@/validators/goal";

type MonthlyGoalCardProps = {
  goal: GoalItem;
  source: "year" | "month";
  overlay?: boolean;
};

function CardContent({ goal }: { goal: GoalItem }) {
  const progress = Math.min(100, Math.max(0, goal.progress ?? 0));

  return (
    <div className="flex items-start gap-3">
      {goal.icon && <span className="shrink-0 text-lg">{goal.icon}</span>}

      <div className="min-w-0 flex-1">
        <h3
          className={`break-words text-sm font-semibold text-zinc-100 ${goal.completed ? "line-through" : ""}`}
        >
          {goal.title}
        </h3>

        <div className="mt-2 flex items-center gap-2">
          <div className="h-1.5 min-w-0 flex-1 overflow-hidden rounded-full bg-zinc-800">
            <div
              className="h-full rounded-full bg-zinc-300"
              style={{ width: `${progress}%` }}
            />
          </div>
          <span className="shrink-0 text-xs text-zinc-500">{progress}%</span>
        </div>
      </div>

      <span
        aria-hidden="true"
        className="shrink-0 select-none text-sm text-zinc-600"
      >
        ⋮⋮
      </span>
    </div>
  );
}

export function MonthlyGoalCard({
  goal,
  source,
  overlay = false,
}: MonthlyGoalCardProps) {
  // The overlay is visual only. It never registers a second drag target.
  if (overlay) {
    return (
      <article
        className={`w-[260px] rounded-xl border border-zinc-600 bg-zinc-900 p-3 shadow-2xl ${goal.completed ? "opacity-70" : ""}`}
      >
        <CardContent goal={goal} />
      </article>
    );
  }

  return source === "month" ? (
    <BoardCard goal={goal} />
  ) : (
    <SourceCard goal={goal} />
  );
}

function SourceCard({ goal }: { goal: GoalItem }) {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: `year-source:${goal._id}`,
    data: { type: "year-source-goal", goalId: goal._id, source: "year" },
  });

  // Only DragOverlay moves while dragging from the source column.
  return (
    <article
      ref={setNodeRef}
      {...attributes}
      {...listeners}
      className={`w-full cursor-grab touch-none rounded-xl border border-zinc-800 bg-zinc-900 p-3 transition-colors hover:border-zinc-600 active:cursor-grabbing
        ${isDragging ? "opacity-30" : goal.completed ? "opacity-70" : ""}`}
    >
      <CardContent goal={goal} />
    </article>
  );
}

function BoardCard({ goal }: { goal: GoalItem }) {
  const status = goal.planning?.month?.status;
  const {
    attributes,
    listeners,
    setNodeRef,
    setActivatorNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: `month:${goal._id}`,
    data: { type: "month-goal", goalId: goal._id, source: "month", status },
  });

  return (
    <article
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className={`w-full rounded-xl border border-zinc-800 bg-zinc-900 transition-colors hover:border-zinc-600
        ${isDragging ? "opacity-30" : goal.completed ? "opacity-70" : ""}`}
    >
      <div
        ref={setActivatorNodeRef}
        {...attributes}
        {...listeners}
        className="cursor-grab touch-none rounded-xl p-3 active:cursor-grabbing"
      >
        <CardContent goal={goal} />
      </div>

      {status === "planned" && (
        <div className="px-3 pb-3">
          <PlannedDeadline goalId={goal._id} deadline={goal.deadline ?? null} />
        </div>
      )}
    </article>
  );
}
