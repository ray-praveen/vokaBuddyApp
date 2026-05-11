import { Pressable, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { colors, spacing, typography } from "../../../theme";

export default function Header({ title, onBack, right }) {
  return (
    <View style={styles.container}>
      {onBack ? (
        <Pressable onPress={onBack} style={styles.iconButton}>
          <Ionicons name="chevron-back" size={24} color={colors.text} />
        </Pressable>
      ) : (
        <View style={styles.placeholder} />
      )}
      <Text style={styles.title}>{title}</Text>
      <View style={styles.placeholder}>{right}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: spacing.lg
  },
  iconButton: {
    alignItems: "center",
    backgroundColor: colors.surface,
    borderRadius: 16,
    height: 44,
    justifyContent: "center",
    width: 44
  },
  placeholder: {
    minWidth: 44
  },
  title: {
    color: colors.text,
    fontSize: typography.heading,
    fontWeight: "700"
  }
});

