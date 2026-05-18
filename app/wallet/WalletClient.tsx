"use client";
import { useState } from "react";
import { CheckCircle2, Circle, ExternalLink } from "lucide-react";
import { toast } from "@/components/Toast";

interface Transaction {
  id: string;
  delta: number;
  reason: string;
  createdAt: string;
}

interface CashoutRequest {
  id: string;
  ppAmount: number;
  inrAmount: number;
  status: string;
  createdAt: string;
}

interface EligibilityChecks {
  profileComplete: boolean;
  identityVerified: boolean;
  hasContent: boolean;
  has1000Views: boolean;
}

interface Plan {
  key: string;
  label: string;
  price: string;
  features: string[];
}

interface Props {
  ppBalance: number;
  ppTotal: number;
  monthlyPP: number;
  isMonetized: boolean;
  profileType: string;
  currentPlan: string;
  transactions: Transaction[];
  cashoutRequests: CashoutRequest[];
  eligibility: EligibilityChecks;
  availablePlans: Plan[];
}

const PP_PACKS = [
  { label: "1,000 PP", pp: 1000, price: 100 },
  { label: "5,500 PP", pp: 5500, price: 500 },
  { label: "12,000 PP", pp: 12000, price: 1000 },
];

const REASON_LABELS: Record<string, string> = {
  signup_bonus: "🎁 Signup bonus",
  streak: "🔥 Daily streak",
  challenge_complete: "🏆 Challenge completed",
  level_up: "⬆️ Level up reward",
  store_purchase: "🛒 Store purchase",
  redeem: "💸 Redeem cashout",
  purchase: "💳 PP purchase",
  rank_payout: "🏅 Leaderboard payout",
};

function reasonLabel(r: string) {
  for (const [key, label] of Object.entries(REASON_LABELS)) {
    if (r.startsWith(key) || r === key) return label;
  }
  return r;
}

export default function WalletClient({
  ppBalance,
  ppTotal,
  monthlyPP,
  isMonetized: initMonetized,
  profileType,
  currentPlan,
  transactions,
  cashoutRequests,
  eligibility,
  availablePlans,
}: Props) {
  const [monetized, setMonetized] = useState(initMonetized);
  const [upiId, setUpiId] = useState("");
  const [redeemLoading, setRedeemLoading] = useState(false);
  const [monetizeLoading, setMonetizeLoading] = useState(false);
  const [buyLoading, setBuyLoading] = useState<number | null>(null);
  const [upgradeLoading, setUpgradeLoading] = useState<string | null>(null);

  const redeemPct = Math.min(100, Math.round((ppBalance / 1000) * 100));
  const canRedeem = ppBalance >= 1000;

  const eligChecks = [
    { label: "Profile complete (5 tasks done)", done: eligibility.profileComplete },
    { label: "Identity verified (mobile + email)", done: eligibility.identityVerified },
    { label: "First post/content uploaded", done: eligibility.hasContent },
    { label: "1,000 views on content", done: eligibility.has1000Views },
  ];
  const allEligible = eligChecks.every((c) => c.done);

  async function handleRedeem() {
    if (!upiId.trim()) { toast("Enter a UPI ID", "error"); return; }
    if (!canRedeem) { toast("Need at least 1,000 PP", "error"); return; }
    setRedeemLoading(true);
    const res = await fetch("/api/wallet/redeem", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ppAmount: 1000, upiId }),
    });
    setRedeemLoading(false);
    if (res.ok) {
      toast("Cashout request submitted! ✅");
      setUpiId("");
    } else {
      const d = await res.json();
      toast(d.error || "Failed", "error");
    }
  }

  async function handleActivateMonetization() {
    setMonetizeLoading(true);
    const res = await fetch("/api/user/eligibility", { method: "POST" });
    setMonetizeLoading(false);
    if (res.ok) {
      setMonetized(true);
      toast("Monetization activated! +500 PP 🎉");
    } else {
      toast("Not eligible yet", "error");
    }
  }

  async function handleBuyPP(pack: typeof PP_PACKS[0], idx: number) {
    setBuyLoading(idx);
    const res = await fetch("/api/plans/subscribe", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type: "pp_pack", pp: pack.pp, price: pack.price }),
    });
    setBuyLoading(null);
    const d = await res.json();
    if (d.razorpayOrderId) {
      toast(`Order created: ${d.razorpayOrderId}. Integrate Razorpay checkout to complete.`, "info");
    } else {
      toast(d.error || "Failed to create order", "error");
    }
  }

  async function handleUpgrade(planKey: string) {
    setUpgradeLoading(planKey);
    const res = await fetch("/api/plans/subscribe", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type: "plan", planKey }),
    });
    setUpgradeLoading(null);
    const d = await res.json();
    if (d.razorpayOrderId) {
      toast(`Order ${d.razorpayOrderId} created. Complete payment to upgrade.`, "info");
    } else {
      toast(d.error || "Failed", "error");
    }
  }

  const statusColors: Record<string, string> = {
    PENDING: "bg-yellow-100 text-yellow-800",
    APPROVED: "bg-blue-100 text-blue-800",
    PAID: "bg-green-100 text-green-800",
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Wallet</h1>

      {/* ── A: PP Balance ── */}
      <section className="bg-white rounded-2xl shadow p-5">
        <h2 className="font-semibold text-lg mb-4">PP Balance</h2>
        <div className="grid grid-cols-3 gap-4 mb-5">
          <div className="text-center p-3 rounded-xl" style={{ background: "#EAF3DE" }}>
            <div className="text-2xl font-bold" style={{ color: "#27500A" }}>{ppBalance}</div>
            <div className="text-xs text-gray-500">Current PP</div>
          </div>
          <div className="text-center p-3 rounded-xl bg-gray-50">
            <div className="text-2xl font-bold text-gray-700">{ppTotal}</div>
            <div className="text-xs text-gray-500">Lifetime PP</div>
          </div>
          <div className="text-center p-3 rounded-xl bg-purple-50">
            <div className="text-2xl font-bold text-purple-700">{monthlyPP}</div>
            <div className="text-xs text-gray-500">This Month</div>
          </div>
        </div>
        <div className="text-sm text-gray-500 mb-4">
          ≈ <strong className="text-gray-800">₹{(ppBalance * 0.1).toFixed(0)}</strong> equivalent (₹0.10 per PP)
        </div>

        {/* Buy PP */}
        <div className="border-t pt-4">
          <div className="text-sm font-semibold mb-3">Buy PP Packs</div>
          <div className="grid grid-cols-3 gap-3">
            {PP_PACKS.map((pack, idx) => (
              <button
                key={idx}
                onClick={() => handleBuyPP(pack, idx)}
                disabled={buyLoading !== null}
                className="border-2 border-gray-200 rounded-xl p-3 text-center hover:border-green-400 transition-colors disabled:opacity-50"
              >
                <div className="font-bold text-sm" style={{ color: "#27500A" }}>{pack.label}</div>
                <div className="text-xs text-gray-500">₹{pack.price}</div>
                {buyLoading === idx && <div className="text-xs mt-1 text-gray-400">Creating...</div>}
              </button>
            ))}
          </div>
        </div>

        {/* Transaction history */}
        <div className="border-t mt-4 pt-4">
          <div className="text-sm font-semibold mb-3">Transaction History</div>
          {transactions.length === 0 ? (
            <p className="text-sm text-gray-400">No transactions yet.</p>
          ) : (
            <div className="space-y-2 max-h-64 overflow-y-auto">
              {transactions.map((tx) => (
                <div key={tx.id} className="flex items-center justify-between text-sm">
                  <div>
                    <div className="font-medium text-gray-700">{reasonLabel(tx.reason)}</div>
                    <div className="text-xs text-gray-400">
                      {new Date(tx.createdAt).toLocaleDateString("en-IN", {
                        day: "numeric", month: "short", year: "numeric",
                      })}
                    </div>
                  </div>
                  <span className={`font-bold ${tx.delta > 0 ? "text-green-700" : "text-red-600"}`}>
                    {tx.delta > 0 ? "+" : ""}{tx.delta} PP
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ── B: Redeem ── */}
      <section className="bg-white rounded-2xl shadow p-5">
        <h2 className="font-semibold text-lg mb-4">Redeem PP</h2>
        <div className="mb-3">
          <div className="flex justify-between text-sm mb-1">
            <span>{ppBalance} PP</span>
            <span className="text-gray-500">1,000 PP = ₹100</span>
          </div>
          <div className="w-full bg-gray-100 rounded-full h-2">
            <div
              className="h-2 rounded-full transition-all"
              style={{ width: `${redeemPct}%`, background: "#27500A" }}
            />
          </div>
          <div className="text-xs text-gray-400 mt-1">
            {canRedeem
              ? "✅ You have enough PP to redeem!"
              : `${1000 - ppBalance} more PP needed`}
          </div>
        </div>

        <div className="space-y-3">
          <input
            type="text"
            placeholder="Your UPI ID (e.g. name@upi)"
            value={upiId}
            onChange={(e) => setUpiId(e.target.value)}
            className="w-full border rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
          />
          <button
            onClick={handleRedeem}
            disabled={!canRedeem || redeemLoading}
            className="w-full py-2.5 rounded-xl text-white text-sm font-medium disabled:opacity-50"
            style={{ background: "#27500A" }}
          >
            {redeemLoading ? "Submitting..." : "Request Cashout (1,000 PP → ₹100)"}
          </button>
        </div>

        {/* Cashout history */}
        {cashoutRequests.length > 0 && (
          <div className="border-t mt-4 pt-4">
            <div className="text-sm font-semibold mb-2">Cashout Requests</div>
            <div className="space-y-2">
              {cashoutRequests.map((cr) => (
                <div key={cr.id} className="flex items-center justify-between text-sm">
                  <div>
                    <div className="font-medium">{cr.ppAmount} PP → ₹{cr.inrAmount}</div>
                    <div className="text-xs text-gray-400">
                      {new Date(cr.createdAt).toLocaleDateString("en-IN")}
                    </div>
                  </div>
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${statusColors[cr.status] || "bg-gray-100 text-gray-600"}`}>
                    {cr.status}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* ── C: Monetization ── */}
      <section className="bg-white rounded-2xl shadow p-5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-semibold text-lg">Monetization</h2>
          {monetized && (
            <span className="text-xs bg-green-100 text-green-800 px-2 py-1 rounded-full font-semibold">
              ✓ Active
            </span>
          )}
        </div>

        <div className="space-y-3 mb-5">
          {eligChecks.map((check, i) => (
            <div key={i} className="flex items-center gap-3">
              {check.done ? (
                <CheckCircle2 size={18} className="text-green-600 shrink-0" />
              ) : (
                <Circle size={18} className="text-gray-300 shrink-0" />
              )}
              <span className={`text-sm ${check.done ? "text-gray-500" : "text-gray-700"}`}>
                {check.label}
              </span>
            </div>
          ))}
        </div>

        {!monetized && (
          <button
            onClick={handleActivateMonetization}
            disabled={!allEligible || monetizeLoading}
            className="w-full py-2.5 rounded-xl text-white text-sm font-medium disabled:opacity-50"
            style={{ background: allEligible ? "#0F6E56" : "#9ca3af" }}
          >
            {monetizeLoading
              ? "Activating..."
              : allEligible
              ? "🚀 Activate Monetization (+500 PP)"
              : "Complete all 4 checks to activate"}
          </button>
        )}

        {monetized && (
          <div className="p-3 rounded-xl text-sm text-center font-medium" style={{ background: "#E1F5EE", color: "#0F6E56" }}>
            🎉 Monetization is active! You earn from views, shares & more.
          </div>
        )}
      </section>

      {/* ── D: Subscription Plans ── */}
      <section className="bg-white rounded-2xl shadow p-5">
        <h2 className="font-semibold text-lg mb-1">Subscription Plans</h2>
        <p className="text-sm text-gray-500 mb-4">
          Current plan:{" "}
          <span className="font-semibold text-gray-800">{currentPlan.replace("_", " ")}</span>
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {availablePlans.map((plan) => {
            const isCurrent = plan.key === currentPlan;
            return (
              <div
                key={plan.key}
                className={`border-2 rounded-2xl p-4 ${isCurrent ? "border-green-500" : "border-gray-200"}`}
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="font-bold">{plan.label}</div>
                  <div className="font-bold text-sm" style={{ color: "#27500A" }}>
                    {plan.price}
                  </div>
                </div>
                <ul className="space-y-1 mb-4">
                  {plan.features.map((f, i) => (
                    <li key={i} className="text-xs text-gray-600 flex items-center gap-1.5">
                      <span className="text-green-600">✓</span> {f}
                    </li>
                  ))}
                </ul>
                {isCurrent ? (
                  <div className="text-xs text-green-700 font-semibold text-center">
                    ✓ Current Plan
                  </div>
                ) : (
                  <button
                    onClick={() => handleUpgrade(plan.key)}
                    disabled={upgradeLoading !== null}
                    className="w-full py-2 rounded-xl text-sm font-medium text-white disabled:opacity-50"
                    style={{ background: "#27500A" }}
                  >
                    {upgradeLoading === plan.key ? "Creating order..." : `Upgrade — ${plan.price}`}
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
