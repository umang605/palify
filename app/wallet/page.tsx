import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";
import { redirect } from "next/navigation";
import WalletClient from "./WalletClient";

const PLANS_BY_TYPE: Record<string, { key: string; label: string; price: string; features: string[] }[]> = {
  CREATOR: [
    {
      key: "FREE",
      label: "Free",
      price: "₹0/mo",
      features: ["5 reels/week (480p)", "Basic analytics", "100 PP signup", "Standard feed visibility", "Community access"],
    },
    {
      key: "CORE",
      label: "Core+",
      price: "₹99/mo",
      features: ["30 reels/week (720p)", "Priority support", "2x streak multiplier boost", "Advanced analytics", "Verified badge eligible"],
    },
    {
      key: "CREATOR_PLUS",
      label: "Creator+",
      price: "₹299/mo",
      features: ["Unlimited reels (4K)", "60-min video uploads", "Monetization fast-track", "Homepage feature eligible", "Dedicated creator tools"],
    },
  ],
  CAREER: [
    {
      key: "FREE",
      label: "Free",
      price: "₹0/mo",
      features: ["5 job applications/day", "Basic profile", "100 PP signup", "Skill listing", "Community access"],
    },
    {
      key: "CORE",
      label: "Core+",
      price: "₹99/mo",
      features: ["Unlimited applications", "Profile boost", "Freelance service listing", "Priority job alerts", "Advanced resume tools"],
    },
    {
      key: "CAREER_PLUS",
      label: "Career+",
      price: "₹249/mo",
      features: ["Talent boost (14 days)", "Direct recruiter messaging", "AI-assisted applications", "Skill endorsement boost", "Top talent badge"],
    },
  ],
  BUSINESS: [
    {
      key: "FREE",
      label: "Free",
      price: "₹0/mo",
      features: ["2 active job posts", "Basic company page", "100 PP signup", "Standard applicant view", "Community access"],
    },
    {
      key: "CORE",
      label: "Core+",
      price: "₹99/mo",
      features: ["10 active job posts", "Featured company page", "Applicant tracking", "Priority support", "Analytics dashboard"],
    },
    {
      key: "BUSINESS_PLUS",
      label: "Business+",
      price: "₹999/mo",
      features: ["Unlimited job posts", "Digital product store", "AI candidate matching", "Bulk messaging", "Enterprise analytics"],
    },
  ],
};

export default async function WalletPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user) redirect("/login");
  const userId = (session.user as any).id;

  const user = await db.user.findUniqueOrThrow({ where: { id: userId } });

  const transactions = await db.pPTransaction.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
    take: 20,
  });

  const cashoutRequests = await db.cashoutRequest.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
    take: 10,
  });

  const onboardingTasks = await db.onboardingTask.findMany({ where: { userId } });
  const profileComplete = onboardingTasks.length >= 5;
  const identityVerified =
    onboardingTasks.some((t) => t.taskKey === "verify_mobile") &&
    onboardingTasks.some((t) => t.taskKey === "add_photo");
  const hasContent =
    onboardingTasks.some((t) =>
      ["upload_first_post", "post_first_job"].includes(t.taskKey)
    );
  const has1000Views = user.ppTotal >= 300;

  const profileType = user.profileType ?? "CREATOR";
  const availablePlans = PLANS_BY_TYPE[profileType] || PLANS_BY_TYPE.CREATOR;

  return (
    <WalletClient
      ppBalance={user.ppBalance}
      ppTotal={user.ppTotal}
      monthlyPP={user.monthlyPP}
      isMonetized={user.isMonetized}
      profileType={profileType}
      currentPlan={user.plan}
      transactions={transactions.map((tx) => ({
        id: tx.id,
        delta: tx.delta,
        reason: tx.reason,
        createdAt: tx.createdAt.toISOString(),
      }))}
      cashoutRequests={cashoutRequests.map((cr) => ({
        id: cr.id,
        ppAmount: cr.ppAmount,
        inrAmount: cr.inrAmount,
        status: cr.status,
        createdAt: cr.createdAt.toISOString(),
      }))}
      eligibility={{ profileComplete, identityVerified, hasContent, has1000Views }}
      availablePlans={availablePlans}
    />
  );
}
