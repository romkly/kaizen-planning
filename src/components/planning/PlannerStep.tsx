import Link from "next/link";
import type { ReactNode } from "react";

import { advanceOnboarding } from "@/server/actions/onboarding-actions";

const steps = {
  brainstorm: {
    title: "Life Goals Brainstorm",
    description:
      "Write down all your wishes and goals until you run out of ideas.",
    width: "max-w-6xl",
    back: null,
    number: 1,
  },
  categorize: {
    title: "Categorize Your Goals",
    description:
      "Organize your goals by area of life. You can move them between categories at any time.",
    width: "max-w-[1600px]",
    back: "/brainstorm",
    number: 2,
  },
  priorities: {
    title: "Musts and Wants",
    description:
      "Separate essential commitments from goals that are desirable but optional.",
    width: "max-w-7xl",
    back: "/categorize",
    number: 3,
  },
  vision: {
    title: "Vision Board",
    description:
      "Map your long-term goals and connect them to the subgoals that support them.",
    width: "max-w-[1600px]",
    back: "/priorities",
    number: 4,
  },
};

type Props = { step: keyof typeof steps; children: ReactNode };

export function PlannerStep({ step, children }: Props) {
  const { title, description, width, back, number } = steps[step];

  return (
    <section
      className={`mx-auto flex w-full flex-1 flex-col gap-4 sm:gap-5 text-white ${width}`}
    >
      <header className="text-center">
        <p className="mb-1 hidden text-xs font-semibold uppercase tracking-widest text-zinc-400 group-data-[onboarding=true]/planner:block">
          Step {number} of 4
        </p>
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
          {title}
        </h1>
        <p className="mx-auto mt-2 max-w-3xl text-sm text-zinc-400 sm:text-base">
          {description}
        </p>
      </header>

      <div className="flex min-w-0 flex-1 flex-col gap-4">{children}</div>

      <footer className="flex flex-wrap items-center justify-end gap-3 border-t border-zinc-800 pt-4 text-sm font-semibold">
        {back && (
          <Link
            href={back}
            className="mr-auto rounded-lg border border-zinc-700 px-5 py-3 text-zinc-300 transition hover:border-white hover:text-white"
          >
            Back
          </Link>
        )}
        <form action={advanceOnboarding.bind(null, step)}>
          <button
            type="submit"
            className="rounded-lg border border-zinc-700 px-5 py-3 transition hover:bg-white hover:text-black"
          >
            {step === "vision" ? (
              <>
                Continue
                <span className="hidden sm:inline"> to yearly planning</span>
              </>
            ) : (
              "Continue"
            )}
          </button>
        </form>
      </footer>
    </section>
  );
}
