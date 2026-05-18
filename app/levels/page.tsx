import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";
import { redirect } from "next/navigation";
import { PROFILE_COLORS } from "@/lib/types";
import { CheckCircle2, Lock, Star } from "lucide-react";

export default async function LevelsPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user) redirect("/login");
  const userId = (session.user as any).id;

  const user = await db.user.findUniqueOrThrow({ where: { id: userId } });
  const levelConfigs = await db.levelConfig.findMany({
    orderBy: { level: "asc" },
  });
  const levelProgress = await db.levelProgress.findMany({ where: { userId } });

  const completedTaskKeys = new Set(
    levelProgress.map((lp) => `${lp.level}:${lp.taskKey}`)
  );

  const colors =
    PROFILE_COLORS[(user.profileType ?? "CREATOR") as keyof typeof PROFILE_COLORS];

  // PP progress toward next level
  const nextLevel = levelConfigs.find((lc) => lc.level === user.level + 1);
  const currentLevelConfig = levelConfigs.find((lc) => lc.level === user.level);
  const prevLevelPP = currentLevelConfig?.ppRequired ?? 0;
  const nextLevelPP = nextLevel?.ppRequired ?? prevLevelPP;
  const ppIntoLevel = Math.max(0, user.ppTotal - prevLevelPP);
  const ppNeeded = nextLevelPP - prevLevelPP;
  const progressPct = ppNeeded > 0 ? Math.min(100, Math.round((ppIntoLevel / ppNeeded) * 100)) : 100;

  return (
    <div>
      <h1 className="text-2xl font-bold mb-1">Your Journey</h1>
      <p className="text-gray-500 text-sm mb-5">
        Complete level tasks to earn rewards and unlock new features.
      </p>

      {/* PP progress bar */}
      {nextLevel && (
        <div className="bg-white rounded-2xl shadow p-4 mb-5">
          <div className="flex justify-between text-sm mb-2">
            <span className="font-medium">Level {user.level} → {user.level + 1}</span>
            <span className="text-gray-500">{user.ppTotal} / {nextLevelPP} PP</span>
          </div>
          <div className="w-full bg-gray-100 rounded-full h-2">
            <div
              className="h-2 rounded-full transition-all"
              style={{ width: `${progressPct}%`, background: colors.text }}
            />
          </div>
          <div className="text-xs text-gray-400 mt-1">
            {Math.max(0, nextLevelPP - user.ppTotal)} PP to level {user.level + 1}
          </div>
        </div>
      )}

      {/* Horizontal track */}
      <div className="bg-white rounded-2xl shadow p-5 mb-6 overflow-x-auto">
        <div className="flex items-center gap-1 min-w-max">
          {levelConfigs.map((lc, i) => {
            const isCompleted = user.level > lc.level;
            const isCurrent = user.level === lc.level;
            const isLocked = user.level < lc.level;

            return (
              <div key={lc.level} className="flex items-center">
                <div className="flex flex-col items-center gap-1">
                  <div
                    className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold border-2 transition-all ${
                      isLocked
                        ? "bg-gray-100 text-gray-400 border-gray-200"
                        : "text-white border-transparent"
                    } ${isCurrent ? "ring-2 ring-offset-2" : ""}`}
                    style={
                      !isLocked
                        ? { background: colors.text }
                        : {}
                    }
                  >
                    {isCompleted ? (
                      "✓"
                    ) : isLocked ? (
                      <Lock size={13} />
                    ) : (
                      lc.level
                    )}
                  </div>
                  <div className="text-xs text-gray-500">Lv.{lc.level}</div>
                </div>
                {i < levelConfigs.length - 1 && (
                  <div
                    className="h-0.5 w-6 mx-0.5 mb-4 rounded-full"
                    style={{
                      background: isCompleted ? colors.text : "#e5e7eb",
                    }}
                  />
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Current level detail */}
      {levelConfigs
        .filter((lc) => lc.level === user.level)
        .map((lc) => {
          const tasks = lc.tasks as {
            key: string;
            label: string;
            required: boolean;
          }[];
          const allDone = tasks.every((t) =>
            completedTaskKeys.has(`${lc.level}:${t.key}`)
          );

          return (
            <div
              key={lc.level}
              className="bg-white rounded-2xl shadow p-5 mb-4 border-2"
              style={{ borderColor: colors.text }}
            >
              <div className="flex items-center justify-between mb-4">
                <div>
                  <div className="flex items-center gap-2">
                    <Star size={18} style={{ color: colors.text }} />
                    <h2 className="font-bold text-lg">Level {lc.level} — Current</h2>
                  </div>
                  <p className="text-xs text-gray-500 mt-0.5">
                    {lc.ppRequired === 0
                      ? "Starting level"
                      : `Reached at ${lc.ppRequired} PP`}
                  </p>
                </div>
                <div
                  className="text-sm font-bold px-3 py-1.5 rounded-xl"
                  style={{ color: "#27500A", background: "#EAF3DE" }}
                >
                  +{lc.rewardPP} PP reward
                </div>
              </div>

              <div className="space-y-2.5">
                {tasks.map((task) => {
                  const done = completedTaskKeys.has(`${lc.level}:${task.key}`);
                  return (
                    <div key={task.key} className="flex items-center gap-3">
                      {done ? (
                        <CheckCircle2
                          size={18}
                          className="text-green-600 shrink-0"
                        />
                      ) : (
                        <div className="w-[18px] h-[18px] rounded-full border-2 border-gray-300 shrink-0" />
                      )}
                      <span
                        className={`text-sm flex-1 ${
                          done ? "text-gray-400 line-through" : "text-gray-700"
                        }`}
                      >
                        {task.label}
                      </span>
                      {task.required && !done && (
                        <span className="text-xs text-red-400 font-medium shrink-0">
                          Required
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>

              {allDone && (
                <div
                  className="mt-4 p-3 rounded-xl text-sm font-medium text-center"
                  style={{ color: "#27500A", background: "#EAF3DE" }}
                >
                  🎉 All tasks done — {lc.rewardPP} PP ready to claim!
                </div>
              )}
            </div>
          );
        })}

      {/* Completed levels (collapsed) */}
      {levelConfigs.filter((lc) => lc.level < user.level).length > 0 && (
        <div className="mb-4">
          <h3 className="text-sm font-semibold text-gray-500 mb-2">
            Completed Levels
          </h3>
          <div className="space-y-2">
            {levelConfigs
              .filter((lc) => lc.level < user.level)
              .map((lc) => (
                <div
                  key={lc.level}
                  className="bg-white rounded-xl shadow-sm p-3 flex items-center gap-3"
                >
                  <div
                    className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold text-white"
                    style={{ background: colors.text }}
                  >
                    ✓
                  </div>
                  <div className="flex-1">
                    <span className="text-sm font-medium">Level {lc.level}</span>
                    <span className="text-xs text-gray-400 ml-2">
                      +{lc.rewardPP} PP earned
                    </span>
                  </div>
                  <CheckCircle2 size={16} className="text-green-500" />
                </div>
              ))}
          </div>
        </div>
      )}

      {/* Locked levels */}
      {levelConfigs.filter((lc) => lc.level > user.level).length > 0 && (
        <div>
          <h3 className="text-sm font-semibold text-gray-500 mb-2">
            Locked Levels
          </h3>
          <div className="space-y-2">
            {levelConfigs
              .filter((lc) => lc.level > user.level)
              .map((lc) => (
                <div
                  key={lc.level}
                  className="bg-white rounded-xl shadow-sm p-3 flex items-center gap-3 opacity-60"
                >
                  <div className="w-7 h-7 rounded-full bg-gray-200 flex items-center justify-center">
                    <Lock size={13} className="text-gray-400" />
                  </div>
                  <div className="flex-1">
                    <span className="text-sm font-medium text-gray-600">
                      Level {lc.level}
                    </span>
                    <span className="text-xs text-gray-400 ml-2">
                      Requires {lc.ppRequired} PP · Reward: +{lc.rewardPP} PP
                    </span>
                  </div>
                </div>
              ))}
          </div>
        </div>
      )}
    </div>
  );
}
