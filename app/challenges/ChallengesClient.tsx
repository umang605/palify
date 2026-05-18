"use client";
import { useState } from "react";
import { CheckCircle2, Trophy } from "lucide-react";
import { PROFILE_COLORS } from "@/lib/types";

interface Challenge {
  id: string;
  title: string;
  description: string;
  targetValue: number;
  metric: string;
  rewardPP: number;
  level: number;
  isMonthly: boolean;
  progress: number;
  completed: boolean;
  completedAt: string | null;
}

export default function ChallengesClient({
  challenges,
  profileType,
}: {
  challenges: Challenge[];
  profileType: string;
}) {
  const [tab, setTab] = useState<"active" | "completed" | "monthly">("active");
  const [confetti, setConfetti] = useState<string | null>(null);
  const [items, setItems] = useState(challenges);
  const [loading, setLoading] = useState<string | null>(null);

  const colors =
    PROFILE_COLORS[profileType as keyof typeof PROFILE_COLORS] ||
    PROFILE_COLORS.CREATOR;

  const active = items.filter((c) => !c.completed && !c.isMonthly);
  const completed = items.filter((c) => c.completed);
  const monthly = items.filter((c) => c.isMonthly);
  const displayed =
    tab === "active" ? active : tab === "completed" ? completed : monthly;

  async function simulateProgress(challengeId: string) {
    if (loading) return;
    setLoading(challengeId);
    const ch = items.find((c) => c.id === challengeId)!;
    const increment = Math.max(1, Math.ceil(ch.targetValue / 3));
    const newProgress = Math.min(ch.targetValue, ch.progress + increment);
    const willComplete = newProgress >= ch.targetValue;

    const res = await fetch("/api/challenges/progress", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ challengeId, progress: newProgress }),
    });
    setLoading(null);

    if (res.ok) {
      setItems((prev) =>
        prev.map((c) =>
          c.id === challengeId
            ? {
                ...c,
                progress: newProgress,
                completed: willComplete,
                completedAt: willComplete ? new Date().toISOString() : null,
              }
            : c
        )
      );
      if (willComplete) {
        setConfetti(challengeId);
        setTimeout(() => setConfetti(null), 3000);
      }
    }
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-5">
        <h1 className="text-2xl font-bold">Challenges</h1>
        <div className="flex items-center gap-1 bg-gray-100 rounded-xl p-1">
          {(["active", "completed", "monthly"] as const).map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium capitalize transition-colors ${
                tab === t ? "bg-white shadow text-gray-900" : "text-gray-500"
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      {/* Count badges */}
      <div className="flex gap-2 mb-4 text-xs">
        <span className="bg-yellow-100 text-yellow-800 px-2 py-1 rounded-full font-medium">
          {active.length} active
        </span>
        <span className="bg-green-100 text-green-800 px-2 py-1 rounded-full font-medium">
          {completed.length} done
        </span>
        <span className="bg-purple-100 text-purple-800 px-2 py-1 rounded-full font-medium">
          {monthly.length} monthly
        </span>
      </div>

      {displayed.length === 0 ? (
        <div className="bg-white rounded-2xl shadow p-10 text-center text-gray-400">
          <Trophy size={36} className="mx-auto mb-3 opacity-30" />
          <p className="font-medium">No {tab} challenges yet</p>
          <p className="text-sm mt-1">Level up to unlock more!</p>
        </div>
      ) : (
        <div className="space-y-3">
          {displayed.map((c) => {
            const pct = Math.min(
              100,
              Math.round((c.progress / c.targetValue) * 100)
            );
            const isConfetti = confetti === c.id;

            return (
              <div
                key={c.id}
                className={`bg-white rounded-2xl shadow p-4 relative overflow-hidden transition-all ${
                  isConfetti ? "ring-2 ring-green-400" : ""
                }`}
              >
                {/* Confetti overlay */}
                {isConfetti && (
                  <div className="absolute inset-0 pointer-events-none overflow-hidden">
                    {Array.from({ length: 18 }).map((_, i) => (
                      <div
                        key={i}
                        className="absolute w-2 h-2 rounded-sm animate-bounce opacity-80"
                        style={{
                          left: `${(i / 18) * 100}%`,
                          top: `${20 + Math.random() * 60}%`,
                          background: [
                            "#0F6E56",
                            "#3C3489",
                            "#633806",
                            "#27500A",
                            "#f59e0b",
                            "#ef4444",
                          ][i % 6],
                          animationDelay: `${(i * 0.05).toFixed(2)}s`,
                          animationDuration: `${0.4 + (i % 3) * 0.15}s`,
                        }}
                      />
                    ))}
                    <div className="absolute inset-0 flex items-center justify-center">
                      <span className="text-2xl font-bold text-green-700 bg-white/90 px-3 py-1 rounded-xl shadow">
                        +{c.rewardPP} PP 🎉
                      </span>
                    </div>
                  </div>
                )}

                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1 flex-wrap">
                      {c.completed ? (
                        <CheckCircle2 size={16} className="text-green-600 shrink-0" />
                      ) : (
                        <Trophy size={16} className="text-gray-300 shrink-0" />
                      )}
                      <span className="font-medium text-sm">{c.title}</span>
                      {c.isMonthly && (
                        <span className="text-xs bg-purple-100 text-purple-700 px-1.5 py-0.5 rounded-full">
                          Monthly
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-gray-500 mb-2 pl-6">
                      {c.description}
                    </p>
                    {!c.completed && (
                      <div className="pl-6">
                        <div className="w-full bg-gray-100 rounded-full h-1.5 mb-1">
                          <div
                            className="h-1.5 rounded-full transition-all duration-500"
                            style={{
                              width: `${pct}%`,
                              background: colors.text,
                            }}
                          />
                        </div>
                        <div className="text-xs text-gray-400">
                          {c.progress}/{c.targetValue} {c.metric} · {pct}%
                        </div>
                      </div>
                    )}
                    {c.completed && c.completedAt && (
                      <div className="pl-6 text-xs text-green-600 font-medium">
                        ✓ Completed{" "}
                        {new Date(c.completedAt).toLocaleDateString("en-IN", {
                          day: "numeric",
                          month: "short",
                        })}
                      </div>
                    )}
                  </div>

                  <div className="flex flex-col items-end gap-2 shrink-0">
                    <span
                      className="text-xs font-bold px-2 py-1 rounded-lg"
                      style={{ color: "#27500A", background: "#EAF3DE" }}
                    >
                      +{c.rewardPP} PP
                    </span>
                    <span className="text-xs text-gray-400">Lv.{c.level}</span>
                    {!c.completed && (
                      <button
                        onClick={() => simulateProgress(c.id)}
                        disabled={loading !== null}
                        className="text-xs px-2.5 py-1.5 rounded-lg text-white font-medium disabled:opacity-50 transition-opacity"
                        style={{ background: colors.text }}
                      >
                        {loading === c.id ? "..." : "+ Progress"}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
