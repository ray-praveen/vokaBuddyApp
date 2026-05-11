import { useMemo } from "react";
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import Header from "../../../components/layout/Header/Header";
import ScreenWrapper from "../../../components/layout/ScreenWrapper/ScreenWrapper";
import VoiceOrb from "../../../components/voice/VoiceOrb/VoiceOrb";
import WaveAnimation from "../../../components/voice/WaveAnimation/WaveAnimation";
import { useVoice } from "../hooks/useVoice";

const MODE_THEME = {
  bedtime: {
    heroGradient: ["#6366F1", "#4F46E5"],
    badgeBg: "#E0E7FF",
    badgeIconColor: "#4F46E5",
    title: "Quiet bedtime stories",
    subtitle: "Gentle, cozy stories to help kids relax and sleep well.",
    statusColor: "#3730A3",
    chipBg: "#EEF2FF"
  },
  story: {
    heroGradient: ["#2D6DF5", "#1E4ED8"],
    badgeBg: "#DBEAFE",
    badgeIconColor: "#2563EB",
    title: "Let's talk and imagine",
    subtitle: "Tap the circle and VoxaBuddy will chat with you.",
    statusColor: "#1E3A8A",
    chipBg: "#E0ECFF"
  },
  study: {
    heroGradient: ["#0EA5E9", "#0284C7"],
    badgeBg: "#DBF4FF",
    badgeIconColor: "#0369A1",
    title: "Fun study buddy",
    subtitle: "Learn with simple answers, examples, and tiny quizzes.",
    statusColor: "#0C4A6E",
    chipBg: "#E0F7FF"
  }
};

const MODE_PROMPTS = {
  bedtime: ["Tell a sleepy forest story", "Can we do a moon story?", "Add a calm animal friend"],
  story: ["Continue the adventure", "Add a dragon friend", "What happens next?"],
  study: ["Explain planets simply", "Ask me a math quiz", "Teach me with an example"]
};

export default function VoiceScreen({ navigation }) {
  const {
    state,
    transcript,
    partialTranscript,
    waveformLevels,
    reply,
    storageMode,
    inputMode,
    premiumRequired,
    usageInfo,
    preferredMode,
    startConversation
  } = useVoice();
  const isBusy = state !== "idle";
  const theme = MODE_THEME[preferredMode] || MODE_THEME.story;
  const prompts = MODE_PROMPTS[preferredMode] || MODE_PROMPTS.story;
  const statusLabel = useMemo(() => {
    if (state === "listening") {
      return "Listening...";
    }
    if (state === "processing") {
      return "Thinking...";
    }
    if (state === "speaking") {
      return "Speaking...";
    }
    return "Tap to Talk";
  }, [state]);

  return (
    <ScreenWrapper style={styles.wrapper}>
      <Header title="Voice Chat" onBack={() => navigation.goBack()} />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        <LinearGradient colors={theme.heroGradient} start={{ x: 0.2, y: 0 }} end={{ x: 0.8, y: 1 }} style={styles.heroCard}>
          <View style={[styles.heroBadge, { backgroundColor: theme.badgeBg }]}>
            <Ionicons name="mic" size={20} color={theme.badgeIconColor} />
          </View>
          <Text style={styles.heroTitle}>{theme.title}</Text>
          <Text style={styles.heroSubtitle}>{theme.subtitle}</Text>
        </LinearGradient>

        <View style={styles.center}>
          <Pressable
            onPress={startConversation}
            disabled={isBusy}
            style={({ pressed }) => [styles.orbButton, pressed && !isBusy && styles.orbPressed, isBusy && styles.orbDisabled]}
          >
            <VoiceOrb state={state} mode={preferredMode} />
          </Pressable>
          {state === "listening" && <WaveAnimation />}
          {state === "listening" && waveformLevels.length ? (
            <View style={styles.waveformRow}>
              {waveformLevels.map((level, index) => (
                <View key={`${index}-${level}`} style={[styles.waveBar, { height: 8 + level * 20 }]} />
              ))}
            </View>
          ) : null}
          {state === "processing" ? <ActivityIndicator color={theme.statusColor} style={styles.loader} /> : null}
          <Text style={[styles.statusText, { color: theme.statusColor }]}>{statusLabel}</Text>
          {!!partialTranscript ? <Text style={styles.partialTranscript}>{partialTranscript}</Text> : null}
          {inputMode === "text-fallback" ? (
            <Text style={styles.inputFallbackNotice}>Voice unavailable. Using quick text mode.</Text>
          ) : null}
          {storageMode === "memory" ? (
            <Text style={styles.fallbackNotice}>Offline memory mode: chats are working, but history is temporary.</Text>
          ) : null}
          {usageInfo?.dailyRemaining !== null && usageInfo?.dailyRemaining !== undefined ? (
            <Text style={styles.usageNotice}>Free chats left today: {usageInfo.dailyRemaining}</Text>
          ) : null}
          {premiumRequired ? (
            <Pressable style={styles.premiumButton} onPress={() => navigation.navigate("Paywall")}>
              <Text style={styles.premiumButtonText}>Go Premium</Text>
            </Pressable>
          ) : null}
        </View>

        <View style={styles.promptRow}>
          {prompts.map((prompt) => (
            <Pressable
              key={prompt}
              onPress={() => startConversation(prompt)}
              disabled={isBusy}
              style={({ pressed }) => [
                styles.promptChip,
                { backgroundColor: theme.chipBg },
                pressed && !isBusy && styles.promptChipPressed,
                isBusy && styles.promptChipDisabled
              ]}
            >
              <Text style={styles.promptChipText}>{prompt}</Text>
            </Pressable>
          ))}
        </View>

        {!!transcript && <Text style={styles.bubble}>You: {transcript}</Text>}
        {!!reply && <Text style={styles.reply}>VoxaBuddy: {reply}</Text>}
      </ScrollView>
    </ScreenWrapper>
  );
}

const styles = StyleSheet.create({
  bubble: {
    backgroundColor: "#DBEAFE",
    borderRadius: 16,
    color: "#0F172A",
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 10,
    padding: 14
  },
  center: {
    alignItems: "center",
    marginTop: 22
  },
  content: {
    paddingBottom: 24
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
    marginTop: 6,
    paddingHorizontal: 20,
    paddingVertical: 20
  },
  heroSubtitle: {
    color: "rgba(239, 246, 255, 0.95)",
    fontSize: 14,
    lineHeight: 20,
    marginTop: 6
  },
  inputFallbackNotice: {
    backgroundColor: "#E0F2FE",
    borderColor: "#0EA5E9",
    borderRadius: 12,
    borderWidth: 1,
    color: "#0C4A6E",
    fontSize: 12,
    fontWeight: "600",
    marginTop: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
    textAlign: "center"
  },
  fallbackNotice: {
    backgroundColor: "#FEF3C7",
    borderColor: "#F59E0B",
    borderRadius: 12,
    borderWidth: 1,
    color: "#92400E",
    fontSize: 12,
    fontWeight: "600",
    marginTop: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
    textAlign: "center"
  },
  heroTitle: {
    color: "#FFFFFF",
    fontSize: 30,
    fontWeight: "800",
    lineHeight: 34
  },
  loader: {
    marginTop: 12
  },
  orbButton: {
    borderRadius: 999,
    marginTop: 2
  },
  orbDisabled: {
    opacity: 0.9
  },
  orbPressed: {
    transform: [{ scale: 0.98 }]
  },
  partialTranscript: {
    color: "#1E3A8A",
    fontSize: 12,
    fontWeight: "600",
    marginTop: 8
  },
  promptChip: {
    borderRadius: 14,
    marginBottom: 8,
    paddingHorizontal: 12,
    paddingVertical: 10
  },
  promptChipDisabled: {
    opacity: 0.5
  },
  promptChipPressed: {
    transform: [{ scale: 0.98 }]
  },
  promptChipText: {
    color: "#1E293B",
    fontSize: 13,
    fontWeight: "600"
  },
  promptRow: {
    marginTop: 14
  },
  reply: {
    backgroundColor: "#EFF6FF",
    borderRadius: 16,
    color: "#0F172A",
    fontSize: 14,
    lineHeight: 20,
    padding: 14
  },
  statusText: {
    color: "#1E3A8A",
    fontSize: 15,
    fontWeight: "700",
    marginTop: 12
  },
  premiumButton: {
    backgroundColor: "#4F46E5",
    borderRadius: 999,
    marginTop: 10,
    paddingHorizontal: 16,
    paddingVertical: 10
  },
  premiumButtonText: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "800"
  },
  usageNotice: {
    color: "#334155",
    fontSize: 12,
    fontWeight: "700",
    marginTop: 8
  },
  waveBar: {
    backgroundColor: "#60A5FA",
    borderRadius: 999,
    width: 4
  },
  waveformRow: {
    alignItems: "flex-end",
    flexDirection: "row",
    gap: 3,
    height: 28,
    marginTop: 8
  },
  wrapper: {
    backgroundColor: "#DBEAFE"
  }
});
