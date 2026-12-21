"use client";

import { GoalQueue } from "./GoalQueue";

import { DraggableGoalCard } from "@/components/goals/DraggableGoalCard";

type Goal = {
  _id: string;
  title: string;
  category: string | null;
};

type UncategorizedGoalQueueProps = {
  goals: Goal[];
};

export function UncategorizedGoalQueue({
  goals,
}: UncategorizedGoalQueueProps) {
  return (
    <GoalQueue
      id="uncategorized"
      title="Uncategorized goals"
      hint="Drag each goal into the category that fits it best."
      empty="All goals have been categorized. Drop a goal here to remove its category."
      count={goals.length}
    >
      {goals.map((goal) => (
        <DraggableGoalCard key={goal._id} goal={goal} />
      ))}
    </GoalQueue>
  );
}
