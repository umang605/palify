"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, Circle } from "lucide-react";

interface Task {
  key: string;
  label: string;
  rewardPP: number;
  done: boolean;
}

export default function Step2Client({
  tasks: initialTasks,
  ppBalance: initialPP,
  profileType,
}: {
  tasks: Task[];
  ppBalance: number;
  profileType: string;
}) {
  const router = useRouter();
  const [tasks, setTasks] = useState(initialTasks);
  const [pp, setPP] = useState(initialPP);
  const [loading, setLoading] = useState<string | null>(null);

  const completedCount = tasks.filter((t) => t.done).length;
  const progress = (completedCount / tasks.length) * 100;
  const totalPossible = tasks.reduce((s, t) => s + t.rewardPP, 0);

  async function completeTask(key: string, rewardPP: number) {
    if (loading) return;
    setLoading(key);
    const res = await fetch("/api/onboarding/complete-task", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ taskKey: key, rewardPP }),
    });
    setLoading(null);
    if (res.ok) {
      setTasks((t) => t.map((x) => (x.key === key ? { ...x, done: true } : x)));
      setPP((p) => p + rewardPP);
    }
  }

  function proceed() {
    router.push("/onboarding/step3");
  }

  const profileColors: Record<string, { text: string; bg: string }> = {
    CREATOR: { text: "#0F6E56", bg: "#E1F5EE" },
    CAREER: { text: "#3C3489", bg: "#EEEDFE" },
    BUSINESS: { text: "#633806", bg: "#FAEEDA" },
  };
  const colors = profileColors[profileType] || profileColors.CREATOR;

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50 px-4 py-12 pb-28">
      <div className="max-w-lg w-full">
        <div className="mb-2 text-sm text-gray-500 text-center">Step 2 of 3</div>
        <h1 className="text-2xl font-bold text-center mb-1">Set up your profile</h1>
        <p className="text-gray-500 text-sm text-center mb-6">Complete tasks to earn PP</p>

        <div className="flex justify-between text-sm mb-1">
          <span>{completedCount}/{tasks.length} completed</span>
          <span>{pp} PP</span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-2 mb-6">
          <div
            className="h-2 rounded-full transition-all"
            style={{ width: `${progress}%`, background: colors.text }}
          />
        </div>

        <div className="space-y-3 mb-6">
          {tasks.map((task) => (
            <div
              key={task.key}
              className="bg-white rounded-xl p-4 flex items-center justify-between shadow-sm"
            >
              <div className="flex items-center gap-3">
                {task.done ? (
                  <CheckCircle2 size={20} color="#16a34a" />
                ) : (
                  <Circle size={20} className="text-gray-300" />
                )}
                <div>
                  <p className="text-sm font-medium">{task.label}</p>
                  <p className="text-xs text-gray-500">+{task.rewardPP} PP</p>
                </div>
              </div>
              {!task.done && (
                <button
                  onClick={() => completeTask(task.key, task.rewardPP)}
                  disabled={loading !== null}
                  className="text-xs font-medium px-3 py-1.5 rounded-lg text-white disabled:opacity-50"
                  style={{ background: colors.text }}
                >
                  {loading === task.key ? "..." : "Complete"}
                </button>
              )}
            </div>
          ))}
        </div>

        {completedCount >= 3 && (
          <button
            onClick={proceed}
            className="w-full py-3 rounded-xl text-white font-medium"
            style={{ background: colors.text }}
          >
            Continue →
          </button>
        )}
      </div>

      <div className="fixed bottom-0 left-0 right-0 bg-white border-t px-4 py-3 flex items-center justify-between">
        <span className="text-sm font-medium text-gray-600">
          {totalPossible - tasks.filter(t=>t.done).reduce((s,t)=>s+t.rewardPP,0)} PP waiting
        </span>
        <span
          className="text-sm font-bold"
          style={{ color: colors.text }}
        >
          Complete 3/5 to continue
        </span>
      </div>
    </div>
  );
}
