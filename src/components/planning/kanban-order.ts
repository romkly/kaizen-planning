import type { GoalItem, MonthlyGoalStatus } from "@/validators/goal";
import type { MonthMove, YearMove } from "@/server/planning/board-engine";

export type Period =
  | { board: "year"; year: number }
  | { board: "month"; year: number; month: number };
export type Board = Period["board"];

type Status = MonthlyGoalStatus;
type Destination = "source" | { status: Status; goalId?: string };

export type BoardChange = { goals: GoalItem[] } & (
  | { kind: "remove"; goalId: string }
  | { kind: "year"; moves: YearMove[] }
  | { kind: "month"; moves: MonthMove[] }
);

function statusInPeriod(goal: GoalItem, period: Period) {
  if (period.board === "year") {
    const slot = goal.planning?.year;
    return slot?.year === period.year ? slot.status : null;
  }
  const slot = goal.planning?.month;
  return slot?.year === period.year && slot.month === period.month
    ? slot.status
    : null;
}

function inSource(goal: GoalItem, period: Period) {
  if (period.board === "month")
    return goal.planning?.year?.year === period.year;
  return (
    goal.category !== null &&
    goal.priorityType !== null &&
    goal.placement?.visionBoard !== false
  );
}

// Only the new column arrays are sorted. The server snapshot keeps its order.
export function buildBoard(goals: GoalItem[], period: Period) {
  const columns = new Map<Status, GoalItem[]>();
  const source: GoalItem[] = [];
  const visible = new Map<string, GoalItem>();
  for (const goal of goals) {
    const status = statusInPeriod(goal, period);
    if (status) {
      const column = columns.get(status);
      if (column) column.push(goal);
      else columns.set(status, [goal]);
    } else if (inSource(goal, period)) {
      source.push(goal);
    } else {
      continue;
    }
    visible.set(goal._id, goal);
  }
  for (const column of columns.values()) {
    column.sort(
      (a, b) =>
        (a.planning?.[period.board]?.order ?? 0) -
        (b.planning?.[period.board]?.order ?? 0),
    );
  }
  return { period, goals, columns, source, visible };
}

export function planDrop(
  view: ReturnType<typeof buildBoard>,
  goalId: string,
  target: Destination,
): BoardChange | { error: string } | null {
  const { period, goals, columns, visible } = view;
  const dragged = visible.get(goalId);
  if (!dragged) return null;
  const from = statusInPeriod(dragged, period);

  if (target === "source") {
    if (!from) return null;
    // The remove action clears only this assignment and preserves all other orders.
    return {
      kind: "remove",
      goalId,
      goals: goals.map((goal) =>
        goal._id === goalId
          ? { ...goal, planning: { ...goal.planning, [period.board]: null } }
          : goal,
      ),
    };
  }
  if (target.goalId === goalId) return null;
  if (period.board === "year" && target.status === "today") return null;
  if (
    period.board === "month" &&
    dragged.planning?.year?.year !== period.year
  ) {
    return { error: "This goal is not assigned to the selected yearly plan." };
  }

  // Same column uses the hovered card's previous index, in either direction.
  // Moving between columns inserts before the hovered card. Empty space appends.
  const destination = columns.get(target.status) ?? [];
  const index =
    target.goalId === undefined
      ? destination.length
      : destination.findIndex((goal) => goal._id === target.goalId);
  if (index < 0) return null;
  const reordered = destination.filter((goal) => goal._id !== goalId);
  reordered.splice(index, 0, dragged);

  const changes = new Map<string, { status: Status; order: number }>();
  function collect(column: GoalItem[], status: Status) {
    column.forEach((goal, order) => {
      if (
        statusInPeriod(goal, period) !== status ||
        goal.planning?.[period.board]?.order !== order
      ) {
        changes.set(goal._id, { status, order });
      }
    });
  }
  collect(reordered, target.status);
  if (from && from !== target.status) {
    collect(
      (columns.get(from) ?? []).filter((goal) => goal._id !== goalId),
      from,
    );
  }
  if (!changes.size) return null;

  // Derive the preview and the server payload from the very same positions.
  const yearMoves: YearMove[] = [];
  const monthMoves: MonthMove[] = [];
  const next = goals.map((goal) => {
    const change = changes.get(goal._id);
    if (!change) return goal;
    const { status, order } = change;
    const { year } = period;
    if (period.board === "month") {
      const month = { year, month: period.month, status, order };
      monthMoves.push({ goalId: goal._id, ...month });
      return { ...goal, planning: { ...goal.planning, month } };
    }
    if (status === "today")
      throw new Error("Today belongs to the monthly board.");
    const slot = { year, status, order };
    yearMoves.push({ goalId: goal._id, ...slot });
    return { ...goal, planning: { ...goal.planning, year: slot } };
  });

  return period.board === "year"
    ? { kind: "year", goals: next, moves: yearMoves }
    : { kind: "month", goals: next, moves: monthMoves };
}
