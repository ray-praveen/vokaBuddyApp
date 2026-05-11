import { StyleSheet, View } from "react-native";
import { colors } from "../../../theme";

export default function WaveAnimation() {
  return (
    <View style={styles.container}>
      {[18, 34, 54, 34, 18].map((height, index) => (
        <View key={index} style={[styles.bar, { height }]} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    backgroundColor: colors.primary,
    borderRadius: 8,
    width: 8
  },
  container: {
    alignItems: "center",
    flexDirection: "row",
    gap: 6,
    justifyContent: "center"
  }
});

