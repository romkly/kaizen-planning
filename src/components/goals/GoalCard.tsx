"use client";

import { useState, useTransition } from "react";
import { deleteGoal, updateGoalTitle } from "@/server/actions/goal-actions";

type GoalCardProps = {
  goal: {
    _id: string;
    title: string;
  };
};

export function GoalCard({ goal }: GoalCardProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [title, setTitle] = useState(goal.title);
  const [isPending, startTransition] = useTransition();

  const [error, setError] = useState("");

  function handleDelete() {
    setError("");
    startTransition(async () => {
      try {
        const result = await deleteGoal(goal._id);
        if (!result.success) {
          setError(result.error);
          return;
        }
      } catch {
        setError("Could not delete this goal. Please retry.");
      }
    });
  }

  function handleSave() {
    if (isPending) return;
    if (title.trim() === goal.title) {
      setIsEditing(false);
      return;
    }
    startTransition(async () => {
      setError("");
      const result = await updateGoalTitle(goal._id, title);

      if (!result.success) {
        setError(result.error ?? "Could not update the title.");
        setTitle(goal.title);
        setIsEditing(false);
        return;
      }

      setIsEditing(false);
    });
  }

  return (
    <div
      onDoubleClick={() => {
        setTitle(goal.title);
        setIsEditing(true);
      }}
      className="group relative flex min-h-24 min-w-0 flex-col items-center justify-center rounded-xl border border-zinc-700 bg-zinc-900/80 p-2 text-center text-sm sm:p-3 sm:text-base font-semibold shadow-lg"
    >
      <button
        type="button"
        aria-label={`Delete ${goal.title}`}
        onDoubleClick={(event) => event.stopPropagation()}
        onClick={handleDelete}
        disabled={isPending}
        className="absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-md border border-zinc-700 text-sm text-zinc-400 opacity-0 transition hover:border-red-400 hover:text-red-400 group-hover:opacity-100 focus-visible:opacity-100 [@media(hover:none)]:opacity-100 disabled:opacity-50"
      >
        ×
      </button>

      {isEditing ? (
        <input
          value={title}
          autoFocus
          onChange={(event) => setTitle(event.target.value)}
          onBlur={handleSave}
          readOnly={isPending}
          onKeyDown={(event) => {
            if (event.key === "Enter") event.currentTarget.blur();

            if (event.key === "Escape") {
              setTitle(goal.title);
              setIsEditing(false);
            }
          }}
          className="w-full bg-transparent px-2 text-center outline-none"
        />
      ) : (
        <span className="max-w-full px-7">{goal.title}</span>
      )}
      {error && (
        <p role="alert" className="mt-2 text-sm font-normal text-red-400">
          {error}
        </p>
      )}
    </div>
  );
}
