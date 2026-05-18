"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Trophy, Layers, BarChart2, ShoppingBag, Wallet } from "lucide-react";

const navItems = [
  { href: "/dashboard", icon: Home, label: "Home" },
  { href: "/challenges", icon: Trophy, label: "Challenges" },
  { href: "/levels", icon: Layers, label: "Levels" },
  { href: "/leaderboard", icon: BarChart2, label: "Leaderboard" },
  { href: "/store", icon: ShoppingBag, label: "Store" },
  { href: "/wallet", icon: Wallet, label: "Wallet" },
];

export default function Sidebar({ profileType }: { profileType: string }) {
  const pathname = usePathname();
  const colors: Record<string, string> = {
    CREATOR: "#0F6E56",
    CAREER: "#3C3489",
    BUSINESS: "#633806",
  };
  const activeColor = colors[profileType] || "#0F6E56";

  return (
    <aside className="hidden md:flex flex-col w-52 shrink-0">
      <div className="bg-white rounded-2xl shadow p-4 sticky top-6">
        <div className="font-bold text-xl mb-6 px-2" style={{ color: activeColor }}>
          Palify
        </div>
        <nav className="space-y-1">
          {navItems.map(({ href, icon: Icon, label }) => {
            const active = pathname === href || (href !== "/dashboard" && pathname.startsWith(href));
            return (
              <Link
                key={href}
                href={href}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                  active ? "text-white" : "text-gray-600 hover:bg-gray-50"
                }`}
                style={active ? { background: activeColor } : {}}
              >
                <Icon size={18} />
                {label}
              </Link>
            );
          })}
        </nav>
      </div>
    </aside>
  );
}
