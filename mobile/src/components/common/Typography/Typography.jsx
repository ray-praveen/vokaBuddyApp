import { StyleSheet, Text } from "react-native";
import { colors, typography } from "../../../theme";

export function Title({ children, style }) {
  return <Text style={[styles.title, style]}>{children}</Text>;
}

export function Body({ children, style }) {
  return <Text style={[styles.body, style]}>{children}</Text>;
}

const styles = StyleSheet.create({
  title: {
    color: colors.text,
    fontSize: typography.title,
    fontWeight: "800"
  },
  body: {
    color: colors.muted,
    fontSize: typography.body,
    lineHeight: 24
  }
});

