import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";
import { redirect } from "next/navigation";
import { PROFILE_COLORS } from "@/lib/types";
import Link from "next/link";

export default async function Step3Page() {
  const session = await getServerSession(authOptions);
  if (!session?.user) redirect("/login");
  const userId = (session.user as any).id;

  const user = await db.user.findUniqueOrThrow({ where: { id: userId } });
  if (!user.profileType) redirect("/onboarding/step1");

  await db.user.update({ where: { id: userId }, data: { onboardingDone: true } });

  const colors = PROFILE_COLORS[user.profileType];
  const inrEquiv = (user.ppBalance * 0.1).toFixed(0);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50 px-4 py-12">
      <div className="max-w-md w-full text-center">
        <div className="mb-2 text-sm text-gray-500">Step 3 of 3</div>
        <div className="text-5xl mb-4">🎉</div>
        <h1 className="text-3xl font-bold mb-2">Welcome to Palify!</h1>
        <p className="text-gray-500 mb-8">You're all set. Here's your account summary.</p>

        <div className="bg-white rounded-2xl shadow p-6 mb-4">
          <span
            className="inline-block px-3 py-1 rounded-full text-sm font-semibold mb-4"
            style={{ color: colors.text, background: colors.bg }}
          >
            {colors.label} Profile
          </span>
          <div className="text-4xl font-bold mb-1" style={{ color: "#27500A" }}>
            {user.ppBalance} PP
          </div>
          <div className="text-gray-500 text-sm">≈ ₹{inrEquiv} equivalent</div>
        </div>

        <Link
          href="/dashboard"
          className="block w-full py-3 rounded-xl text-white font-medium"
          style={{ background: colors.text }}
        >
          Go to Dashboard →
        </Link>
      </div>
    </div>
  );
}
