import type { ReactNode } from "react";

import { AppSidebar } from "@/components/navigation/AppSideBar";
import { canAccessStep } from "@/lib/onboarding";
import { getPlannerUser } from "@/server/actions/get-onboarding-step";

export default async function PlannerLayout({
  children,
}: {
  children: ReactNode;
}) {
  const { step: onboardingStep, name } = await getPlannerUser();

  return (
    <div className="flex min-h-dvh bg-zinc-950 text-zinc-100">
      <AppSidebar onboardingStep={onboardingStep} displayName={name} />
      <main
        data-onboarding={!canAccessStep(onboardingStep, "year")}
        className="group/planner mx-auto flex min-w-0 max-w-[1920px] flex-1 flex-col px-4 pt-20 pb-5 [overflow-wrap:anywhere] sm:px-6 lg:py-6 xl:px-8"
      >
        {children}
      </main>
    </div>
  );
}
