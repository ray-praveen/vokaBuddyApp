import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import ScreenWrapper from "../../../components/layout/ScreenWrapper/ScreenWrapper";
import Button from "../../../components/common/Button/Button";
import Input from "../../../components/common/Input/Input";
import { Body, Title } from "../../../components/common/Typography/Typography";
import { useUserStore } from "../../../store";
import { useAuthStore } from "../../../store/auth.store";
import { updateProfile } from "../../../services/user.service";
import { MODES } from "../../../utils/constants";
import { colors, spacing } from "../../../theme";

export default function BasicSetupScreen({ navigation }) {
  const [name, setName] = useState("");
  const [selectedMode, setSelectedMode] = useState("story");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const setChildName = useUserStore((state) => state.setChildName);
  const setPreferredMode = useUserStore((state) => state.setPreferredMode);
  const completePostAuthSetup = useAuthStore((state) => state.completePostAuthSetup);

  async function completeSetup() {
    if (!name.trim()) {
      return;
    }

    setIsSubmitting(true);
    setError("");
    try {
      await updateProfile({
        childName: name.trim(),
        preferredMode: selectedMode
      });
      setChildName(name.trim());
      setPreferredMode(selectedMode);
      await completePostAuthSetup();
      navigation.reset({
        index: 0,
        routes: [{ name: "Home" }]
      });
    } catch (requestError) {
      setError(requestError?.response?.data?.error || "Could not save setup. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <ScreenWrapper>
      <Title>What should I call you?</Title>
      <Body>Add your child name and pick a default mode. You can change these anytime in settings.</Body>
      <Input placeholder="Child name" value={name} onChangeText={setName} />
      <View style={styles.modes}>
        {MODES.map((mode) => (
          <Pressable
            key={mode.id}
            onPress={() => setSelectedMode(mode.id)}
            style={[styles.modeCard, selectedMode === mode.id && styles.modeCardSelected]}
          >
            <Text style={styles.modeTitle}>{mode.label}</Text>
            <Text style={styles.modeDescription}>{mode.description}</Text>
          </Pressable>
        ))}
      </View>
      {!!error && <Body>{error}</Body>}
      <Button
        disabled={!name.trim() || isSubmitting}
        title={isSubmitting ? "Saving..." : "Continue"}
        onPress={completeSetup}
      />
    </ScreenWrapper>
  );
}

const styles = StyleSheet.create({
  modeCard: {
    backgroundColor: colors.surface,
    borderColor: "transparent",
    borderRadius: 14,
    borderWidth: 2,
    marginBottom: spacing.sm,
    padding: spacing.md
  },
  modeCardSelected: {
    borderColor: "#4F46E5"
  },
  modeDescription: {
    color: colors.muted,
    marginTop: 4
  },
  modeTitle: {
    color: colors.text,
    fontSize: 16,
    fontWeight: "800"
  },
  modes: {
    marginVertical: spacing.md
  }
});
