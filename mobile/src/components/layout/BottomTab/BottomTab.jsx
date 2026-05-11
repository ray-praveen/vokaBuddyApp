import { StyleSheet, Text, View } from "react-native";
import { colors, spacing } from "../../../theme";

export default function BottomTab() {
  return (
    <View style={styles.container}>
      <Text style={styles.text}>VoxaBuddy</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    borderTopColor: "#E5E7EB",
    borderTopWidth: 1,
    padding: spacing.md
  },
  text: {
    color: colors.muted
  }
});

