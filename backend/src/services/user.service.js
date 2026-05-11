import { User } from "../models/user.model.js";
import { getSubscriptionStatusForUser } from "./subscription.service.js";

const mockProfiles = new Map();

export async function getProfile(userId) {
  const mockProfile = mockProfiles.get(userId);
  if (mockProfile) {
    const subscription = await getSubscriptionStatusForUser(userId);
    return { ...mockProfile, ...subscription };
  }

  const user = await User.findById(userId).catch(() => null);
  const subscription = await getSubscriptionStatusForUser(userId);
  if (!user) {
    return { id: userId, childName: "", preferredMode: "story", ...subscription };
  }
  return {
    id: user.id,
    childName: user.childName || "",
    preferredMode: user.preferredMode || "story",
    ...subscription
  };
}

export async function updateProfile(userId, payload) {
  const nextProfile = {
    id: userId,
    childName: payload.childName || "",
    preferredMode: payload.preferredMode || "story"
  };

  const user = await User.findByIdAndUpdate(userId, payload, {
    new: true,
    upsert: false
  }).catch(() => null);

  const subscription = await getSubscriptionStatusForUser(userId);
  if (!user) {
    mockProfiles.set(userId, nextProfile);
    return { ...nextProfile, ...subscription };
  }

  return {
    id: user.id,
    childName: user.childName || "",
    preferredMode: user.preferredMode || "story",
    ...subscription
  };
}

export async function getSubscription(userId) {
  return getSubscriptionStatusForUser(userId);
}

