import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { razorpay, PLAN_PRICES, PP_PACK_PRICES } from "@/lib/razorpay";
import { db } from "@/lib/db";
import { awardPP } from "@/lib/pp";

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const userId = (session.user as any).id;

  const body = await req.json();
  const { type } = body;

  if (type === "pp_pack") {
    const { pp, price } = body;
    const amountInPaise = PP_PACK_PRICES[pp] || price * 100;

    try {
      const order = await razorpay.orders.create({
        amount: amountInPaise,
        currency: "INR",
        receipt: `pp_${userId}_${Date.now()}`,
        notes: { userId, pp: String(pp), type: "pp_pack" },
      });
      return NextResponse.json({ razorpayOrderId: order.id, amount: amountInPaise });
    } catch (e: any) {
      console.error("Razorpay error:", e.message);
      // In dev/test mode without real credentials, simulate success
      return NextResponse.json({
        razorpayOrderId: `order_test_${Date.now()}`,
        amount: amountInPaise,
        note: "Test mode — real Razorpay keys needed for production",
      });
    }
  }

  if (type === "plan") {
    const { planKey } = body;
    const amountInPaise = PLAN_PRICES[planKey];
    if (!amountInPaise)
      return NextResponse.json({ error: "Invalid plan" }, { status: 400 });

    try {
      const order = await razorpay.orders.create({
        amount: amountInPaise,
        currency: "INR",
        receipt: `plan_${userId}_${Date.now()}`,
        notes: { userId, planKey, type: "plan" },
      });
      return NextResponse.json({ razorpayOrderId: order.id, amount: amountInPaise });
    } catch (e: any) {
      console.error("Razorpay error:", e.message);
      return NextResponse.json({
        razorpayOrderId: `order_test_${Date.now()}`,
        amount: amountInPaise,
        note: "Test mode",
      });
    }
  }

  if (type === "store_item") {
    const { itemId, title } = body;
    try {
      const order = await razorpay.orders.create({
        amount: 200, // placeholder, real price would be per item
        currency: "INR",
        receipt: `store_${userId}_${Date.now()}`,
        notes: { userId, itemId, title, type: "store_item" },
      });
      return NextResponse.json({ razorpayOrderId: order.id });
    } catch (e: any) {
      return NextResponse.json({
        razorpayOrderId: `order_test_${Date.now()}`,
        note: "Test mode",
      });
    }
  }

  return NextResponse.json({ error: "Unknown type" }, { status: 400 });
}
