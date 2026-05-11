import { useCallback, useEffect, useRef, useState } from "react";
import { ActivityIndicator, Animated, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import ScreenWrapper from "../../../components/layout/ScreenWrapper/ScreenWrapper";
import MicButton from "../../../components/voice/MicButton/MicButton";
import { useUserStore } from "../../../store";
import { getProfile } from "../../../services/user.service";
import { apiClient } from "../../../services/api/client";
import { endpoints } from "../../../services/api/endpoints";
import { MODES } from "../../../utils/constants";

const MODE_HOME_THEME = {
  bedtime: {
    heroGradient: ["#6366F1", "#4F46E5"],
    badgeColor: "#4F46E5",
    heroTitle: "Ready for calm bedtime stories?",
    heroSubtitle: "Soft, cozy stories with gentle questions before sleep.",
    cta: "Start Bedtime Story"
  },
  story: {
    heroGradient: ["#2D6DF5", "#1E4ED8"],
    badgeColor: "#2563EB",
    heroTitle: "Ready for a magic chat?",
    heroSubtitle: "Tap the mic and let your imagination run wild with VoxaBuddy.",
    cta: "Start Voice Adventure"
  },
  study: {
    heroGradient: ["#0EA5E9", "#0284C7"],
    badgeColor: "#0369A1",
    heroTitle: "Ready for fun learning?",
    heroSubtitle: "Simple explanations, mini quizzes, and curious questions.",
    cta: "Start Study Chat"
  }
};

export default function HomeScreen({ navigation }) {
  const childName = useUserStore((state) => state.childName) || "Explorer";
  const preferredMode = useUserStore((state) => state.preferredMode);
  const isPremium = useUserStore((state) => state.isPremium);
  const setChildName = useUserStore((state) => state.setChildName);
  const setPreferredMode = useUserStore((state) => state.setPreferredMode);
  const [isLoading, setIsLoading] = useState(false);
  const [backendError, setBackendError] = useState("");
  const [availableModes, setAvailableModes] = useState(MODES);
  const fadeIn = useRef(new Animated.Value(0)).current;
  const slideUp = useRef(new Animated.Value(18)).current;
  const micPulse = useRef(new Animated.Value(0)).current;

  const modeLabel = availableModes.find((mode) => mode.id === preferredMode)?.label || "Story";
  const modeTheme = MODE_HOME_THEME[preferredMode] || MODE_HOME_THEME.story;

  const hydrateHome = useCallback(async () => {
    setIsLoading(true);
    setBackendError("");
    try {
      const [profileResponse, modesResponse] = await Promise.all([getProfile(), apiClient.get(endpoints.modes)]);
      if (profileResponse?.childName) {
        setChildName(profileResponse.childName);
      }
      if (profileResponse?.preferredMode) {
        setPreferredMode(profileResponse.preferredMode);
      }
      if (modesResponse?.data?.modes?.length) {
        setAvailableModes(modesResponse.data.modes);
      }
    } catch (error) {
      const offlineMessage = !error?.response ? "Backend is unreachable. Please start backend server." : "";
      setBackendError(offlineMessage || error?.response?.data?.error || "Could not sync home data.");
    } finally {
      setIsLoading(false);
    }
  }, [setChildName, setPreferredMode]);

  useFocusEffect(
    useCallback(() => {
      hydrateHome();
    }, [hydrateHome])
  );

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeIn, {
        toValue: 1,
        duration: 420,
        useNativeDriver: true
      }),
      Animated.timing(slideUp, {
        toValue: 0,
        duration: 420,
        useNativeDriver: true
      })
    ]).start();
  }, [fadeIn, slideUp]);

  useEffect(() => {
    const pulseLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(micPulse, {
          toValue: 1,
          duration: 1600,
          useNativeDriver: true
        }),
        Animated.timing(micPulse, {
          toValue: 0,
          duration: 1600,
          useNativeDriver: true
        })
      ])
    );
    pulseLoop.start();
    return () => pulseLoop.stop();
  }, [micPulse]);

  const pulseScale = micPulse.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 1.06]
  });
  const pulseOpacity = micPulse.interpolate({
    inputRange: [0, 1],
    outputRange: [0.1, 0.24]
  });

  return (
    <ScreenWrapper style={styles.wrapper}>
      <Animated.View style={[styles.shell, { opacity: fadeIn, transform: [{ translateY: slideUp }] }]}>
        <View style={styles.header}>
          <View>
            <Text style={styles.welcome}>Welcome back, little star</Text>
            <Text style={styles.title}>Hey, {childName}</Text>
          </View>
          <Pressable style={styles.iconButton} onPress={() => navigation.navigate("Settings")}>
            <Ionicons name="settings-outline" size={20} color="#1E40AF" />
          </Pressable>
        </View>

        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
          <LinearGradient colors={modeTheme.heroGradient} start={{ x: 0.2, y: 0 }} end={{ x: 0.8, y: 1 }} style={styles.heroCard}>
            <View style={styles.heroBadge}>
              <Ionicons name="planet-outline" size={20} color={modeTheme.badgeColor} />
            </View>
            <Text style={styles.heroTitle}>{modeTheme.heroTitle}</Text>
            <Text style={styles.heroSubtitle}>{modeTheme.heroSubtitle}</Text>
            <Pressable style={styles.playButton} onPress={() => navigation.navigate("Voice")}>
              <Ionicons name="mic" size={17} color="#FFFFFF" />
              <Text style={styles.playButtonText}>{modeTheme.cta}</Text>
            </Pressable>
          </LinearGradient>

          <View style={styles.quickCard}>
            <View>
              <Text style={styles.modeLabel}>Current mode: {modeLabel}</Text>
              <Text style={styles.modeDescription}>Switch story style anytime</Text>
            </View>
            <Pressable onPress={() => navigation.navigate("ModeSelection")} style={styles.modePill}>
              <Text style={styles.modePillText}>Switch</Text>
            </Pressable>
          </View>
          {!isPremium ? (
            <Pressable style={styles.premiumCard} onPress={() => navigation.navigate("Paywall")}>
              <Ionicons name="diamond-outline" size={18} color="#4F46E5" />
              <Text style={styles.premiumCardText}>Go Premium for unlimited stories</Text>
            </Pressable>
          ) : null}

          <View style={styles.micWrap}>
            <Animated.View style={[styles.micPulse, { opacity: pulseOpacity, transform: [{ scale: pulseScale }] }]} />
            <MicButton onPress={() => navigation.navigate("Voice")} />
            <Text style={styles.micCaption}>Tap mic to start a fun voice chat</Text>
          </View>

          <View style={styles.bottomGrid}>
            <Pressable style={styles.featureCard} onPress={() => navigation.navigate("ModeSelection")}>
              <View style={styles.featureIconWrap}>
                <Ionicons name="library-outline" size={18} color="#2563EB" />
              </View>
              <Text style={styles.featureTitle}>Story Modes</Text>
              <Text style={styles.featureText}>Bedtime, Story, Study</Text>
            </Pressable>
            <Pressable style={styles.featureCard} onPress={() => navigation.navigate("Voice")}>
              <View style={styles.featureIconWrap}>
                <Ionicons name="rocket-outline" size={18} color="#2563EB" />
              </View>
              <Text style={styles.featureTitle}>Start Adventure</Text>
              <Text style={styles.featureText}>Jump into your next voice story</Text>
            </Pressable>
          </View>

          {isLoading ? <ActivityIndicator color="#2563EB" style={styles.loader} /> : null}
          {!!backendError && <Text style={styles.error}>{backendError}</Text>}
        </ScrollView>
      </Animated.View>
    </ScreenWrapper>
  );
}

const styles = StyleSheet.create({
  bottomGrid: {
    flexDirection: "row",
    gap: 10,
    marginTop: 16
  },
  content: {
    paddingBottom: 28
  },
  error: {
    color: "#B91C1C",
    fontSize: 13,
    fontWeight: "600",
    marginTop: 14,
    textAlign: "center"
  },
  featureCard: {
    backgroundColor: "#FFFFFF",
    borderColor: "#BFDBFE",
    borderRadius: 18,
    borderWidth: 1,
    flex: 1,
    padding: 14,
    shadowColor: "#2563EB",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 8
  },
  featureIconWrap: {
    alignItems: "center",
    backgroundColor: "#DBEAFE",
    borderRadius: 12,
    height: 28,
    justifyContent: "center",
    width: 28
  },
  featureText: {
    color: "#64748B",
    fontSize: 12,
    marginTop: 4
  },
  featureTitle: {
    color: "#111827",
    fontSize: 15,
    fontWeight: "800",
    marginTop: 10
  },
  header: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 16
  },
  heroBadge: {
    alignItems: "center",
    backgroundColor: "#DBEAFE",
    borderRadius: 24,
    height: 42,
    justifyContent: "center",
    marginBottom: 12,
    width: 42
  },
  heroCard: {
    borderRadius: 28,
    marginTop: 4,
    paddingHorizontal: 20,
    paddingVertical: 22,
    shadowColor: "#1D4ED8",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.16,
    shadowRadius: 12
  },
  heroSubtitle: {
    color: "rgba(239, 246, 255, 0.95)",
    fontSize: 15,
    lineHeight: 21,
    marginTop: 6
  },
  heroTitle: {
    color: "#FFFFFF",
    fontSize: 34,
    fontWeight: "800",
    lineHeight: 38
  },
  iconButton: {
    alignItems: "center",
    backgroundColor: "#DBEAFE",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#BFDBFE",
    height: 38,
    justifyContent: "center",
    width: 38
  },
  loader: {
    marginTop: 8
  },
  micCaption: {
    color: "#475569",
    fontSize: 13,
    fontWeight: "600",
    marginTop: 10
  },
  micPulse: {
    backgroundColor: "#2563EB",
    borderRadius: 52,
    height: 104,
    position: "absolute",
    width: 104
  },
  micWrap: {
    alignItems: "center",
    justifyContent: "center",
    marginTop: 22,
    minHeight: 136
  },
  modeDescription: {
    color: "#6B7280",
    fontSize: 13,
    marginTop: 4
  },
  modeLabel: {
    color: "#111827",
    fontSize: 17,
    fontWeight: "800"
  },
  modePill: {
    backgroundColor: "#1E40AF",
    borderRadius: 999,
    paddingHorizontal: 16,
    paddingVertical: 9
  },
  modePillText: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "700"
  },
  playButton: {
    alignItems: "center",
    backgroundColor: "rgba(255, 255, 255, 0.16)",
    borderColor: "rgba(255, 255, 255, 0.25)",
    borderRadius: 999,
    borderWidth: 1,
    flexDirection: "row",
    gap: 8,
    marginTop: 18,
    paddingHorizontal: 16,
    paddingVertical: 12,
    alignSelf: "flex-start"
  },
  playButtonText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "700"
  },
  premiumCard: {
    alignItems: "center",
    backgroundColor: "#F5F3FF",
    borderColor: "#C4B5FD",
    borderRadius: 16,
    borderWidth: 1,
    flexDirection: "row",
    gap: 8,
    justifyContent: "center",
    marginTop: 12,
    paddingHorizontal: 14,
    paddingVertical: 12
  },
  premiumCardText: {
    color: "#4F46E5",
    fontSize: 13,
    fontWeight: "800"
  },
  quickCard: {
    alignItems: "center",
    backgroundColor: "#F8FAFF",
    borderColor: "#BFDBFE",
    borderRadius: 20,
    borderWidth: 1,
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 14,
    paddingHorizontal: 16,
    paddingVertical: 14
  },
  shell: {
    flex: 1
  },
  title: {
    color: "#0F172A",
    fontSize: 34,
    fontWeight: "900"
  },
  welcome: {
    color: "#334155",
    fontSize: 14,
    fontWeight: "600"
  },
  wrapper: {
    backgroundColor: "#EAF2FF"
  }
});
