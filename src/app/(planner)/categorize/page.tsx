import { PlannerStep } from "@/components/planning/PlannerStep";

import { CategorizationBoard } from "@/components/goals/CategorizationBoard";
import { getCategorizationGoals } from "@/server/actions/get-categorization-goals";

export default async function CategorizePage() {
  const goals = await getCategorizationGoals();

  return (
    <PlannerStep step="categorize" goals={goals}>
      <CategorizationBoard initialGoals={goals} />
    </PlannerStep>
  );
}
