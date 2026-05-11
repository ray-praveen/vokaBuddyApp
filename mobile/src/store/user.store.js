import { create } from "zustand";

export const useUserStore = create((set) => ({
  childName: "",
  preferredMode: "story",
  voiceOutputEnabled: true,
  isPremium: false,
  premiumExpiryDate: "",
  setChildName: (childName) => set({ childName }),
  setPreferredMode: (preferredMode) => set({ preferredMode }),
  setVoiceOutputEnabled: (voiceOutputEnabled) => set({ voiceOutputEnabled }),
  setPremiumStatus: ({ isPremium, expiryDate }) =>
    set({
      isPremium: Boolean(isPremium),
      premiumExpiryDate: expiryDate || ""
    })
}));

