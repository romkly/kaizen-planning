"use client";

import { Check, LoaderCircle, LockKeyhole } from "lucide-react";
import { useState, useTransition, type FormEvent } from "react";
import { updateDisplayName } from "@/server/actions/profile-actions";

type Props = { name: string; email: string };
type Feedback = { saved: true } | { error: string };

export function ProfileForm({ name, email }: Props) {
  const [draft, setDraft] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [pending, startTransition] = useTransition();
  const value = draft ?? name;
  const dirty = value.trim() !== name;
  const error = feedback && "error" in feedback ? feedback.error : null;

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!dirty || pending) return;
    setFeedback(null);
    startTransition(async () => {
      try {
        const result = await updateDisplayName(value);
        if (!result.success) {
          setFeedback({ error: result.error });
          return;
        }
        setDraft(null);
        setFeedback({ saved: true });
      } catch {
        setFeedback({ error: "Couldn’t save your name. Try again." });
      }
    });
  }

  return (
    <form onSubmit={onSubmit} noValidate>
      <div className="space-y-6 p-5 sm:p-7">
        <div>
          <div className="mb-2 flex items-center justify-between">
            <label htmlFor="profile-name" className="text-sm font-medium">
              Display name
            </label>
            <span
              aria-hidden="true"
              className="text-xs tabular-nums text-zinc-400"
            >
              {value.length} / 50
            </span>
          </div>
          <input
            id="profile-name"
            name="name"
            autoComplete="name"
            required
            minLength={2}
            maxLength={50}
            readOnly={pending}
            value={value}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? "name-error" : undefined}
            onChange={(event) => {
              setDraft(event.target.value);
              setFeedback(null);
            }}
            className="min-h-11 w-full rounded-xl border border-zinc-700 bg-zinc-950 px-3.5 py-2.5 text-base text-white outline-none focus:border-zinc-200 aria-invalid:border-red-400 sm:text-sm"
          />
          {error && (
            <p
              id="name-error"
              role="alert"
              className="mt-2 text-sm text-red-300"
            >
              {error}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="profile-email"
            className="mb-2 block text-sm font-medium"
          >
            Sign-in email
          </label>
          <div className="relative">
            <input
              id="profile-email"
              type="email"
              readOnly
              value={email}
              className="min-h-11 w-full rounded-xl border border-zinc-800 bg-zinc-900 py-2.5 pl-3.5 pr-11 text-base text-zinc-400 outline-none focus:border-zinc-500 sm:text-sm"
            />
            <LockKeyhole
              aria-hidden="true"
              className="pointer-events-none absolute right-4 top-1/2 size-4 -translate-y-1/2 text-zinc-500"
            />
          </div>
        </div>
      </div>

      <footer className="flex flex-wrap items-center justify-end gap-3 border-t border-zinc-800 px-5 py-4 sm:px-7 sm:py-5">
        <p
          role="status"
          className="mr-auto flex items-center gap-1.5 text-sm text-zinc-300"
        >
          {feedback && "saved" in feedback && (
            <>
              <Check aria-hidden="true" className="size-4" />
              Name saved.
            </>
          )}
        </p>
        {draft !== null && (
          <button
            type="button"
            disabled={pending}
            onClick={() => {
              setDraft(null);
              setFeedback(null);
            }}
            className="min-h-11 rounded-xl px-3 text-sm font-medium text-zinc-300 hover:bg-zinc-800 hover:text-white disabled:opacity-50"
          >
            Cancel
          </button>
        )}
        <button
          type="submit"
          disabled={!dirty || pending}
          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-zinc-100 px-5 text-sm font-semibold text-zinc-950 transition-colors hover:bg-white disabled:opacity-50"
        >
          {pending && (
            <LoaderCircle
              aria-hidden="true"
              className="size-4 motion-safe:animate-spin"
            />
          )}
          {pending ? "Saving…" : "Save changes"}
        </button>
      </footer>
    </form>
  );
}
