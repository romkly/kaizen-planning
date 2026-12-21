"use client";

import { GoalQueue } from "./GoalQueue";

import { PriorityGoalCard } from "@/components/goals/PriorityGoalCard";

type GoalPriority = "must" | "want";

type Goal = {
  _id: string;
  title: string;
  category: string;
  priorityType: GoalPriority | null;
};

type UnassignedPriorityQueueProps = {
  goals: Goal[];
};

export function UnassignedPriorityQueue({
  goals,
}: UnassignedPriorityQueueProps) {
  return (
    <GoalQueue
      id="unassigned-priority"
      title="Goals without priority"
      hint="Decide which goals are essential and which are optional."
      empty="Every categorized goal has a priority."
      count={goals.length}
    >
      {goals.map((goal) => (
        <PriorityGoalCard key={goal._id} goal={goal} />
      ))}
    </GoalQueue>
  );
}
