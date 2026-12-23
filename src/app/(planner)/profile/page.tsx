import { UserRound } from "lucide-react";
import { ProfileForm } from "@/components/profile/ProfileForm";
import { getPlannerUser } from "@/server/actions/get-onboarding-step";

export const metadata = { title: "Profile · Kaizen" };

export default async function ProfilePage() {
  const { name, email, createdAt } = await getPlannerUser();
  const initials = name
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => Array.from(word)[0])
    .join("")
    .toUpperCase();
  const joined = createdAt?.toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });

  return (
    <section
      aria-labelledby="profile-title"
      className="mx-auto w-full max-w-2xl pt-2 lg:pt-10"
    >
      <h1 id="profile-title" className="mb-6 text-3xl font-bold tracking-tight">
        Profile
      </h1>
      <div className="overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-900/40">
        <header className="relative isolate flex items-center gap-4 overflow-hidden border-b border-zinc-800 bg-zinc-900 p-5 sm:p-7">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 -z-10 bg-[repeating-radial-gradient(circle_at_90%_140%,transparent_0_12px,#ffffff12_13px,transparent_14px)] [mask-image:linear-gradient(to_left,black,transparent_55%)]"
          />
          <span
            aria-hidden="true"
            className="flex size-14 shrink-0 items-center justify-center rounded-full bg-zinc-100 text-lg font-semibold tracking-tight text-zinc-950 sm:size-16 sm:text-xl"
          >
            {initials || <UserRound className="size-6" />}
          </span>
          <div className="min-w-0">
            <h2 className="text-xl font-semibold tracking-tight">
              {name || "Kaizen member"}
            </h2>
            {joined && (
              <p className="mt-1 text-sm text-zinc-400">
                Member since {joined}
              </p>
            )}
          </div>
        </header>
        <ProfileForm name={name} email={email} />
      </div>
    </section>
  );
}
