"use client";

import {
  useEffect,
  useMemo,
  useOptimistic,
  useState,
  useSyncExternalStore,
} from "react";
import type { GoalItem } from "@/validators/goal";

const demoKey = "kaizen-demo-goals";
const demo = process.env.NEXT_PUBLIC_DEMO_MODE === "true";
const subscribe = () => () => {};
const serverSnapshot = () => false;
const clientSnapshot = () => true;

function readDemoGoals() {
  try {
    const raw = localStorage.getItem(demoKey);
    const parsed = raw && JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as GoalItem[]) : null;
  } catch {
    return null;
  }
}

// Use the server result as soon as a move finishes. Demo mode has no server writes.
export function useKanbanGoals(initial: GoalItem[], board: "year" | "month") {
  const [goals, preview] = useOptimistic(initial);
  const [local, setLocal] = useState<GoalItem[] | null>(null);
  const hydrated = useSyncExternalStore(
    subscribe,
    demo ? clientSnapshot : serverSnapshot,
    serverSnapshot,
  );
  const persist = demo && board === "year";
  useEffect(() => {
    if (persist && local) {
      try {
        localStorage.setItem(demoKey, JSON.stringify(local));
      } catch {
        // Private browsing may restrict storage. Keep the in-memory board usable.
      }
    }
  }, [persist, local]);

  const saved = useMemo(
    () => (persist && hydrated ? readDemoGoals() : null),
    [persist, hydrated],
  );
  if (!demo) return [goals, preview] as const;
  return [local ?? saved ?? initial, setLocal] as const;
}
