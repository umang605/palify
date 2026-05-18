import { db } from "@/lib/db";

const FLAT_REASONS = new Set([
  "challenge_complete",
  "level_up",
  "signup_bonus",
]);

export function getStreakMultiplier(streakDays: number): number {
  if (streakDays >= 100) return 2.0;
  if (streakDays >= 30) return 1.5;
  if (streakDays >= 7) return 1.2;
  return 1.0;
}

export async function awardPP(
  userId: string,
  delta: number,
  reason: string
): Promise<void> {
  const user = await db.user.findUniqueOrThrow({ where: { id: userId } });
  const multiplier = FLAT_REASONS.has(reason)
    ? 1
    : getStreakMultiplier(user.streakDays);
  const actual = Math.round(delta * multiplier);

  await db.$transaction([
    db.user.update({
      where: { id: userId },
      data: {
        ppBalance: { increment: actual },
        ppTotal: { increment: actual },
        monthlyPP: { increment: actual },
      },
    }),
    db.pPTransaction.create({
      data: { userId, delta: actual, reason },
    }),
  ]);
}

export async function checkStreak(userId: string): Promise<void> {
  const user = await db.user.findUniqueOrThrow({ where: { id: userId } });
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

  let newStreakDays = user.streakDays;

  if (user.streakLastAt) {
    const last = new Date(user.streakLastAt);
    const lastDay = new Date(last.getFullYear(), last.getMonth(), last.getDate());
    const diffMs = today.getTime() - lastDay.getTime();
    const diffDays = Math.round(diffMs / 86400000);

    if (diffDays === 0) return; // already checked today
    if (diffDays === 1) newStreakDays += 1;
    else newStreakDays = 1;
  } else {
    newStreakDays = 1;
  }

  const ppPerDay =
    newStreakDays >= 100 ? 10 :
    newStreakDays >= 30 ? 8 :
    newStreakDays >= 7 ? 6 : 5;

  const multiplier = getStreakMultiplier(newStreakDays);
  const earnedPP = Math.round(ppPerDay * multiplier);

  await db.$transaction([
    db.user.update({
      where: { id: userId },
      data: {
        streakDays: newStreakDays,
        streakLastAt: now,
        ppBalance: { increment: earnedPP },
        ppTotal: { increment: earnedPP },
        monthlyPP: { increment: earnedPP },
      },
    }),
    db.pPTransaction.create({
      data: { userId, delta: earnedPP, reason: "streak" },
    }),
  ]);
}
