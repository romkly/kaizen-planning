"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { savePlannedDeadline } from "@/server/actions/planned-deadline";

type Props = {
  goalId: string;
  deadline: string | Date | null;
};

export function PlannedDeadline({ goalId, deadline }: Props) {
  const date = deadline instanceof Date ? deadline.toISOString() : deadline;
  const initial = date?.slice(0, 10) ?? "";
  return (
    <Editor key={goalId + "/" + initial} goalId={goalId} initial={initial} />
  );
}

function Editor({ goalId, initial }: { goalId: string; initial: string }) {
  const router = useRouter();
  const [value, setValue] = useState(initial);
  const [saved, setSaved] = useState(initial);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function save(next: string) {
    setBusy(true);
    setError("");
    try {
      const result = await savePlannedDeadline(goalId, next || null);
      if (!result.success) {
        setError(result.error);
        return;
      }
      setValue(next);
      setSaved(next);
      router.refresh();
    } catch {
      setError("Could not save the due date. Try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div
      className="mt-2 flex flex-wrap items-center gap-2 text-xs text-zinc-300"
      onPointerDown={(event) => event.stopPropagation()}
      onMouseDown={(event) => event.stopPropagation()}
      onTouchStart={(event) => event.stopPropagation()}
      onKeyDown={(event) => event.stopPropagation()}
      onClick={(event) => event.stopPropagation()}
    >
      <label className="flex min-w-0 flex-wrap items-center gap-1">
        Due date
        <input
          type="date"
          min="1000-01-01"
          max="9999-12-31"
          disabled={busy}
          value={value}
          className="min-w-0 rounded border border-zinc-700 bg-zinc-950 p-1 [color-scheme:dark]"
          onChange={(event) => {
            setValue(event.target.value);
            setError("");
          }}
        />
      </label>
      {value !== saved && (
        <button
          type="button"
          disabled={busy}
          onClick={() => save(value)}
          className="rounded bg-zinc-100 px-2 py-1 text-black disabled:opacity-50"
        >
          Save
        </button>
      )}
      {saved && (
        <button
          type="button"
          disabled={busy}
          onClick={() => save("")}
          className="underline disabled:opacity-50"
        >
          Clear
        </button>
      )}
      {busy && <span role="status">Saving…</span>}
      {error && (
        <span role="alert" className="text-red-400">
          {error}
        </span>
      )}
    </div>
  );
}
