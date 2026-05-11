import { env } from "../config/env.js";
import { User } from "../models/user.model.js";

const mockSubscription = new Map();
const mockUsage = new Map();

function getTodayKey() {
  return new Date().toISOString().slice(0, 10);
}

function isActivePremium(subscription) {
  if (!subscription?.isPremium) {
    return false;
  }
  if (!subscription?.expiryDate) {
    return true;
  }
  return new Date(subscription.expiryDate).getTime() > Date.now();
}

function normalizeSubscription(subscription) {
  const isPremium = isActivePremium(subscription);
  return {
    isPremium,
    plan: isPremium ? subscription?.plan || "monthly" : "free",
    expiryDate: subscription?.expiryDate || null,
    provider: subscription?.provider || "none"
  };
}

function normalizeUsage(usage = {}) {
  const today = getTodayKey();
  if (usage.dailyStoryDate !== today) {
    return { dailyStoryCount: 0, dailyStoryDate: today };
  }
  return {
    dailyStoryCount: usage.dailyStoryCount || 0,
    dailyStoryDate: usage.dailyStoryDate || today
  };
}

export async function getSubscriptionStatusForUser(userId) {
  const user = await User.findById(userId).lean().catch(() => null);
  if (user) {
    return normalizeSubscription(user.subscription);
  }
  return normalizeSubscription(mockSubscription.get(userId));
}

export async function getUsageStatusForUser(userId) {
  const user = await User.findById(userId).lean().catch(() => null);
  if (user) {
    return normalizeUsage(user.usage);
  }
  return normalizeUsage(mockUsage.get(userId));
}

export async function incrementDailyUsage(userId) {
  const today = getTodayKey();
  const user = await User.findById(userId).catch(() => null);
  if (user) {
    const normalized = normalizeUsage(user.usage || {});
    const nextUsage = {
      dailyStoryDate: today,
      dailyStoryCount: (normalized.dailyStoryCount || 0) + 1
    };
    user.usage = nextUsage;
    await user.save().catch(() => null);
    return nextUsage;
  }

  const current = normalizeUsage(mockUsage.get(userId) || {});
  const next = {
    dailyStoryDate: today,
    dailyStoryCount: (current.dailyStoryCount || 0) + 1
  };
  mockUsage.set(userId, next);
  return next;
}

export async function activatePremiumForUser({ userId, receipt, plan = "monthly", provider = "razorpay" }) {
  const expiryDate = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
  const payload = {
    isPremium: true,
    plan,
    provider,
    expiryDate,
    lastReceipt: receipt || ""
  };

  const user = await User.findById(userId).catch(() => null);
  if (user) {
    user.subscription = payload;
    await user.save().catch(() => null);
  } else {
    mockSubscription.set(userId, payload);
  }

  return normalizeSubscription(payload);
}

export function getDailyFreeLimit() {
  return Number(env.freeDailyStoryLimit || 5);
}
