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

  const user = await db.user.findUniqueOrThrow({ where: { id: userId } });
  if (user.isMonetized)
    return NextResponse.json({ error: "Already monetized" }, { status: 409 });

  const onboardingTasks = await db.onboardingTask.findMany({ where: { userId } });
  const profileComplete = onboardingTasks.length >= 5;
  const identityVerified =
    onboardingTasks.some((t) => t.taskKey === "verify_mobile") &&
    onboardingTasks.some((t) => t.taskKey === "add_photo");
  const hasContent = onboardingTasks.some((t) =>
    ["upload_first_post", "post_first_job"].includes(t.taskKey)
  );
  const has1000Views = user.ppTotal >= 300;

  if (!profileComplete || !identityVerified || !hasContent || !has1000Views) {
    return NextResponse.json(
      { error: "Not all eligibility conditions met" },
      { status: 400 }
    );
  }

  await db.user.update({
    where: { id: userId },
    data: { isMonetized: true },
  });
  await awardPP(userId, 500, "monetization_activated");

  return NextResponse.json({ ok: true });
}

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const userId = (session.user as any).id;

  const user = await db.user.findUniqueOrThrow({ where: { id: userId } });
  const onboardingTasks = await db.onboardingTask.findMany({ where: { userId } });

  return NextResponse.json({
    profileComplete: onboardingTasks.length >= 5,
    identityVerified:
      onboardingTasks.some((t) => t.taskKey === "verify_mobile") &&
      onboardingTasks.some((t) => t.taskKey === "add_photo"),
    hasContent: onboardingTasks.some((t) =>
      ["upload_first_post", "post_first_job"].includes(t.taskKey)
    ),
    has1000Views: user.ppTotal >= 300,
    isMonetized: user.isMonetized,
  });
}
