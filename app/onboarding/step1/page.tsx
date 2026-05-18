"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Pen, Briefcase, Building2 } from "lucide-react";

const profiles = [
  {
    type: "CREATOR",
    icon: Pen,
    title: "Creator",
    description: "Share content, grow an audience, and monetize your creativity.",
    color: "#0F6E56",
    bg: "#E1F5EE",
  },
  {
    type: "CAREER",
    icon: Briefcase,
    title: "Career",
    description: "Find jobs, showcase skills, and connect with opportunities.",
    color: "#3C3489",
    bg: "#EEEDFE",
  },
  {
    type: "BUSINESS",
    icon: Building2,
    title: "Business",
    description: "Hire talent, post jobs, and grow your business presence.",
    color: "#633806",
    bg: "#FAEEDA",
  },
];

export default function Step1() {
  const router = useRouter();
  const [loading, setLoading] = useState<string | null>(null);

  async function choose(profileType: string) {
    setLoading(profileType);
    await fetch("/api/onboarding/profile-type", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ profileType }),
    });
    setLoading(null);
    router.push("/onboarding/step2");
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50 px-4 py-12">
      <div className="max-w-2xl w-full">
        <div className="mb-2 text-sm text-gray-500 text-center">Step 1 of 3</div>
        <h1 className="text-3xl font-bold text-center mb-2">What describes you best?</h1>
        <p className="text-gray-500 text-center mb-8">Choose your profile type to personalize your Palify experience.</p>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {profiles.map((p) => {
            const Icon = p.icon;
            return (
              <div
                key={p.type}
                className="bg-white rounded-2xl shadow p-6 flex flex-col items-center text-center"
              >
                <div
                  className="w-14 h-14 rounded-full flex items-center justify-center mb-4"
                  style={{ background: p.bg }}
                >
                  <Icon size={28} style={{ color: p.color }} />
                </div>
                <h2 className="font-bold text-lg mb-1">{p.title}</h2>
                <p className="text-gray-500 text-sm mb-5">{p.description}</p>
                <button
                  onClick={() => choose(p.type)}
                  disabled={loading !== null}
                  className="w-full py-2 rounded-lg text-sm font-medium text-white transition-opacity disabled:opacity-50"
                  style={{ background: p.color }}
                >
                  {loading === p.type ? "Saving..." : "Choose"}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
