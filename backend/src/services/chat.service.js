import { Conversation } from "../models/conversation.model.js";
import { isDbAvailable } from "../config/db.js";
import { generateKidSafeReply } from "./ai/ai.service.js";
import { getDailyFreeLimit, getSubscriptionStatusForUser, getUsageStatusForUser, incrementDailyUsage } from "./subscription.service.js";

const MAX_HISTORY_TURNS = 6;
const inMemorySessions = new Map();

function withTimeout(promise, timeoutMs) {
  return Promise.race([
    promise,
    new Promise((_, reject) => {
      setTimeout(() => reject(new Error("AI timeout")), timeoutMs);
    })
  ]);
}

function createSessionKey({ userId, sessionId }) {
  return `${userId || "guest"}:${sessionId}`;
}

async function readRecentHistory({ userId, sessionId }) {
  if (!sessionId) {
    return [];
  }

  const sessionKey = createSessionKey({ userId, sessionId });
  const memoryHistory = inMemorySessions.get(sessionKey);
  if (memoryHistory?.length) {
    return memoryHistory.slice(-MAX_HISTORY_TURNS);
  }

  if (!isDbAvailable()) {
    return [];
  }

  try {
    const persistedHistory = await Conversation.find({ userId, sessionId })
      .sort({ createdAt: 1 })
      .limit(MAX_HISTORY_TURNS)
      .lean();

    return persistedHistory.map((item) => ({
      message: item.message,
      response: item.response
    }));
  } catch (error) {
    return [];
  }
}

function saveToMemorySession({ userId, sessionId, message, response }) {
  if (!sessionId) {
    return;
  }

  const sessionKey = createSessionKey({ userId, sessionId });
  const existing = inMemorySessions.get(sessionKey) || [];
  existing.push({ message, response });
  inMemorySessions.set(sessionKey, existing.slice(-MAX_HISTORY_TURNS));
}

export async function createChatReply({ userId, message, mode, childName, sessionId }) {
  const subscription = await getSubscriptionStatusForUser(userId);
  const usage = await getUsageStatusForUser(userId);
  const freeLimit = getDailyFreeLimit();

  if (!subscription.isPremium && usage.dailyStoryCount >= freeLimit) {
    const error = new Error("Daily free limit reached. Upgrade to Premium for unlimited chats.");
    error.status = 402;
    error.code = "PREMIUM_REQUIRED";
    throw error;
  }

  const resolvedSessionId = subscription.isPremium ? sessionId || `${userId || "guest"}-${Date.now()}` : `${userId || "guest"}-${Date.now()}`;
  const storage = isDbAvailable() ? "database" : "memory";
  const history = subscription.isPremium ? await readRecentHistory({ userId, sessionId: resolvedSessionId }) : [];
  let reply = "Let's continue the story! What should happen next?";

  try {
    reply = await withTimeout(
      generateKidSafeReply({
        message,
        mode,
        childName,
        history
      }),
      8000
    );
  } catch (error) {
    // Keep fallback reply for timeout/provider failures.
  }

  if (subscription.isPremium) {
    saveToMemorySession({
      userId,
      sessionId: resolvedSessionId,
      message,
      response: reply
    });
  }

  if (storage === "database" && subscription.isPremium) {
    Conversation.create({
      userId,
      message,
      response: reply,
      mode,
      sessionId: resolvedSessionId
    }).catch(() => null);
  }

  const nextUsage = await incrementDailyUsage(userId);
  return {
    reply,
    sessionId: resolvedSessionId,
    storage,
    subscription: {
      isPremium: subscription.isPremium,
      freeLimit,
      dailyUsed: nextUsage.dailyStoryCount,
      dailyRemaining: subscription.isPremium ? null : Math.max(0, freeLimit - nextUsage.dailyStoryCount)
    }
  };
}

