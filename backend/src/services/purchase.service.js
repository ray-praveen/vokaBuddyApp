import { env } from "../config/env.js";
import { activatePremiumForUser, getSubscriptionStatusForUser } from "./subscription.service.js";

const PLAN_PRICE_MAP = {
  monthly: 19900
};

export async function createPurchaseOrder({ plan = "monthly", method = "upi", userId }) {
  const amount = PLAN_PRICE_MAP[plan] || PLAN_PRICE_MAP.monthly;
  const orderId = `order_${Date.now()}_${Math.random().toString(16).slice(2, 8)}`;

  if (!env.razorpayKeyId || !env.razorpayKeySecret) {
    return {
      orderId,
      amount,
      currency: "INR",
      checkoutUrl: "https://razorpay.com",
      provider: "razorpay",
      mode: "sandbox"
    };
  }

  try {
    const auth = Buffer.from(`${env.razorpayKeyId}:${env.razorpayKeySecret}`).toString("base64");
    const response = await fetch("https://api.razorpay.com/v1/orders", {
      method: "POST",
      headers: {
        Authorization: `Basic ${auth}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        amount,
        currency: "INR",
        receipt: `${userId}_${Date.now()}`,
        notes: { plan, method }
      })
    });
    const data = await response.json();
    return {
      orderId: data.id || orderId,
      amount,
      currency: "INR",
      checkoutUrl: "https://razorpay.com",
      provider: "razorpay",
      mode: "live"
    };
  } catch (error) {
    return {
      orderId,
      amount,
      currency: "INR",
      checkoutUrl: "https://razorpay.com",
      provider: "razorpay",
      mode: "fallback"
    };
  }
}

export async function verifyPurchase({ userId, receipt, plan }) {
  const subscription = await activatePremiumForUser({
    userId,
    receipt,
    plan: plan || "monthly",
    provider: "razorpay"
  });
  return {
    isPremium: subscription.isPremium,
    expiryDate: subscription.expiryDate
  };
}

export async function getSubscription(userId) {
  return getSubscriptionStatusForUser(userId);
}
