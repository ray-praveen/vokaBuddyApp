import { Pressable, StyleSheet, Text } from "react-native";
import Header from "../../../components/layout/Header/Header";
import ScreenWrapper from "../../../components/layout/ScreenWrapper/ScreenWrapper";
import { useUserStore } from "../../../store";
import { updateProfile } from "../../../services/user.service";
import { colors, spacing } from "../../../theme";
import { MODES } from "../../../utils/constants";

export default function ModeSelectionScreen({ navigation }) {
  const setPreferredMode = useUserStore((state) => state.setPreferredMode);

  async function selectMode(mode) {
    setPreferredMode(mode);
    try {
      await updateProfile({ preferredMode: mode });
    } catch (error) {
      // Keep local preference when backend sync fails.
    }
    navigation.navigate("Home");
  }

  return (
    <ScreenWrapper>
      <Header title="Choose Mode" onBack={() => navigation.goBack()} />
      {MODES.map((mode) => (
        <Pressable key={mode.id} onPress={() => selectMode(mode.id)} style={styles.card}>
          <Text style={styles.label}>{mode.label}</Text>
          <Text style={styles.description}>{mode.description}</Text>
        </Pressable>
      ))}
    </ScreenWrapper>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: 18,
    marginBottom: spacing.md,
    padding: spacing.lg
  },
  description: {
    color: colors.muted,
    marginTop: 6
  },
  label: {
    color: colors.text,
    fontSize: 22,
    fontWeight: "800"
  }
});
