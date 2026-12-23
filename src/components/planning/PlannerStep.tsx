import Link from "next/link";
import type { ReactNode } from "react";

import { canAccessStep } from "@/lib/onboarding";
import {
  onboardingRequirement,
  type SetupGoal,
} from "@/lib/onboarding-requirements";
import { getOnboardingStep } from "@/server/actions/get-onboarding-step";
import { ContinueButton } from "./ContinueButton";
import { advanceOnboarding } from "@/server/actions/onboarding-actions";

const steps = {
  brainstorm: {
    hint: "Add at least one goal to continue.",
    title: "Life Goals Brainstorm",
    description:
      "Write down all your wishes and goals until you run out of ideas.",
    width: "max-w-6xl",
    back: null,
    number: 1,
    next: "/categorize",
  },
  categorize: {
    hint: "Assign a category to at least one goal.",
    title: "Categorize Your Goals",
    description:
      "Organize your goals by area of life. You can move them between categories at any time.",
    width: "max-w-[1600px]",
    back: "/brainstorm",
    number: 2,
    next: "/priorities",
  },
  priorities: {
    hint: "Move at least one goal to Must or Want.",
    title: "Musts and Wants",
    description:
      "Separate essential commitments from goals that are desirable but optional.",
    width: "max-w-7xl",
    back: "/categorize",
    number: 3,
    next: "/vision",
  },
  vision: {
    hint: "Drag at least one goal onto your Vision Board.",
    title: "Vision Board",
    description:
      "Map your long-term goals and connect them to the subgoals that support them.",
    width: "max-w-[1600px]",
    back: "/priorities",
    number: 4,
    next: "/year",
  },
};

type Props = {
  step: keyof typeof steps;
  goals: readonly SetupGoal[];
  children: ReactNode;
};

export async function PlannerStep({ step, goals, children }: Props) {
  const { title, description, width, back, number, next } = steps[step];
  const current = await getOnboardingStep();
  const unlocked = current !== step;
  const blocked =
    !canAccessStep(current, "year") &&
    !goals.some(onboardingRequirement(step).matches);
  const hint =
    goals.length || !back
      ? steps[step].hint
      : "Go back to finish the previous step first.";
  const buttonStyle =
    "rounded-lg border border-zinc-700 px-5 py-3 transition hover:bg-white hover:text-black disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-transparent disabled:hover:text-white";
  const label = (
    <>
      Continue
      {step === "vision" && (
        <span className="hidden sm:inline"> to yearly planning</span>
      )}
    </>
  );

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
        {blocked ? (
          <>
            <p
              id="step-hint"
              role="status"
              className="max-w-sm text-sm font-normal text-zinc-400"
            >
              {hint}
            </p>
            <button
              type="button"
              disabled
              aria-describedby="step-hint"
              className={buttonStyle}
            >
              {label}
            </button>
          </>
        ) : unlocked ? (
          <Link href={next} className={buttonStyle}>
            {label}
          </Link>
        ) : (
          <form action={advanceOnboarding.bind(null, step)}>
            <ContinueButton className={buttonStyle}>{label}</ContinueButton>
          </form>
        )}
      </footer>
    </section>
  );
}
