import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const userId = (session.user as any).id;

  const { ppAmount, upiId } = await req.json();
  if (!ppAmount || ppAmount < 1000)
    return NextResponse.json(
      { error: "Minimum 1,000 PP required" },
      { status: 400 }
    );
  if (!upiId?.trim())
    return NextResponse.json({ error: "UPI ID required" }, { status: 400 });

  const user = await db.user.findUniqueOrThrow({ where: { id: userId } });
  if (user.ppBalance < ppAmount)
    return NextResponse.json(
      { error: "Insufficient PP balance" },
      { status: 400 }
    );

  const inrAmount = ppAmount * 0.1;

  await db.$transaction([
    db.cashoutRequest.create({
      data: { userId, ppAmount, inrAmount, upiId: upiId.trim() },
    }),
    db.user.update({
      where: { id: userId },
      data: { ppBalance: { decrement: ppAmount } },
    }),
    db.pPTransaction.create({
      data: { userId, delta: -ppAmount, reason: "redeem" },
    }),
  ]);

  return NextResponse.json({ ok: true });
}
