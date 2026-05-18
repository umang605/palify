import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";
import { redirect } from "next/navigation";
import ChallengesClient from "./ChallengesClient";

export default async function ChallengesPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user) redirect("/login");
  const userId = (session.user as any).id;

  const user = await db.user.findUniqueOrThrow({ where: { id: userId } });

  const challenges = await db.challenge.findMany({
    where: {
      OR: [{ profileType: user.profileType }, { profileType: null }],
      level: { lte: user.level },
    },
    orderBy: [{ level: "asc" }, { rewardPP: "asc" }],
  });

  const userChallenges = await db.userChallenge.findMany({
    where: { userId },
  });

  const ucMap = new Map(userChallenges.map((uc) => [uc.challengeId, uc]));

  const enriched = challenges.map((c) => {
    const uc = ucMap.get(c.id);
    return {
      id: c.id,
      title: c.title,
      description: c.description,
      targetValue: c.targetValue,
      metric: c.metric,
      rewardPP: c.rewardPP,
      level: c.level,
      isMonthly: c.isMonthly,
      progress: uc?.progress ?? 0,
      completed: uc?.completed ?? false,
      completedAt: uc?.completedAt?.toISOString() ?? null,
    };
  });

  return (
    <ChallengesClient
      challenges={enriched}
      profileType={user.profileType ?? "CREATOR"}
    />
  );
}
