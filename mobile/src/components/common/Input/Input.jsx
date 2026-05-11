import { StyleSheet, TextInput } from "react-native";
import { colors, spacing } from "../../../theme";

export default function Input(props) {
  return <TextInput placeholderTextColor={colors.muted} style={styles.input} {...props} />;
}

const styles = StyleSheet.create({
  input: {
    backgroundColor: colors.surface,
    borderColor: "#E5E7EB",
    borderRadius: 18,
    borderWidth: 1,
    color: colors.text,
    fontSize: 18,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md
  }
});

