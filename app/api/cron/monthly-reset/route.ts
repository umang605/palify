import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

// Call this via a cron job on the 1st of each month (e.g., Vercel Cron or external scheduler)
// Protect with a secret header

const PAYOUTS: { range: [number, number]; amount: number }[] = [
  { range: [1, 1], amount: 500 },
  { range: [2, 5], amount: 200 },
  { range: [6, 20], amount: 100 },
  { range: [21, 100], amount: 50 },
  { range: [101, 500], amount: 20 },
];

function getPayoutAmount(rank: number): number {
  for (const p of PAYOUTS) {
    if (rank >= p.range[0] && rank <= p.range[1]) return p.amount;
  }
  return 0;
}

function getPPPayout(inrAmount: number): number {
  // Convert INR payout to PP equivalent for crediting
  return inrAmount * 10; // ₹1 = 10 PP
}

export async function POST(req: NextRequest) {
  // Simple secret check
  const secret = req.headers.get("x-cron-secret");
  if (secret !== process.env.CRON_SECRET && process.env.NODE_ENV === "production") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const now = new Date();
  const prevMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const monthKey = `${prevMonth.getFullYear()}-${String(prevMonth.getMonth() + 1).padStart(2, "0")}`;

  console.log(`Running monthly reset for month: ${monthKey}`);

  // Get all users sorted by monthlyPP descending
  const users = await db.user.findMany({
    where: { monthlyPP: { gt: 0 } },
    orderBy: { monthlyPP: "desc" },
    select: { id: true, monthlyPP: true },
  });

  // Save leaderboard snapshot + credit payouts
  const snapshots = users.map((u, i) => {
    const rank = i + 1;
    const paidOutINR = getPayoutAmount(rank);
    return { userId: u.id, rank, ppEarned: u.monthlyPP, paidOutINR };
  });

  // Batch upsert snapshots
  for (const s of snapshots) {
    await db.leaderboardSnapshot.upsert({
      where: { monthKey_userId: { monthKey, userId: s.userId } },
      update: { rank: s.rank, ppEarned: s.ppEarned, paidOut: s.paidOutINR },
      create: {
        monthKey,
        userId: s.userId,
        rank: s.rank,
        ppEarned: s.ppEarned,
        paidOut: s.paidOutINR,
      },
    });

    // Credit PP equivalent for winners
    if (s.paidOutINR > 0) {
      const ppReward = getPPPayout(s.paidOutINR);
      await db.$transaction([
        db.user.update({
          where: { id: s.userId },
          data: {
            ppBalance: { increment: ppReward },
            ppTotal: { increment: ppReward },
          },
        }),
        db.pPTransaction.create({
          data: {
            userId: s.userId,
            delta: ppReward,
            reason: "rank_payout",
          },
        }),
      ]);
      console.log(`Credited ${ppReward} PP to user ${s.userId} (rank ${s.rank}, ₹${s.paidOutINR})`);
    }
  }

  // Reset all monthlyPP to 0
  await db.user.updateMany({ data: { monthlyPP: 0 } });

  console.log(`Monthly reset complete. Processed ${users.length} users.`);

  return NextResponse.json({
    ok: true,
    monthKey,
    usersProcessed: users.length,
    winnersRewarded: snapshots.filter((s) => s.paidOutINR > 0).length,
  });
}
