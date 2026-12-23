import { MonthlyKanban } from "@/components/month/MonthlyKanban";
import { getMonthlyGoals } from "@/server/actions/get-monthly-goals";

export default async function MonthPage() {
  const goals = await getMonthlyGoals();

  const currentDate = new Date();

  return (
    <MonthlyKanban
      initialGoals={goals}
      initialYear={currentDate.getFullYear()}
      initialMonth={currentDate.getMonth()}
    />
  );
}
