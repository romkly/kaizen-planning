import { PlannerStep } from "@/components/planning/PlannerStep";
import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/auth";
import { BrainstormGoalForm } from "@/components/goals/BrainstormGoalForm";
import { GoalGrid } from "@/components/goals/GoalGrid";
import { getBrainstormGoals } from "@/server/actions/get-goals";

export default async function BrainstormPage() {
  const session = await getServerSession(authOptions);

  if (!session?.user?.id) {
    redirect("/login");
  }

  const goals = await getBrainstormGoals();

  return (
    <PlannerStep step="brainstorm">
      <BrainstormGoalForm />
      <GoalGrid goals={goals} />
    </PlannerStep>
  );
}
