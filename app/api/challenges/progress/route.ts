import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";
import { awardPP } from "@/lib/pp";

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const userId = (session.user as any).id;
  const { challengeId, progress } = await req.json();

  const challenge = await db.challenge.findUniqueOrThrow({
    where: { id: challengeId },
  });

  // find existing (monthKey null = non-monthly)
  const existing = await db.userChallenge.findFirst({
    where: { userId, challengeId },
  });

  const willComplete = progress >= challenge.targetValue;

  if (existing) {
    if (existing.completed)
      return NextResponse.json({ ok: true, alreadyDone: true });
    await db.userChallenge.update({
      where: { id: existing.id },
      data: {
        progress,
        completed: willComplete,
        completedAt: willComplete ? new Date() : null,
      },
    });
  } else {
    await db.userChallenge.create({
      data: {
        userId,
        challengeId,
        progress,
        completed: willComplete,
        completedAt: willComplete ? new Date() : null,
        monthKey: null,
      },
    });
  }

  if (willComplete) {
    await awardPP(userId, challenge.rewardPP, "challenge_complete");
  }

  return NextResponse.json({ ok: true, completed: willComplete });
}
