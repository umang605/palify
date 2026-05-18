"use client";
import { useState } from "react";
import {
  BadgeCheck,
  Star,
  Eye,
  HardDrive,
  Video,
  Cpu,
  Zap,
  Home,
  Frame,
  TrendingUp,
  Users,
} from "lucide-react";
import { toast } from "@/components/Toast";

interface StoreItem {
  id: string;
  icon: React.ElementType;
  title: string;
  description: string;
  ppPrice: number;
  inrPrice: string;
  isMonthly: boolean;
}

const STORE_ITEMS: StoreItem[] = [
  { id: "blue_tick", icon: BadgeCheck, title: "Blue Tick Verification", description: "Official verified badge on your profile", ppPrice: 1200, inrPrice: "₹3/mo", isMonthly: true },
  { id: "gold_badge", icon: Star, title: "Gold Verified Badge", description: "Premium gold badge for top creators", ppPrice: 3600, inrPrice: "₹9/mo", isMonthly: true },
  { id: "anon_pass", icon: Eye, title: "Anonymous Viewing Pass", description: "Browse profiles without being seen", ppPrice: 800, inrPrice: "₹1.99", isMonthly: false },
  { id: "storage_100", icon: HardDrive, title: "+100 GB Storage Pack", description: "Extra storage for your content", ppPrice: 800, inrPrice: "₹2/mo", isMonthly: true },
  { id: "reels_pack", icon: Video, title: "Extra Reels Pack ×20", description: "20 additional reel uploads this week", ppPrice: 600, inrPrice: "₹1.49", isMonthly: false },
  { id: "ai_credits", icon: Cpu, title: "AI Credits Pack (5,000)", description: "Use AI tools for content & applications", ppPrice: 2000, inrPrice: "₹5", isMonthly: false },
  { id: "visibility_boost", icon: Zap, title: "Visibility Boost (24h)", description: "Get featured in discovery for 24 hours", ppPrice: 1600, inrPrice: "₹4", isMonthly: false },
  { id: "homepage_feature", icon: Home, title: "Homepage Feature (1 day)", description: "Appear on the Palify homepage for a day", ppPrice: 7500, inrPrice: "₹19", isMonthly: false },
  { id: "profile_frame", icon: Frame, title: "Premium Profile Frame", description: "Exclusive animated border for your avatar", ppPrice: 400, inrPrice: "₹0.99", isMonthly: false },
  { id: "creator_boost", icon: TrendingUp, title: "Creator Boost (7 days)", description: "Boost your content reach for a week", ppPrice: 6000, inrPrice: "₹15", isMonthly: false },
  { id: "talent_boost", icon: Users, title: "Talent Boost (14 days)", description: "Appear first in recruiter searches", ppPrice: 4800, inrPrice: "₹12", isMonthly: false },
];

export default function StoreClient({
  ppBalance: initBalance,
}: {
  ppBalance: number;
}) {
  const [payMode, setPayMode] = useState<Record<string, "pp" | "inr">>({});
  const [loading, setLoading] = useState<string | null>(null);
  const [balance, setBalance] = useState(initBalance);

  function toggleMode(id: string) {
    setPayMode((prev) => ({ ...prev, [id]: prev[id] === "inr" ? "pp" : "inr" }));
  }

  async function handlePurchase(item: StoreItem) {
    const mode = payMode[item.id] || "pp";
    if (mode === "pp") {
      if (balance < item.ppPrice) {
        toast(`Not enough PP. Need ${item.ppPrice} PP.`, "error");
        return;
      }
      setLoading(item.id);
      const res = await fetch("/api/store/purchase", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ itemId: item.id, ppPrice: item.ppPrice, title: item.title }),
      });
      setLoading(null);
      if (res.ok) {
        setBalance((b) => b - item.ppPrice);
        toast(`${item.title} unlocked! 🎉`);
      } else {
        const d = await res.json();
        toast(d.error || "Purchase failed", "error");
      }
    } else {
      // INR via Razorpay
      setLoading(item.id);
      const res = await fetch("/api/plans/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type: "store_item", itemId: item.id, title: item.title }),
      });
      setLoading(null);
      const d = await res.json();
      if (d.razorpayOrderId) {
        toast(`Order ${d.razorpayOrderId} created. Open Razorpay to pay ${item.inrPrice}.`, "info");
      } else {
        toast(d.error || "Failed", "error");
      }
    }
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-5">
        <div>
          <h1 className="text-2xl font-bold">Store</h1>
          <p className="text-sm text-gray-500 mt-0.5">
            Spend PP or pay ₹ to unlock features
          </p>
        </div>
        <div
          className="text-sm font-bold px-3 py-2 rounded-xl"
          style={{ color: "#27500A", background: "#EAF3DE" }}
        >
          {balance} PP available
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
        {STORE_ITEMS.map((item) => {
          const mode = payMode[item.id] || "pp";
          const Icon = item.icon;
          const isLoading = loading === item.id;
          const canAfford = balance >= item.ppPrice;

          return (
            <div
              key={item.id}
              className="bg-white rounded-2xl shadow p-4 flex flex-col"
            >
              <div className="flex items-start gap-3 mb-3">
                <div className="w-10 h-10 rounded-xl bg-gray-100 flex items-center justify-center shrink-0">
                  <Icon size={20} className="text-gray-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-medium text-sm leading-tight">
                    {item.title}
                  </div>
                  {item.isMonthly && (
                    <span className="text-xs bg-blue-100 text-blue-700 px-1.5 py-0.5 rounded-full">
                      Monthly
                    </span>
                  )}
                </div>
              </div>

              <p className="text-xs text-gray-500 mb-4 flex-1">{item.description}</p>

              {/* Price toggle */}
              <div className="flex items-center gap-1 bg-gray-100 rounded-xl p-1 mb-3">
                <button
                  onClick={() =>
                    setPayMode((p) => ({ ...p, [item.id]: "pp" }))
                  }
                  className={`flex-1 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                    mode === "pp"
                      ? "bg-white shadow text-gray-900"
                      : "text-gray-500"
                  }`}
                >
                  {item.ppPrice} PP
                </button>
                <button
                  onClick={() =>
                    setPayMode((p) => ({ ...p, [item.id]: "inr" }))
                  }
                  className={`flex-1 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                    mode === "inr"
                      ? "bg-white shadow text-gray-900"
                      : "text-gray-500"
                  }`}
                >
                  {item.inrPrice}
                </button>
              </div>

              <button
                onClick={() => handlePurchase(item)}
                disabled={isLoading || (mode === "pp" && !canAfford)}
                className="w-full py-2 rounded-xl text-sm font-medium text-white transition-opacity disabled:opacity-50"
                style={{ background: "#27500A" }}
              >
                {isLoading
                  ? "Processing..."
                  : mode === "pp" && !canAfford
                  ? `Need ${item.ppPrice - balance} more PP`
                  : mode === "pp"
                  ? `Add — ${item.ppPrice} PP`
                  : `Pay ${item.inrPrice}`}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
