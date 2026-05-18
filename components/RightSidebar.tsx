import { getStreakMultiplier } from "@/lib/pp";
import { PROFILE_COLORS } from "@/lib/types";

interface ActiveChallenge {
  title: string;
  progress: number;
  target: number;
  rewardPP: number;
}
interface TopUser {
  name: string;
  profileType: string;
  monthlyPP: number;
}
interface Props {
  ppBalance: number;
  streakDays: number;
  activeChallenges: ActiveChallenge[];
  topUsers: TopUser[];
  userRank: number;
  userMonthlyPP: number;
}

export default function RightSidebar({
  ppBalance,
  streakDays,
  activeChallenges,
  topUsers,
  userRank,
  userMonthlyPP,
}: Props) {
  const multiplier = getStreakMultiplier(streakDays);
  const inrEquiv = (ppBalance * 0.1).toFixed(0);

  return (
    <aside className="hidden lg:flex flex-col w-64 shrink-0 gap-4 sticky top-6 self-start">
      {/* PP Balance */}
      <div className="bg-white rounded-2xl shadow p-4">
        <div className="text-xs text-gray-500 mb-1 font-medium">PP Balance</div>
        <div className="text-2xl font-bold" style={{ color: "#27500A" }}>
          {ppBalance} PP
        </div>
        <div className="text-sm text-gray-400">≈ ₹{inrEquiv}</div>
      </div>

      {/* Streak */}
      <div className="bg-white rounded-2xl shadow p-4 flex items-center justify-between">
        <div>
          <div className="text-xs text-gray-500 mb-1 font-medium">Daily Streak</div>
          <div className="flex items-center gap-2">
            <span className="text-2xl">🔥</span>
            <span className="font-bold text-lg">{streakDays} days</span>
          </div>
        </div>
        <div className="bg-orange-100 text-orange-700 text-xs font-bold px-2.5 py-1 rounded-full">
          {multiplier}x
        </div>
      </div>

      {/* Active Challenges */}
      {activeChallenges.length > 0 && (
        <div className="bg-white rounded-2xl shadow p-4">
          <div className="text-xs font-semibold text-gray-500 mb-3 uppercase tracking-wide">
            Active Challenges
          </div>
          <div className="space-y-3">
            {activeChallenges.map((c, i) => {
              const pct = Math.min(100, Math.round((c.progress / c.target) * 100));
              return (
                <div key={i}>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="font-medium text-gray-700 truncate pr-2">{c.title}</span>
                    <span className="text-gray-400 shrink-0">+{c.rewardPP}PP</span>
                  </div>
                  <div className="w-full bg-gray-100 rounded-full h-1.5">
                    <div
                      className="h-1.5 rounded-full transition-all"
                      style={{ width: `${pct}%`, background: "#0F6E56" }}
                    />
                  </div>
                  <div className="text-xs text-gray-400 mt-0.5">
                    {c.progress}/{c.target}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Leaderboard Preview */}
      <div className="bg-white rounded-2xl shadow p-4">
        <div className="text-xs font-semibold text-gray-500 mb-3 uppercase tracking-wide">
          This Month
        </div>
        <div className="space-y-2 mb-3">
          {topUsers.map((u, i) => {
            const colors =
              PROFILE_COLORS[u.profileType as keyof typeof PROFILE_COLORS] ||
              PROFILE_COLORS.CREATOR;
            return (
              <div key={i} className="flex items-center gap-2">
                <span className="text-sm font-bold text-gray-400 w-5">
                  {i === 0 ? "🥇" : i === 1 ? "🥈" : "🥉"}
                </span>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium truncate">{u.name}</div>
                  <span
                    className="text-xs px-1.5 py-0.5 rounded-full"
                    style={{ color: colors.text, background: colors.bg }}
                  >
                    {colors.label}
                  </span>
                </div>
                <div className="text-xs font-bold" style={{ color: "#27500A" }}>
                  {u.monthlyPP}
                </div>
              </div>
            );
          })}
        </div>
        <div className="border-t pt-2 text-xs text-gray-500">
          Your rank:{" "}
          <span className="font-bold text-gray-700">#{userRank}</span> ·{" "}
          {userMonthlyPP} PP this month
        </div>
      </div>
    </aside>
  );
}
