import Razorpay from "razorpay";

const globalForRazorpay = globalThis as unknown as { razorpay: Razorpay };

export const razorpay =
  globalForRazorpay.razorpay ||
  new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID || "",
    key_secret: process.env.RAZORPAY_KEY_SECRET || "",
  });

if (process.env.NODE_ENV !== "production")
  globalForRazorpay.razorpay = razorpay;

export const PLAN_PRICES: Record<string, number> = {
  CORE: 9900,          // ₹99 in paise
  CREATOR_PLUS: 29900, // ₹299
  CAREER_PLUS: 24900,  // ₹249
  BUSINESS_PLUS: 99900, // ₹999
};

export const PP_PACK_PRICES: Record<number, number> = {
  1000: 10000,  // ₹100 in paise
  5500: 50000,  // ₹500
  12000: 100000, // ₹1000
};
