import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const type = searchParams.get("type") ?? "monthly";
  const profileType = searchParams.get("profileType");

  const where = profileType ? { profileType: profileType as any } : {};

  const users = await db.user.findMany({
    where,
    orderBy: type === "monthly" ? { monthlyPP: "desc" } : { ppTotal: "desc" },
    take: 100,
    select: {
      id: true,
      name: true,
      profileType: true,
      monthlyPP: true,
      ppTotal: true,
      streakDays: true,
    },
  });

  return NextResponse.json(
    users.map((u, i) => ({ ...u, rank: i + 1 }))
  );
}
