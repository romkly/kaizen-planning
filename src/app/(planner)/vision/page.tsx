import { PlannerStep } from "@/components/planning/PlannerStep";

import { VisionBoard } from "@/components/goals/VisionBoard";
import { getVisionGoals } from "@/server/actions/get-vision-goals";

export default async function VisionPage() {
  const goals = await getVisionGoals();

  return (
    <PlannerStep step="vision" goals={goals}>
      <VisionBoard initialGoals={goals} />
    </PlannerStep>
  );
}
