"use client";

import { GoalQueue } from "./GoalQueue";

import { useDraggable } from "@dnd-kit/core";

import type { VisionGoal } from "@/components/goals/VisionGoalCard";

type VisionQueueProps = {
  goals: VisionGoal[];
};

function QueueGoalCard({ goal }: { goal: VisionGoal }) {
  const {
    attributes,
    listeners,
    setNodeRef,
    isDragging,
  } = useDraggable({
    id: goal._id,
    data: {
      type: "queue-goal",
      goalId: goal._id,
    },
  });

  return (
    <article
      ref={setNodeRef}
      {...attributes}
      {...listeners}
      className={`
        cursor-grab touch-none rounded-xl border border-zinc-700
        bg-zinc-900 px-4 py-3 transition-colors hover:border-zinc-500
        active:cursor-grabbing
        ${isDragging ? "opacity-40" : ""}
      `}
    >
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm font-semibold text-white">
          {goal.title}
        </p>

        <span className="shrink-0 text-[10px] font-semibold uppercase text-zinc-500">
          {goal.priorityType}
        </span>
      </div>

      <p className="mt-2 text-xs capitalize text-zinc-600">
        {goal.category.replaceAll("-", " / ")}
      </p>
    </article>
  );
}

export function VisionQueue({ goals }: VisionQueueProps) {
  return (
    <GoalQueue
      id="vision-queue"
      title="Goal queue"
      hint="Drag goals onto your Vision Board."
      empty="Every prioritized goal is on the Vision Board. Drop a goal here to remove it from the board."
      count={goals.length}
    >
      {goals.map((goal) => (
        <QueueGoalCard key={goal._id} goal={goal} />
      ))}
    </GoalQueue>
  );
}
