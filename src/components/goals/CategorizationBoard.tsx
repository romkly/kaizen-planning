"use client";

import {
  DndContext,
  DragEndEvent,
  DragOverlay,
  DragStartEvent,
  PointerSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import { useOptimistic, useState, useTransition } from "react";

import { CategoryColumn } from "@/components/goals/CatgeoryColumn";
import { UncategorizedGoalQueue } from "@/components/goals/UncategorizedGoalQueue";
import { updateGoalCategory } from "@/server/actions/category-actions";

type GoalCategory =
  "self-development" | "business" | "family" | "hobby" | "public-affairs";

type Goal = {
  _id: string;
  title: string;
  category: GoalCategory | null;
};

type CategorizationBoardProps = {
  initialGoals: Goal[];
};

const categoryDefinitions: Array<{
  id: GoalCategory;
  title: string;
  description: string;
}> = [
  {
    id: "self-development",
    title: "Self-development",
    description:
      "Health, education, discipline, confidence and personal growth.",
  },
  {
    id: "business",
    title: "Business / Work",
    description:
      "Career, income, projects, entrepreneurship and professional skills.",
  },
  {
    id: "family",
    title: "Family",
    description: "Relationships, family life, home and people close to you.",
  },
  {
    id: "hobby",
    title: "Hobby / Personal",
    description:
      "Travel, entertainment, creativity, hobbies and personal experiences.",
  },
  {
    id: "public-affairs",
    title: "Public Affairs",
    description:
      "Community, contribution, social impact and helping other people.",
  },
];

export function CategorizationBoard({
  initialGoals,
}: CategorizationBoardProps) {
  const [goals, setGoals] = useOptimistic(initialGoals);
  const [activeGoal, setActiveGoal] = useState<Goal | null>(null);
  const [error, setError] = useState("");
  const [isPending, startTransition] = useTransition();

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 6,
      },
    }),
  );

  function handleDragStart(event: DragStartEvent) {
    const draggedGoal = goals.find(
      (goal) => goal._id === String(event.active.id),
    );

    setActiveGoal(draggedGoal ?? null);
  }

  function handleDragCancel() {
    setActiveGoal(null);
  }

  function handleDragEnd(event: DragEndEvent) {
    setActiveGoal(null);
    setError("");

    const goalId = String(event.active.id);
    const overId = event.over ? String(event.over.id) : null;

    if (!overId) return;

    const selectedGoal = goals.find((goal) => goal._id === goalId);

    if (!selectedGoal) return;

    const newCategory: GoalCategory | null =
      overId === "uncategorized" ? null : (overId as GoalCategory);

    if (selectedGoal.category === newCategory) return;

    startTransition(async () => {
      setGoals((currentGoals) =>
        currentGoals.map((goal) =>
          goal._id === goalId
            ? {
                ...goal,
                category: newCategory,
              }
            : goal,
        ),
      );
      const result = await updateGoalCategory(goalId, newCategory);

      if (!result.success) {
        setError(result.error ?? "Failed to update category");
        return;
      }
    });
  }

  const uncategorizedGoals = goals.filter((goal) => goal.category === null);

  return (
    <div className="@container flex flex-1 flex-col gap-4">
      <DndContext
        id="kaizen-category"
        sensors={sensors}
        onDragStart={handleDragStart}
        onDragCancel={handleDragCancel}
        onDragEnd={handleDragEnd}
      >
        <UncategorizedGoalQueue goals={uncategorizedGoals} />

        {error && (
          <p className="mt-4 text-center text-sm text-red-400">{error}</p>
        )}

        {isPending && (
          <p
            role="status"
            className="pointer-events-none fixed bottom-4 right-4 z-40 rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm text-zinc-400"
          >
            Saving changes...
          </p>
        )}

        <div className="grid flex-1 gap-3 @md:grid-cols-2 @min-[55rem]:grid-cols-5 @min-[55rem]:grid-rows-[auto_1fr]">
          {categoryDefinitions.map((category) => (
            <CategoryColumn
              key={category.id}
              id={category.id}
              title={category.title}
              description={category.description}
              goals={goals.filter((goal) => goal.category === category.id)}
            />
          ))}
        </div>

        <DragOverlay dropAnimation={null} style={{ pointerEvents: "none" }}>
          {activeGoal ? (
            <div
              aria-hidden="true"
              className="h-full w-full [overflow-wrap:anywhere] rounded-xl border border-white bg-zinc-900 px-4 py-3 text-sm font-medium text-white shadow-2xl"
            >
              {activeGoal.title}
            </div>
          ) : null}
        </DragOverlay>
      </DndContext>
    </div>
  );
}
