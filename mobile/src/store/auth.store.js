import { create } from "zustand";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { clearToken, getToken, saveToken } from "../services/storage.service";

const TOKEN_KEY = "token";
const FIRST_LAUNCH_KEY = "firstLaunch";
const MIC_PERMISSION_KEY = "micPermissionGranted";
const POST_AUTH_SETUP_KEY = "postAuthSetupCompleted";
const NOTIFICATION_PERMISSION_KEY = "notificationPermissionStatus";
const SPLASH_DELAY_MS = 700;

function delay(ms) {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

export const useAuthStore = create((set) => ({
  isAuthenticated: false,
  isFirstLaunch: true,
  isLoading: true,
  token: null,
  phone: "",
  isMicPermissionGranted: false,
  isPostAuthSetupCompleted: false,
  notificationPermissionStatus: "unknown",
  initialize: async () => {
    try {
      const [secureToken, asyncToken, firstLaunch, micPermission, postAuthSetup, notificationPermission] = await Promise.all([
        getToken(),
        AsyncStorage.getItem(TOKEN_KEY),
        AsyncStorage.getItem(FIRST_LAUNCH_KEY),
        AsyncStorage.getItem(MIC_PERMISSION_KEY),
        AsyncStorage.getItem(POST_AUTH_SETUP_KEY),
        AsyncStorage.getItem(NOTIFICATION_PERMISSION_KEY)
      ]);
      const token = secureToken || asyncToken || null;

      if (token && !secureToken) {
        await saveToken(token);
      }

      set({
        token,
        isAuthenticated: Boolean(token),
        isFirstLaunch: firstLaunch === null,
        isMicPermissionGranted: micPermission === "true",
        isPostAuthSetupCompleted: postAuthSetup === "true",
        notificationPermissionStatus: notificationPermission || "unknown",
        isLoading: false
      });
    } catch (error) {
      set({ isLoading: false });
    }
  },
  completeOnboarding: async () => {
    await AsyncStorage.setItem(FIRST_LAUNCH_KEY, "false");
    set({ isFirstLaunch: false });
  },
  login: async (token) => {
    set({ isLoading: true });
    await Promise.all([saveToken(token), AsyncStorage.setItem(TOKEN_KEY, token), AsyncStorage.setItem(FIRST_LAUNCH_KEY, "false")]);
    await delay(SPLASH_DELAY_MS);
    set({
      token,
      isAuthenticated: true,
      isFirstLaunch: false,
      isLoading: false
    });
  },
  setPhone: (phone) => set({ phone }),
  setMicPermissionGranted: async (granted) => {
    await AsyncStorage.setItem(MIC_PERMISSION_KEY, String(Boolean(granted)));
    set({ isMicPermissionGranted: Boolean(granted) });
  },
  setNotificationPermissionStatus: async (status) => {
    await AsyncStorage.setItem(NOTIFICATION_PERMISSION_KEY, status || "unknown");
    set({ notificationPermissionStatus: status || "unknown" });
  },
  completePostAuthSetup: async () => {
    await AsyncStorage.setItem(POST_AUTH_SETUP_KEY, "true");
    set({ isPostAuthSetupCompleted: true });
  },
  setToken: (token) => set({ token, isAuthenticated: Boolean(token) }),
  logout: async () => {
    set({ isLoading: true });
    await Promise.all([
      clearToken(),
      AsyncStorage.removeItem(TOKEN_KEY),
      AsyncStorage.removeItem(MIC_PERMISSION_KEY),
      AsyncStorage.removeItem(POST_AUTH_SETUP_KEY),
      AsyncStorage.removeItem(NOTIFICATION_PERMISSION_KEY)
    ]);
    await delay(SPLASH_DELAY_MS);
    set({
      token: null,
      isAuthenticated: false,
      phone: "",
      isMicPermissionGranted: false,
      isPostAuthSetupCompleted: false,
      notificationPermissionStatus: "unknown",
      isLoading: false
    });
  }
}));
