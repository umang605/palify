import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const userId = (session.user as any).id;

  const { itemId, ppPrice, title } = await req.json();
  if (!itemId || !ppPrice)
    return NextResponse.json({ error: "Missing fields" }, { status: 400 });

  const user = await db.user.findUniqueOrThrow({ where: { id: userId } });
  if (user.ppBalance < ppPrice)
    return NextResponse.json(
      { error: "Insufficient PP balance" },
      { status: 400 }
    );

  await db.$transaction([
    db.user.update({
      where: { id: userId },
      data: { ppBalance: { decrement: ppPrice } },
    }),
    db.pPTransaction.create({
      data: {
        userId,
        delta: -ppPrice,
        reason: `store_purchase:${itemId}`,
      },
    }),
  ]);

  return NextResponse.json({ ok: true });
}
