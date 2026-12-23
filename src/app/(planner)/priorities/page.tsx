import { PlannerStep } from "@/components/planning/PlannerStep";

import { PriorityBoard } from "@/components/goals/PriorityBoard";
import { getPriorityGoals } from "@/server/actions/get-priority-goals";

export default async function PrioritiesPage() {
  const goals = await getPriorityGoals();

  return (
    <PlannerStep step="priorities" goals={goals}>
      <PriorityBoard initialGoals={goals} />
    </PlannerStep>
  );
}
