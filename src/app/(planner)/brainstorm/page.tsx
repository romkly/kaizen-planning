import { PlannerStep } from "@/components/planning/PlannerStep";
import { BrainstormGoalForm } from "@/components/goals/BrainstormGoalForm";
import { GoalGrid } from "@/components/goals/GoalGrid";
import { getBrainstormGoals } from "@/server/actions/get-goals";

export default async function BrainstormPage() {
  const goals = await getBrainstormGoals();

  return (
    <PlannerStep step="brainstorm" goals={goals}>
      <BrainstormGoalForm />
      <GoalGrid goals={goals} />
    </PlannerStep>
  );
}
