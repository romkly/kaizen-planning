"use client";

import { useDraggable } from "@dnd-kit/core";

type DraggableGoalCardProps = {
  goal: {
    _id: string;
    title: string;
    category: string | null;
  };
};

export function DraggableGoalCard({
  goal,
}: DraggableGoalCardProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    isDragging,
  } = useDraggable({
    id: goal._id,
    data: {
      goalId: goal._id,
      category: goal.category,
    },
  });

  // DragOverlay follows the pointer. Keep the source in its grid cell.
  return (
    <div
      ref={setNodeRef}
      {...listeners}
      {...attributes}
      className={`
        min-w-0 cursor-grab touch-none [overflow-wrap:anywhere] rounded-xl border border-zinc-700
        bg-zinc-900 px-4 py-3 text-sm font-medium text-white
        transition-colors hover:border-zinc-500
        active:cursor-grabbing
        ${isDragging ? "opacity-30 shadow-none" : "shadow-md"}
      `}
    >
      {goal.title}
    </div>
  );
}
