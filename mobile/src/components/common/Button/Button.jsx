import { Pressable, StyleSheet, Text } from "react-native";
import { colors, spacing } from "../../../theme";

export default function Button({ title, onPress, disabled, variant = "primary", style }) {
  return (
    <Pressable
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.base,
        variant === "secondary" && styles.secondary,
        disabled && styles.disabled,
        pressed && !disabled && styles.pressed,
        style
      ]}
    >
      <Text style={[styles.text, variant === "secondary" && styles.secondaryText]}>{title}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    alignItems: "center",
    backgroundColor: colors.primary,
    borderRadius: 18,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md
  },
  disabled: {
    opacity: 0.45
  },
  pressed: {
    transform: [{ scale: 0.98 }]
  },
  secondary: {
    backgroundColor: colors.surface,
    borderColor: "#E5E7EB",
    borderWidth: 1
  },
  text: {
    color: colors.surface,
    fontSize: 16,
    fontWeight: "700"
  },
  secondaryText: {
    color: colors.text
  }
});

