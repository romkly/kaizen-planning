"use client";

import { useDraggable } from "@dnd-kit/core";

type GoalPriority = "must" | "want";

type PriorityGoalCardProps = {
  goal: {
    _id: string;
    title: string;
    category: string;
    priorityType: GoalPriority | null;
  };
};

export function PriorityGoalCard({
  goal,
}: PriorityGoalCardProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    isDragging,
  } = useDraggable({
    id: goal._id,
    data: {
      goalId: goal._id,
      priorityType: goal.priorityType,
    },
  });

  // DragOverlay follows the pointer. Keep the source in its grid cell.
  return (
    <article
      ref={setNodeRef}
      {...attributes}
      {...listeners}
      className={`
        min-w-0 cursor-grab touch-none [overflow-wrap:anywhere] rounded-xl border border-zinc-700
        bg-zinc-900 px-4 py-3 transition-colors
        hover:border-zinc-500 active:cursor-grabbing
        ${isDragging ? "opacity-30 shadow-none" : "shadow-md"}
      `}
    >
      <p className="text-sm font-semibold text-white">{goal.title}</p>

      <p className="mt-2 text-xs capitalize text-zinc-500">
        {goal.category.replaceAll("-", " / ")}
      </p>
    </article>
  );
}
