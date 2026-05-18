"use client";
import { useState } from "react";
import { PROFILE_COLORS } from "@/lib/types";

const PAYOUTS: { range: [number, number]; amount: number }[] = [
  { range: [1, 1], amount: 500 },
  { range: [2, 5], amount: 200 },
  { range: [6, 20], amount: 100 },
  { range: [21, 100], amount: 50 },
  { range: [101, 500], amount: 20 },
];

function getPayout(rank: number): number | null {
  for (const p of PAYOUTS) {
    if (rank >= p.range[0] && rank <= p.range[1]) return p.amount;
  }
  return null;
}

interface MonthlyUser {
  rank: number;
  id: string;
  name: string;
  profileType: string;
  monthlyPP: number;
  streakDays: number;
}
interface AllTimeUser {
  rank: number;
  id: string;
  name: string;
  profileType: string;
  ppTotal: number;
  streakDays: number;
}

export default function LeaderboardClient({
  monthlyUsers,
  allTimeUsers,
  currentUserId,
  userMonthlyRank,
  ppToNextRank,
}: {
  monthlyUsers: MonthlyUser[];
  allTimeUsers: AllTimeUser[];
  currentUserId: string;
  userMonthlyRank: number;
  ppToNextRank: number;
}) {
  const [tab, setTab] = useState<"monthly" | "alltime">("monthly");
  const isMonthly = tab === "monthly";

  return (
    <div>
      <div className="flex items-center justify-between mb-5">
        <h1 className="text-2xl font-bold">Leaderboard</h1>
        <div className="flex items-center gap-1 bg-gray-100 rounded-xl p-1">
          {(["monthly", "alltime"] as const).map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                tab === t ? "bg-white shadow text-gray-900" : "text-gray-500"
              }`}
            >
              {t === "monthly" ? "This Month" : "All Time"}
            </button>
          ))}
        </div>
      </div>

      {/* Payout structure */}
      {isMonthly && (
        <div className="bg-white rounded-2xl shadow p-4 mb-5">
          <div className="text-sm font-semibold mb-3 text-gray-700">
            Monthly Cash Payouts
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
            {PAYOUTS.map((p) => (
              <div
                key={p.amount}
                className="text-center p-2.5 rounded-xl"
                style={{ background: "#EAF3DE" }}
              >
                <div className="text-xs text-gray-500 mb-0.5">
                  #{p.range[0]}
                  {p.range[1] !== p.range[0] ? `–${p.range[1]}` : ""}
                </div>
                <div
                  className="font-bold text-base"
                  style={{ color: "#27500A" }}
                >
                  ₹{p.amount}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Table */}
      <div className="bg-white rounded-2xl shadow overflow-hidden mb-4">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b">
            <tr>
              <th className="text-left px-4 py-3 text-xs text-gray-500 font-semibold">
                Rank
              </th>
              <th className="text-left px-4 py-3 text-xs text-gray-500 font-semibold">
                User
              </th>
              <th className="text-right px-4 py-3 text-xs text-gray-500 font-semibold">
                {isMonthly ? "PP (Month)" : "PP (Total)"}
              </th>
              <th className="text-right px-4 py-3 text-xs text-gray-500 font-semibold">
                Streak
              </th>
              {isMonthly && (
                <th className="text-right px-4 py-3 text-xs text-gray-500 font-semibold">
                  Payout
                </th>
              )}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {(isMonthly ? monthlyUsers : allTimeUsers).map((u) => {
              const isMe = u.id === currentUserId;
              const colors =
                PROFILE_COLORS[
                  u.profileType as keyof typeof PROFILE_COLORS
                ] || PROFILE_COLORS.CREATOR;
              const pp = isMonthly
                ? (u as MonthlyUser).monthlyPP
                : (u as AllTimeUser).ppTotal;
              const payout = isMonthly ? getPayout(u.rank) : null;

              return (
                <tr
                  key={u.id}
                  className={`transition-colors ${
                    isMe
                      ? "bg-green-50"
                      : "hover:bg-gray-50"
                  }`}
                >
                  <td className="px-4 py-3">
                    <span className="font-bold">
                      {u.rank === 1
                        ? "🥇"
                        : u.rank === 2
                        ? "🥈"
                        : u.rank === 3
                        ? "🥉"
                        : `#${u.rank}`}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-full bg-gray-200 flex items-center justify-center text-xs font-bold text-gray-600 shrink-0">
                        {u.name[0]}
                      </div>
                      <div>
                        <div className="font-medium">
                          {u.name}{" "}
                          {isMe && (
                            <span className="text-xs text-gray-400 font-normal">
                              (you)
                            </span>
                          )}
                        </div>
                        <span
                          className="text-xs px-1.5 py-0.5 rounded-full"
                          style={{ color: colors.text, background: colors.bg }}
                        >
                          {colors.label}
                        </span>
                      </div>
                    </div>
                  </td>
                  <td
                    className="px-4 py-3 text-right font-bold"
                    style={{ color: "#27500A" }}
                  >
                    {pp}
                  </td>
                  <td className="px-4 py-3 text-right text-gray-500 text-xs">
                    🔥 {u.streakDays}
                  </td>
                  {isMonthly && (
                    <td className="px-4 py-3 text-right">
                      {payout ? (
                        <span className="font-bold text-green-700">
                          ₹{payout}
                        </span>
                      ) : (
                        <span className="text-gray-300 text-xs">—</span>
                      )}
                    </td>
                  )}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Your rank summary */}
      {isMonthly && (
        <div className="bg-white rounded-2xl shadow p-4 text-sm text-center text-gray-600">
          Your rank this month:{" "}
          <strong className="text-gray-900">#{userMonthlyRank}</strong>
          {ppToNextRank > 0 && userMonthlyRank > 1 && (
            <>
              {" "}
              ·{" "}
              <strong className="text-gray-900">{ppToNextRank} PP</strong> away
              from rank #{userMonthlyRank - 1}
            </>
          )}
          {getPayout(userMonthlyRank) && (
            <span className="ml-2 text-green-700 font-semibold">
              🏆 Eligible for ₹{getPayout(userMonthlyRank)} payout!
            </span>
          )}
        </div>
      )}
    </div>
  );
}
