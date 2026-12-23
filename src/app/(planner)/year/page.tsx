import { YearlyKanban } from "@/components/year/YearlyKanban";
import { getYearlyGoals } from "@/server/actions/get-yearly-goals";

export default async function YearPage() {
  const goals = await getYearlyGoals();
  const currentYear = new Date().getFullYear();

  return <YearlyKanban initialGoals={goals} initialYear={currentYear} />;
}
