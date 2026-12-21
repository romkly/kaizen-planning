import { PlannerStep } from "@/components/planning/PlannerStep";
import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";

import { authOptions } from "@/auth";
import { PriorityBoard } from "@/components/goals/PriorityBoard";
import { getPriorityGoals } from "@/server/actions/get-priority-goals";

export default async function PrioritiesPage() {
  const session = await getServerSession(authOptions);

  if (!session?.user?.id) {
    redirect("/login");
  }

  const goals = await getPriorityGoals();

  return (
    <PlannerStep step="priorities">
      <PriorityBoard initialGoals={goals} />
    </PlannerStep>
  );
}
