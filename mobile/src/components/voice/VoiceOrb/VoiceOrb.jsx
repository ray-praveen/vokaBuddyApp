import { StyleSheet, Text, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";

const MODE_GRADIENTS = {
  bedtime: ["#6366F1", "#4F46E5"],
  story: ["#4F46E5", "#4338CA"],
  study: ["#0EA5E9", "#0284C7"]
};

const MODE_ACTIVE_GRADIENTS = {
  bedtime: ["#4338CA", "#3730A3"],
  story: ["#1E40AF", "#1D4ED8"],
  study: ["#0369A1", "#075985"]
};

export default function VoiceOrb({ state = "idle", mode = "story" }) {
  const label = {
    idle: "Tap",
    listening: "Listening",
    processing: "Thinking",
    speaking: "Speaking"
  }[state];

  const isActive = state !== "idle";
  const idleGradient = MODE_GRADIENTS[mode] || MODE_GRADIENTS.story;
  const activeGradient = MODE_ACTIVE_GRADIENTS[mode] || MODE_ACTIVE_GRADIENTS.story;
  return (
    <LinearGradient colors={isActive ? activeGradient : idleGradient} style={styles.orb}>
      <View style={styles.iconWrap}>
        <Ionicons name={state === "listening" ? "radio" : "mic"} size={24} color="#FFFFFF" />
      </View>
      <Text style={styles.text}>{label}</Text>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  iconWrap: {
    marginBottom: 8
  },
  orb: {
    alignItems: "center",
    borderRadius: 110,
    height: 220,
    justifyContent: "center",
    width: 220
  },
  text: {
    color: "#FFFFFF",
    fontSize: 23,
    fontWeight: "800"
  }
});

