import { PlannerStep } from "@/components/planning/PlannerStep";
import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";

import { authOptions } from "@/auth";
import { CategorizationBoard } from "@/components/goals/CategorizationBoard";
import { getCategorizationGoals } from "@/server/actions/get-categorization-goals";

export default async function CategorizePage() {
  const session = await getServerSession(authOptions);

  if (!session?.user?.id) {
    redirect("/login");
  }

  const goals = await getCategorizationGoals();

  return (
    <PlannerStep step="categorize">
      <CategorizationBoard initialGoals={goals} />
    </PlannerStep>
  );
}
