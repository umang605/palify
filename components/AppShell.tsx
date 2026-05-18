import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import Sidebar from "@/components/Sidebar";
import RightSidebar from "@/components/RightSidebar";

export default async function AppShell({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getServerSession(authOptions);
  if (!session?.user) redirect("/login");
  const userId = (session.user as any).id;

  const user = await db.user.findUniqueOrThrow({
    where: { id: userId },
    include: {
      challenges: {
        where: { completed: false },
        include: { challenge: true },
        take: 3,
        orderBy: { progress: "desc" },
      },
    },
  });

  if (!user.onboardingDone) redirect("/onboarding");

  const topUsers = await db.user.findMany({
    orderBy: { monthlyPP: "desc" },
    take: 3,
    select: { id: true, name: true, profileType: true, monthlyPP: true },
  });

  const userRank =
    (await db.user.count({ where: { monthlyPP: { gt: user.monthlyPP } } })) + 1;

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto flex gap-6 px-4 py-6">
        <Sidebar profileType={user.profileType ?? "CREATOR"} />
        <main className="flex-1 min-w-0">{children}</main>
        <RightSidebar
          ppBalance={user.ppBalance}
          streakDays={user.streakDays}
          activeChallenges={user.challenges.map((uc) => ({
            title: uc.challenge.title,
            progress: uc.progress,
            target: uc.challenge.targetValue,
            rewardPP: uc.challenge.rewardPP,
          }))}
          topUsers={topUsers.map((u) => ({
            name: u.name,
            profileType: u.profileType ?? "CREATOR",
            monthlyPP: u.monthlyPP,
          }))}
          userRank={userRank}
          userMonthlyPP={user.monthlyPP}
        />
      </div>
    </div>
  );
}
