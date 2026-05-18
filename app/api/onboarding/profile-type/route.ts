import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const userId = (session.user as any).id;
  const { profileType } = await req.json();
  if (!["CREATOR", "CAREER", "BUSINESS"].includes(profileType)) {
    return NextResponse.json({ error: "Invalid profile type" }, { status: 400 });
  }
  await db.user.update({ where: { id: userId }, data: { profileType } });
  return NextResponse.json({ ok: true });
}
