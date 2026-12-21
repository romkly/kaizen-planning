import { GoalCard } from "@/components/goals/GoalCard";

type Goal = {
  _id: string;
  title: string;
};

type GoalGridProps = {
  goals: Goal[];
};

export function GoalGrid({ goals }: GoalGridProps) {
  if (goals.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-zinc-800 px-5 py-12 text-center text-zinc-500">
        No goals yet. Start dumping ideas.
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-3 min-[380px]:grid-cols-2 md:grid-cols-3 xl:grid-cols-4">
      {goals.map((goal) => (
        <GoalCard key={goal._id} goal={goal} />
      ))}
    </div>
  );
}
