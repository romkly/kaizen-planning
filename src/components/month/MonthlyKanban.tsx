"use client";

import { useState } from "react";
import type { GoalItem } from "@/validators/goal";
import { KanbanBoard } from "@/components/planning/KanbanBoard";
import { useKanbanGoals } from "@/components/planning/useKanbanGoals";

type MonthlyKanbanProps = {
  initialGoals: GoalItem[];
  initialYear: number;
  initialMonth: number;
};

const monthNames = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

export function MonthlyKanban({
  initialGoals,
  initialYear,
  initialMonth,
}: MonthlyKanbanProps) {
  const [goals, setGoals] = useKanbanGoals(initialGoals, "month");

  const [selectedYear, setSelectedYear] = useState(initialYear);

  const [selectedMonth, setSelectedMonth] = useState(initialMonth);

  function changeMonth(amount: number) {
    let nextMonth = selectedMonth + amount;
    let nextYear = selectedYear;

    if (nextMonth < 0) {
      nextMonth = 11;
      nextYear -= 1;
    }

    if (nextMonth > 11) {
      nextMonth = 0;
      nextYear += 1;
    }

    setSelectedMonth(nextMonth);
    setSelectedYear(nextYear);
  }

  function changeYear(amount: number) {
    setSelectedYear((currentYear) => currentYear + amount);
  }

  return (
    <div className="flex min-w-0 flex-1 flex-col gap-5">
      <header className="flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">
        <div>
          <h1 className="mt-1 text-3xl font-bold tracking-tight text-zinc-100">
            {monthNames[selectedMonth]} {selectedYear}
          </h1>

          <p className="mt-2 max-w-2xl text-sm leading-6 text-zinc-500">
            Select which yearly goals should receive your attention during this
            month.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => changeYear(-1)}
              className="rounded-lg border border-zinc-800 px-3 py-2 text-sm text-zinc-300 transition hover:border-zinc-600 hover:bg-zinc-900"
              aria-label="Previous year"
            >
              −
            </button>

            <div className="min-w-24 rounded-lg border border-zinc-800 px-4 py-2 text-center text-sm font-semibold text-zinc-100">
              {selectedYear}
            </div>

            <button
              type="button"
              onClick={() => changeYear(1)}
              className="rounded-lg border border-zinc-800 px-3 py-2 text-sm text-zinc-300 transition hover:border-zinc-600 hover:bg-zinc-900"
              aria-label="Next year"
            >
              +
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => changeMonth(-1)}
              className="rounded-lg border border-zinc-800 px-3 py-2 text-sm text-zinc-300 transition hover:border-zinc-600 hover:bg-zinc-900"
              aria-label="Previous month"
            >
              ←
            </button>

            <div className="min-w-32 rounded-lg border border-zinc-800 px-4 py-2 text-center text-sm font-semibold text-zinc-100">
              {monthNames[selectedMonth]}
            </div>

            <button
              type="button"
              onClick={() => changeMonth(1)}
              className="rounded-lg border border-zinc-800 px-3 py-2 text-sm text-zinc-300 transition hover:border-zinc-600 hover:bg-zinc-900"
              aria-label="Next month"
            >
              →
            </button>
          </div>
        </div>
      </header>

      <KanbanBoard
        key={selectedYear + "/" + selectedMonth}
        period={{ board: "month", year: selectedYear, month: selectedMonth }}
        goals={goals}
        setGoals={setGoals}
      />
    </div>
  );
}
