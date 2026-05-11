import { useEffect, useState } from "react";
import { NavigationContainer } from "@react-navigation/native";
import SplashScreen from "../features/onboarding/screens/SplashScreen";
import OnboardingScreen from "../features/onboarding/screens/OnboardingScreen";
import AuthNavigator from "./AuthNavigator";
import MainNavigator from "./MainNavigator";
import { useAuthStore } from "../store/auth.store";
import { useUserStore } from "../store/user.store";
import { getProfile } from "../services/user.service";

const MIN_SPLASH_MS = 2800;

export default function RootNavigator() {
  const initialize = useAuthStore((state) => state.initialize);
  const isLoading = useAuthStore((state) => state.isLoading);
  const isFirstLaunch = useAuthStore((state) => state.isFirstLaunch);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const setChildName = useUserStore((state) => state.setChildName);
  const setPreferredMode = useUserStore((state) => state.setPreferredMode);
  const setPremiumStatus = useUserStore((state) => state.setPremiumStatus);
  const [hasShownSplash, setHasShownSplash] = useState(false);

  useEffect(() => {
    initialize();
  }, [initialize]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setHasShownSplash(true);
    }, MIN_SPLASH_MS);

    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    async function hydrateProfile() {
      if (!isAuthenticated) {
        return;
      }

      try {
        const profile = await getProfile();
        if (profile?.childName) {
          setChildName(profile.childName);
        }
        if (profile?.preferredMode) {
          setPreferredMode(profile.preferredMode);
        }
        setPremiumStatus({
          isPremium: profile?.isPremium,
          expiryDate: profile?.expiryDate
        });
      } catch (error) {
        // Use local defaults when profile API isn't available.
      }
    }

    hydrateProfile();
  }, [isAuthenticated, setChildName, setPreferredMode, setPremiumStatus]);

  if (isLoading || !hasShownSplash) {
    return <SplashScreen />;
  }

  return (
    <NavigationContainer>
      {isFirstLaunch ? (
        <OnboardingScreen />
      ) : isAuthenticated ? (
        <MainNavigator />
      ) : (
        <AuthNavigator />
      )}
    </NavigationContainer>
  );
}
