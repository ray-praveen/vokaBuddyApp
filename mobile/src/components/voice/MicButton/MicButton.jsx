import { Pressable, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { colors } from "../../../theme";

export default function MicButton({ onPress, active }) {
  return (
    <Pressable onPress={onPress} style={[styles.button, active && styles.active]}>
      <Ionicons name={active ? "stop" : "mic"} size={42} color={colors.surface} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  active: {
    backgroundColor: colors.danger
  },
  button: {
    alignItems: "center",
    backgroundColor: colors.primary,
    borderRadius: 48,
    height: 96,
    justifyContent: "center",
    width: 96
  }
});

