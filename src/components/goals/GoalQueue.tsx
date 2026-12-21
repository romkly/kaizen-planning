"use client";

import { useDroppable } from "@dnd-kit/core";
import type { ReactNode } from "react";

type Props = {
  id: string;
  title: string;
  hint: string;
  empty: string;
  count: number;
  children: ReactNode;
};

export function GoalQueue({ id, title, hint, empty, count, children }: Props) {
  const { isOver, setNodeRef } = useDroppable({ id, data: { type: id } });
  return (
    <section
      ref={setNodeRef}
      className={`rounded-2xl border p-3 sm:p-4 transition-colors ${isOver ? "border-white bg-zinc-900" : "border-zinc-800 bg-zinc-950"}`}
    >
      <header className="mb-3 flex items-start justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold">{title}</h2>
          <p className="text-sm text-zinc-400">{hint}</p>
        </div>
        <span className="rounded-full border border-zinc-700 px-2 py-0.5 text-xs text-zinc-400">
          {count}
        </span>
      </header>
      {count ? (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {children}
        </div>
      ) : (
        <p className="rounded-xl border border-dashed border-zinc-800 px-4 py-3 text-center text-sm text-zinc-400">
          {empty}
        </p>
      )}
    </section>
  );
}
