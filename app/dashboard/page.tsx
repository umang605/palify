import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";
import { redirect } from "next/navigation";
import { PROFILE_COLORS } from "@/lib/types";

const placeholderPosts = [
  {
    id: 1,
    author: "Priya Sharma",
    type: "CREATOR",
    content:
      "Just hit 1,000 views on my latest post! 🎉 The grind is real. Keep creating.",
    time: "2h ago",
  },
  {
    id: 2,
    author: "Rahul Verma",
    type: "CAREER",
    content:
      "Excited to announce I completed my first freelance project on Palify! Thanks to everyone who supported.",
    time: "4h ago",
  },
  {
    id: 3,
    author: "Anita Patel",
    type: "BUSINESS",
    content:
      "We just posted 3 new job openings at TechCorp India. Full-stack, Design & Product roles. Apply now!",
    time: "6h ago",
  },
  {
    id: 4,
    author: "Vikram Singh",
    type: "CREATOR",
    content:
      "New reel dropping tonight 🎬 Something special for my 500+ followers. Stay tuned!",
    time: "8h ago",
  },
];

export default async function DashboardPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user) redirect("/login");
  const userId = (session.user as any).id;
  const user = await db.user.findUniqueOrThrow({ where: { id: userId } });
  const colors =
    PROFILE_COLORS[(user.profileType ?? "CREATOR") as keyof typeof PROFILE_COLORS];

  return (
    <div>
      {/* Welcome banner */}
      <div
        className="rounded-2xl p-5 mb-5 flex items-center justify-between"
        style={{ background: colors.bg }}
      >
        <div>
          <div className="text-sm mb-0.5" style={{ color: colors.text }}>
            Welcome back,
          </div>
          <div className="font-bold text-xl" style={{ color: colors.text }}>
            {user.name}
          </div>
          <div className="text-xs mt-1" style={{ color: colors.text, opacity: 0.7 }}>
            Level {user.level} · {user.ppBalance} PP
          </div>
        </div>
        <span
          className="px-3 py-1 rounded-full text-sm font-semibold"
          style={{ color: colors.text, background: "white" }}
        >
          {colors.label}
        </span>
      </div>

      {/* Feed header */}
      <h2 className="font-semibold text-sm text-gray-500 mb-3 uppercase tracking-wide">
        Feed
      </h2>

      <div className="space-y-4">
        {placeholderPosts.map((post) => {
          const c =
            PROFILE_COLORS[post.type as keyof typeof PROFILE_COLORS];
          return (
            <div key={post.id} className="bg-white rounded-2xl shadow p-4">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-9 h-9 rounded-full bg-gray-200 flex items-center justify-center font-bold text-gray-600 text-sm">
                  {post.author[0]}
                </div>
                <div>
                  <div className="font-medium text-sm">{post.author}</div>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span
                      className="text-xs px-2 py-0.5 rounded-full font-medium"
                      style={{ color: c.text, background: c.bg }}
                    >
                      {c.label}
                    </span>
                    <span className="text-xs text-gray-400">{post.time}</span>
                  </div>
                </div>
              </div>
              <p className="text-sm text-gray-700 leading-relaxed">{post.content}</p>
              <div className="flex gap-4 mt-3 pt-3 border-t text-xs text-gray-400">
                <button className="hover:text-gray-600 transition-colors">
                  👍 Like
                </button>
                <button className="hover:text-gray-600 transition-colors">
                  💬 Comment
                </button>
                <button className="hover:text-gray-600 transition-colors">
                  🔁 Share
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
