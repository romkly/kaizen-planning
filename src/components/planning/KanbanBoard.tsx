import {
  DndContext,
  DragOverlay,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import { startTransition, useMemo, useState } from "react";

import {
  MONTHLY_KANBAN_STATUSES,
  YEARLY_KANBAN_STATUSES,
} from "@/constants/goals";
import {
  removeGoalFromMonth,
  saveMonthlyGoalPositions,
} from "@/server/actions/monthly-planning-actions";
import {
  removeGoalFromYear,
  saveYearlyGoalPositions,
} from "@/server/actions/yearly-planning-actions";
import type { GoalItem } from "@/validators/goal";

import { GoalPreview } from "./KanbanCards";
import { KanbanColumn } from "./KanbanColumn";
import { KanbanGrid } from "./KanbanGrid";
import { KanbanSource } from "./KanbanSource";
import { kanbanCollision } from "./kanban-collision";
import {
  buildBoard,
  planDrop,
  type BoardChange,
  type Period,
} from "./kanban-order";

type Props = {
  period: Period;
  goals: GoalItem[];
  setGoals: (goals: GoalItem[]) => void;
};

function saveChange(board: Period["board"], change: BoardChange) {
  switch (change.kind) {
    case "year":
      return saveYearlyGoalPositions(change.moves);
    case "month":
      return saveMonthlyGoalPositions(change.moves);
    case "remove":
      return board === "year"
        ? removeGoalFromYear(change.goalId)
        : removeGoalFromMonth(change.goalId);
  }
}

export function KanbanBoard({ period, goals, setGoals }: Props) {
  const { board } = period;
  const [activeId, setActiveId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
  );
  const statuses =
    board === "year" ? YEARLY_KANBAN_STATUSES : MONTHLY_KANBAN_STATUSES;
  const view = useMemo(() => buildBoard(goals, period), [goals, period]);
  const activeGoal = activeId ? view.visible.get(activeId) : null;

  function handleDragEnd({ active, over }: DragEndEvent) {
    setActiveId(null);
    const goalId = active.data.current?.goalId;
    if (!over || typeof goalId !== "string") return;
    setError(null);

    const data = over.data.current;
    const status = statuses.find((s) => s === data?.status);
    const target =
      over.id === `${board}-remove-zone`
        ? "source"
        : status
          ? { status, goalId: data?.goalId }
          : null;
    if (!target) return;
    const change = planDrop(view, goalId, target);
    if (!change) return;
    if ("error" in change) {
      setError(change.error);
      return;
    }

    startTransition(async () => {
      setGoals(change.goals);
      const result = await saveChange(board, change);
      if (!result.success) setError(result.error);
    });
  }

  return (
    <DndContext
      id={`kaizen-${board}`}
      sensors={sensors}
      collisionDetection={kanbanCollision}
      onDragStart={({ active }) =>
        setActiveId(active.data.current?.goalId ?? null)
      }
      onDragCancel={() => setActiveId(null)}
      onDragEnd={handleDragEnd}
    >
      {error && (
        <div
          role="alert"
          className="rounded-xl border border-red-900/70 bg-red-950/30 px-4 py-3 text-sm text-red-300"
        >
          {error}
        </div>
      )}
      <KanbanGrid>
        <KanbanSource goals={view.source} period={period} />
        {statuses.map((status) => (
          <KanbanColumn
            key={status}
            board={board}
            status={status}
            goals={view.columns.get(status) ?? []}
          />
        ))}
      </KanbanGrid>
      <DragOverlay
        dropAnimation={board === "month" ? null : undefined}
        style={{ pointerEvents: "none" }}
      >
        {activeGoal && <GoalPreview goal={activeGoal} />}
      </DragOverlay>
    </DndContext>
  );
}
