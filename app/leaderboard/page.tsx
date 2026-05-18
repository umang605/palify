import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";
import { redirect } from "next/navigation";
import LeaderboardClient from "./LeaderboardClient";

export default async function LeaderboardPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user) redirect("/login");
  const userId = (session.user as any).id;

  const currentUser = await db.user.findUniqueOrThrow({ where: { id: userId } });

  const monthlyUsers = await db.user.findMany({
    orderBy: { monthlyPP: "desc" },
    take: 100,
    select: {
      id: true,
      name: true,
      profileType: true,
      monthlyPP: true,
      streakDays: true,
    },
  });

  const allTimeUsers = await db.user.findMany({
    orderBy: { ppTotal: "desc" },
    take: 100,
    select: {
      id: true,
      name: true,
      profileType: true,
      ppTotal: true,
      streakDays: true,
    },
  });

  const userMonthlyIdx = monthlyUsers.findIndex((u) => u.id === userId);
  const userMonthlyRank =
    userMonthlyIdx >= 0
      ? userMonthlyIdx + 1
      : (await db.user.count({
          where: { monthlyPP: { gt: currentUser.monthlyPP } },
        })) + 1;

  const rankAbove = monthlyUsers[userMonthlyRank - 2];
  const ppToNextRank = rankAbove
    ? Math.max(0, rankAbove.monthlyPP - currentUser.monthlyPP)
    : 0;

  return (
    <LeaderboardClient
      monthlyUsers={monthlyUsers.map((u, i) => ({
        rank: i + 1,
        id: u.id,
        name: u.name,
        profileType: u.profileType ?? "CREATOR",
        monthlyPP: u.monthlyPP,
        streakDays: u.streakDays,
      }))}
      allTimeUsers={allTimeUsers.map((u, i) => ({
        rank: i + 1,
        id: u.id,
        name: u.name,
        profileType: u.profileType ?? "CREATOR",
        ppTotal: u.ppTotal,
        streakDays: u.streakDays,
      }))}
      currentUserId={userId}
      userMonthlyRank={userMonthlyRank}
      ppToNextRank={ppToNextRank}
    />
  );
}
