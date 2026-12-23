"use client";

import { useState } from "react";
import type { GoalItem } from "@/validators/goal";
import { KanbanBoard } from "@/components/planning/KanbanBoard";
import { useKanbanGoals } from "@/components/planning/useKanbanGoals";

type YearlyKanbanProps = {
  initialGoals: GoalItem[];
  initialYear: number;
};

export function YearlyKanban({ initialGoals, initialYear }: YearlyKanbanProps) {
  const [goals, setGoals] = useKanbanGoals(initialGoals, "year");

  const [selectedYear, setSelectedYear] = useState(initialYear);

  function changeYear(amount: number) {
    setSelectedYear((currentYear) => currentYear + amount);
  }

  return (
    <div className="flex min-w-0 flex-1 flex-col gap-5">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="mt-1 text-3xl font-bold tracking-tight text-zinc-100">
            {selectedYear} plan
          </h1>

          <p className="mt-2 max-w-2xl text-sm leading-6 text-zinc-500">
            Choose which Vision goals deserve your attention this year.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => changeYear(-1)}
            aria-label="Previous year"
            className="rounded-lg border border-zinc-800 px-3 py-2 text-sm text-zinc-300 transition hover:border-zinc-600 hover:bg-zinc-900"
          >
            ←
          </button>

          <div className="min-w-24 rounded-lg border border-zinc-800 px-4 py-2 text-center text-sm font-semibold text-zinc-100">
            {selectedYear}
          </div>

          <button
            type="button"
            onClick={() => changeYear(1)}
            aria-label="Next year"
            className="rounded-lg border border-zinc-800 px-3 py-2 text-sm text-zinc-300 transition hover:border-zinc-600 hover:bg-zinc-900"
          >
            →
          </button>
        </div>
      </header>

      <KanbanBoard
        key={selectedYear}
        period={{ board: "year", year: selectedYear }}
        goals={goals}
        setGoals={setGoals}
      />
    </div>
  );
}
