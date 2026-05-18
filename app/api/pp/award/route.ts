import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { awardPP } from "@/lib/pp";

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const userId = (session.user as any).id;

  const { delta, reason } = await req.json();
  if (!delta || !reason)
    return NextResponse.json({ error: "Missing fields" }, { status: 400 });

  await awardPP(userId, delta, reason);
  return NextResponse.json({ ok: true });
}
