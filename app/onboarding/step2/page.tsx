import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";
import { redirect } from "next/navigation";
import { PROFILE_TASKS, ONBOARDING_TASKS } from "@/lib/types";
import Step2Client from "./Step2Client";

export default async function Step2Page() {
  const session = await getServerSession(authOptions);
  if (!session?.user) redirect("/login");
  const userId = (session.user as any).id;
  const user = await db.user.findUniqueOrThrow({
    where: { id: userId },
    include: { ppTransactions: { orderBy: { createdAt: "desc" }, take: 1 } },
  });
  if (!user.profileType) redirect("/onboarding/step1");

  const taskKeys = PROFILE_TASKS[user.profileType];
  const completed = await db.onboardingTask.findMany({ where: { userId } });
  const completedKeys = new Set(completed.map((t) => t.taskKey));

  const tasks = taskKeys.map((key) => ({
    key,
    label: ONBOARDING_TASKS[key].label,
    rewardPP: ONBOARDING_TASKS[key].rewardPP,
    done: completedKeys.has(key),
  }));

  return (
    <Step2Client
      tasks={tasks}
      ppBalance={user.ppBalance}
      profileType={user.profileType}
    />
  );
}
