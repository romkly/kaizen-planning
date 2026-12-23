"use client";

import type { ReactNode } from "react";
import { useFormStatus } from "react-dom";

export function ContinueButton({
  children,
  className,
}: {
  children: ReactNode;
  className: string;
}) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      aria-busy={pending}
      className={className}
    >
      {pending ? "Continuing…" : children}
    </button>
  );
}
