import { PlannerStep } from "@/components/planning/PlannerStep";
import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";

import { authOptions } from "@/auth";
import { VisionBoard } from "@/components/goals/VisionBoard";
import { getVisionGoals } from "@/server/actions/get-vision-goals";

export default async function VisionPage() {
  const session = await getServerSession(authOptions);

  if (!session?.user?.id) {
    redirect("/login");
  }

  const goals = await getVisionGoals();

  return (
    <PlannerStep step="vision">
      <VisionBoard initialGoals={goals} />
    </PlannerStep>
  );
}
