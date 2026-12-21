import type {
  MonthlyPlanning,
  YearlyPlanning,
  MonthlyGoalStatus,
  YearlyGoalStatus,
} from "@/models/Goal";

export type YearMove = YearlyPlanning & { goalId: string };
export type MonthMove = MonthlyPlanning & { goalId: string };
export type Command =
  | { board: "year"; moves: YearMove[] }
  | { board: "month"; moves: MonthMove[] }
  | {
      board: "progress";
      ids: string[];
      descendants: boolean;
      previousParentId?: string | null;
    };

export interface Row {
  id: string;
  parent: string | null;
  year: YearlyPlanning | null;
  month: MonthlyPlanning | null;
  completed: boolean;
  completedAt: Date | null;
  progress: number;
}

export class PlanError extends Error {}

function columnKey(slot: MonthlyPlanning | YearlyPlanning) {
  const month = "month" in slot ? slot.month : "year";
  return [slot.year, month, slot.status].join("/");
}

function yearStatus(status: MonthlyGoalStatus): YearlyGoalStatus {
  return status === "today" ? "in-progress" : status;
}

// Input is the user's projected snapshot. All mutations are confined to copies.
export function planChanges(rows: Row[], command: Command, now = new Date()) {
  const byId = new Map<string, Row>();
  const children = new Map<string, Row[]>();
  const tails = new Map<string, number>();
  const dirty = new Set<string>();
  const requested = new Map<string, MonthlyGoalStatus>();
  const explicitParents = new Set<string>();

  function reserve(slot: YearlyPlanning | MonthlyPlanning) {
    const key = columnKey(slot);
    tails.set(key, Math.max(tails.get(key) ?? 0, slot.order + 1));
  }

  for (const original of rows) {
    const row = { ...original };
    byId.set(row.id, row);
    if (row.parent) {
      const siblings = children.get(row.parent) ?? [];
      siblings.push(row);
      children.set(row.parent, siblings);
    }
    if (row.year) reserve(row.year);
    if (row.month) reserve(row.month);
  }

  function get(id: string) {
    const row = byId.get(id);
    if (!row) throw new PlanError("Goal not found. Refresh the board.");
    return row;
  }

  // The other board has its own order. Leave gaps until its next reorder.
  function append<T extends YearlyPlanning | MonthlyPlanning>(slot: T): T {
    const next = { ...slot, order: tails.get(columnKey(slot)) ?? 0 };
    reserve(next);
    return next;
  }

  function mirror(row: Row, status: YearlyGoalStatus) {
    if (row.year && row.year.status !== status) {
      row.year = append({ ...row.year, status });
    }
    if (
      row.month &&
      row.month.year === row.year?.year &&
      row.month.status !== status
    ) {
      row.month = append({ ...row.month, status });
    }
  }

  function setCompletion(row: Row, done: boolean, percent: number) {
    row.progress = percent;
    row.completed = done;
    row.completedAt = done ? (row.completedAt ?? now) : null;
  }

  // Stop at an already indexed ancestor. Multiple siblings share one walk.
  function markBranch(row: Row) {
    let cursor: Row | undefined = row;
    while (cursor && !dirty.has(cursor.id)) {
      dirty.add(cursor.id);
      cursor = cursor.parent ? byId.get(cursor.parent) : undefined;
    }
  }

  if (command.board === "progress") {
    for (const id of command.ids) {
      const root = get(id);
      if (!command.descendants) {
        markBranch(root);
        continue;
      }
      const pending = [root];
      while (pending.length) {
        const row = pending.pop()!;
        if (dirty.has(row.id)) continue;
        dirty.add(row.id);
        for (const child of children.get(row.id) ?? []) pending.push(child);
      }
    }
  } else {
    // A drag sends a snapshot of the board. Only real moves can change status.
    for (const move of command.moves) {
      const row = get(move.goalId);
      const { year, status, order } = move;
      if ("month" in move) {
        if (row.year?.year !== year) {
          throw new PlanError("Assign the goal to this year first.");
        }
        const old = row.month;
        row.month = { year, month: move.month, status: move.status, order };
        reserve(row.month);
        if (
          old?.year === year &&
          old.month === move.month &&
          old.status === status
        )
          continue;
      } else {
        if (row.month && row.month.year !== year) {
          throw new PlanError(
            "Remove the existing monthly assignment before changing the year.",
          );
        }
        const old = row.year;
        row.year = { year, status: move.status, order };
        reserve(row.year);
        if (old?.year === year && old.status === status) continue;
      }
      requested.set(row.id, status);
    }

    for (const [id, status] of requested) {
      const row = get(id);
      if (command.board === "month") {
        const mapped = yearStatus(status);
        if (row.year && row.year.status !== mapped) {
          row.year = append({ ...row.year, status: mapped });
        }
      } else if (row.month && row.month.status !== status) {
        row.month = append({ ...row.month, status });
      }

      if (children.has(id)) {
        explicitParents.add(id);
        markBranch(row);
      } else {
        const done = status === "done";
        if (row.completed !== done || row.progress !== (done ? 100 : 0)) {
          setCompletion(row, done, done ? 100 : 0);
          markBranch(row);
        }
      }
    }
  }

  // Bottom-up traversal. Each affected node is reduced at most once.
  const remaining = new Map<string, number>();
  const ready: Row[] = [];
  for (const id of dirty) {
    const count = (children.get(id) ?? []).filter((child) =>
      dirty.has(child.id),
    ).length;
    remaining.set(id, count);
    if (!count) ready.push(get(id));
  }

  let processed = 0;
  while (ready.length) {
    const row = ready.pop()!;
    processed++;
    const kids = children.get(row.id);
    const wasDone = row.completed;
    if (kids?.length) {
      const done = kids.every((child) => child.completed);
      const average =
        kids.reduce((sum, child) => sum + child.progress, 0) / kids.length;
      if (
        explicitParents.has(row.id) &&
        (requested.get(row.id) === "done") !== done
      ) {
        throw new PlanError(
          done
            ? "Reopen a subgoal before reopening its parent."
            : "Finish all subgoals before moving their parent to Done.",
        );
      }
      setCompletion(row, done, done ? 100 : Math.min(99, Math.round(average)));
    } else if (
      command.board === "progress" &&
      row.id === command.previousParentId
    ) {
      // Its last child left. The old completion was derived from that child.
      setCompletion(row, false, 0);
    } else {
      setCompletion(row, row.completed, row.completed ? 100 : 0);
    }

    if (row.completed) {
      mirror(row, "done");
    } else if (
      !requested.has(row.id) &&
      (wasDone || row.year?.status === "done" || row.month?.status === "done")
    ) {
      mirror(row, "in-progress");
    }

    if (row.parent && dirty.has(row.parent)) {
      const count = remaining.get(row.parent)! - 1;
      remaining.set(row.parent, count);
      if (!count) ready.push(get(row.parent));
    }
  }
  if (processed !== dirty.size)
    throw new PlanError("Circular goal hierarchy detected.");

  const patches = new Map<string, Record<string, unknown>>();
  for (const before of rows) {
    const after = get(before.id);
    const set: Record<string, unknown> = {};
    for (const board of ["year", "month"] as const) {
      const a = before[board];
      const b = after[board];
      if (a === b || !b) continue;
      if (!a || columnKey(a) !== columnKey(b)) set["planning." + board] = b;
      else if (a.order !== b.order)
        set["planning." + board + ".order"] = b.order;
    }
    if (before.completed !== after.completed) set.completed = after.completed;
    if (before.progress !== after.progress) set.progress = after.progress;
    if (before.completedAt !== after.completedAt)
      set.completedAt = after.completedAt;
    if (Object.keys(set).length) patches.set(after.id, set);
  }
  return { patches, byId };
}
