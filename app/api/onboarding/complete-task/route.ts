import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";
import { awardPP } from "@/lib/pp";

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const userId = (session.user as any).id;
  const { taskKey, rewardPP } = await req.json();

  const existing = await db.onboardingTask.findUnique({
    where: { userId_taskKey: { userId, taskKey } },
  });
  if (existing) return NextResponse.json({ error: "Already done" }, { status: 409 });

  await db.onboardingTask.create({ data: { userId, taskKey } });
  await awardPP(userId, rewardPP, `onboarding_${taskKey}`);

  return NextResponse.json({ ok: true });
}
