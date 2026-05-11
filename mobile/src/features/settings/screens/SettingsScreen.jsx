import { Linking, Pressable, ScrollView, StyleSheet, Switch, Text, View } from "react-native";
import { useState } from "react";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import Header from "../../../components/layout/Header/Header";
import ScreenWrapper from "../../../components/layout/ScreenWrapper/ScreenWrapper";
import Input from "../../../components/common/Input/Input";
import Button from "../../../components/common/Button/Button";
import { useAuthStore, useUserStore } from "../../../store";
import { updateProfile } from "../../../services/user.service";
import { MODES } from "../../../utils/constants";

export default function SettingsScreen({ navigation }) {
  const childName = useUserStore((state) => state.childName);
  const setChildName = useUserStore((state) => state.setChildName);
  const preferredMode = useUserStore((state) => state.preferredMode);
  const setPreferredMode = useUserStore((state) => state.setPreferredMode);
  const voiceOutputEnabled = useUserStore((state) => state.voiceOutputEnabled);
  const setVoiceOutputEnabled = useUserStore((state) => state.setVoiceOutputEnabled);
  const notificationPermissionStatus = useAuthStore((state) => state.notificationPermissionStatus);
  const setNotificationPermissionStatus = useAuthStore((state) => state.setNotificationPermissionStatus);
  const logout = useAuthStore((state) => state.logout);
  const isPremium = useUserStore((state) => state.isPremium);
  const [name, setName] = useState(childName);
  const [mode, setMode] = useState(preferredMode);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");
  const [showEditProfile, setShowEditProfile] = useState(false);

  const notificationsEnabled = notificationPermissionStatus === "granted";

  async function save() {
    if (!name.trim()) {
      return;
    }

    setIsSaving(true);
    setError("");
    try {
      await updateProfile({
        childName: name.trim(),
        preferredMode: mode
      });
      setChildName(name.trim());
      setPreferredMode(mode);
      navigation.goBack();
    } catch (requestError) {
      setError(requestError?.response?.data?.error || "Could not save profile. Try again.");
    } finally {
      setIsSaving(false);
    }
  }

  async function toggleNotifications(nextValue) {
    let notificationsModule = null;
    try {
      notificationsModule = require("expo-notifications");
    } catch (moduleError) {
      notificationsModule = null;
    }

    if (!nextValue) {
      await setNotificationPermissionStatus("skipped");
      return;
    }

    if (!notificationsModule?.requestPermissionsAsync) {
      await setNotificationPermissionStatus("unavailable");
      return;
    }

    const permission = await notificationsModule.requestPermissionsAsync();
    await setNotificationPermissionStatus(permission.status || "undetermined");
  }

  function openSupport() {
    Linking.openURL("mailto:support@voxabuddy.app").catch(() => null);
  }

  return (
    <ScreenWrapper style={styles.wrapper}>
      <Header title="Settings" onBack={() => navigation.goBack()} />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        <LinearGradient colors={["#4F46E5", "#7C3AED"]} style={styles.profileCard}>
          <View style={styles.avatar}>
            <Ionicons name="person" size={24} color="#4338CA" />
          </View>
          <View>
            <Text style={styles.profileName}>{name?.trim() || childName || "Young Explorer"}</Text>
            <Text style={styles.profileMeta}>Young Explorer</Text>
          </View>
        </LinearGradient>

        <Text style={styles.sectionHeader}>ACCOUNT</Text>
        <View style={styles.groupCard}>
          {!isPremium ? (
            <>
              <Pressable style={styles.rowButton} onPress={() => navigation.navigate("Paywall")}>
                <View style={[styles.rowIcon, { backgroundColor: "#EEF2FF" }]}>
                  <Ionicons name="diamond-outline" size={18} color="#4F46E5" />
                </View>
                <Text style={styles.rowLabel}>Upgrade to Premium</Text>
                <Ionicons name="chevron-forward" size={18} color="#94A3B8" />
              </Pressable>
              <View style={styles.rowDivider} />
            </>
          ) : null}
          <Pressable style={styles.rowButton} onPress={() => setShowEditProfile((prev) => !prev)}>
            <View style={[styles.rowIcon, { backgroundColor: "#EEF2FF" }]}>
              <Ionicons name="person-outline" size={18} color="#4F46E5" />
            </View>
            <Text style={styles.rowLabel}>Edit Profile</Text>
            <Ionicons name="chevron-forward" size={18} color="#94A3B8" />
          </Pressable>
          {showEditProfile ? (
            <View style={styles.editPanel}>
              <Input placeholder="Child name" value={name} onChangeText={setName} />
              <Text style={styles.modeTitle}>Preferred Mode</Text>
              <View style={styles.modeRow}>
                {MODES.map((entry) => (
                  <Pressable
                    key={entry.id}
                    style={[styles.modePill, mode === entry.id && styles.modePillActive]}
                    onPress={() => setMode(entry.id)}
                  >
                    <Text style={[styles.modePillText, mode === entry.id && styles.modePillTextActive]}>{entry.label}</Text>
                  </Pressable>
                ))}
              </View>
              {!!error && <Text style={styles.error}>{error}</Text>}
              <Button title={isSaving ? "Saving..." : "Save Changes"} disabled={!name.trim() || isSaving} onPress={save} />
            </View>
          ) : null}
        </View>

        <Text style={styles.sectionHeader}>PREFERENCES</Text>
        <View style={styles.groupCard}>
          <View style={styles.toggleRow}>
            <View style={[styles.rowIcon, { backgroundColor: "#F5F3FF" }]}>
              <Ionicons name="notifications-outline" size={18} color="#7C3AED" />
            </View>
            <View style={styles.toggleBody}>
              <Text style={styles.rowLabel}>Notifications</Text>
              <Text style={styles.rowHint}>
                {notificationsEnabled ? "Enabled for reminders" : "Get reminded for stories"}
              </Text>
            </View>
            <Switch value={notificationsEnabled} onValueChange={toggleNotifications} />
          </View>
          <View style={styles.rowDivider} />
          <View style={styles.toggleRow}>
            <View style={[styles.rowIcon, { backgroundColor: "#ECFEFF" }]}>
              <Ionicons name="play-circle-outline" size={18} color="#0891B2" />
            </View>
            <View style={styles.toggleBody}>
              <Text style={styles.rowLabel}>Auto-play Stories</Text>
              <Text style={styles.rowHint}>Play responses automatically</Text>
            </View>
            <Switch value={voiceOutputEnabled} onValueChange={setVoiceOutputEnabled} />
          </View>
        </View>

        <Text style={styles.sectionHeader}>SUPPORT</Text>
        <View style={styles.groupCard}>
          <Pressable style={styles.rowButton} onPress={() => Linking.openSettings().catch(() => null)}>
            <View style={[styles.rowIcon, { backgroundColor: "#ECFDF3" }]}>
              <Ionicons name="lock-closed-outline" size={18} color="#16A34A" />
            </View>
            <Text style={styles.rowLabel}>Privacy & Safety</Text>
            <Ionicons name="chevron-forward" size={18} color="#94A3B8" />
          </Pressable>
          <View style={styles.rowDivider} />
          <Pressable style={styles.rowButton} onPress={openSupport}>
            <View style={[styles.rowIcon, { backgroundColor: "#FEF9C3" }]}>
              <Ionicons name="help-circle-outline" size={18} color="#D97706" />
            </View>
            <Text style={styles.rowLabel}>Help & Support</Text>
            <Ionicons name="chevron-forward" size={18} color="#94A3B8" />
          </Pressable>
        </View>
        <Button title="Log Out" variant="secondary" onPress={logout} style={styles.logout} />
      </ScrollView>
    </ScreenWrapper>
  );
}

const styles = StyleSheet.create({
  avatar: {
    alignItems: "center",
    backgroundColor: "rgba(255,255,255,0.24)",
    borderRadius: 24,
    height: 48,
    justifyContent: "center",
    marginRight: 12,
    width: 48
  },
  content: {
    paddingBottom: 20
  },
  editPanel: {
    paddingHorizontal: 14,
    paddingVertical: 12
  },
  error: {
    color: "#DC2626",
    fontWeight: "600",
    marginBottom: 12,
    marginTop: 8
  },
  groupCard: {
    backgroundColor: "#FFFFFF",
    borderColor: "#E2E8F0",
    borderRadius: 18,
    borderWidth: 1,
    marginBottom: 14
  },
  logout: {
    marginTop: 10
  },
  modeTitle: {
    color: "#334155",
    fontSize: 13,
    fontWeight: "700",
    marginBottom: 8,
    marginTop: 8
  },
  modePill: {
    backgroundColor: "#EEF2FF",
    borderColor: "#C7D2FE",
    borderRadius: 14,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 10
  },
  modePillActive: {
    backgroundColor: "#4F46E5",
    borderColor: "#4F46E5"
  },
  modePillText: {
    color: "#3730A3",
    fontSize: 13,
    fontWeight: "700"
  },
  modePillTextActive: {
    color: "#FFFFFF"
  },
  modeRow: {
    flexDirection: "row",
    gap: 8,
    marginBottom: 12
  },
  profileCard: {
    alignItems: "center",
    flexDirection: "row",
    borderRadius: 20,
    marginBottom: 16,
    paddingHorizontal: 16,
    paddingVertical: 18
  },
  profileMeta: {
    color: "rgba(255,255,255,0.95)",
    fontSize: 14,
    marginTop: 2
  },
  profileName: {
    color: "#FFFFFF",
    fontSize: 30 / 1.3,
    fontWeight: "900"
  },
  rowButton: {
    alignItems: "center",
    flexDirection: "row",
    paddingHorizontal: 14,
    paddingVertical: 14
  },
  rowDivider: {
    backgroundColor: "#F1F5F9",
    height: 1,
    marginHorizontal: 14
  },
  rowHint: {
    color: "#64748B",
    fontSize: 13,
    marginTop: 2
  },
  rowIcon: {
    alignItems: "center",
    borderRadius: 16,
    height: 36,
    justifyContent: "center",
    marginRight: 10,
    width: 36
  },
  rowLabel: {
    color: "#0F172A",
    flex: 1,
    fontSize: 22 / 1.4,
    fontWeight: "800"
  },
  sectionHeader: {
    color: "#334155",
    fontSize: 13,
    fontWeight: "800",
    letterSpacing: 0.6,
    marginBottom: 8,
    marginTop: 8,
    textTransform: "uppercase"
  },
  toggleBody: {
    flex: 1
  },
  toggleRow: {
    alignItems: "center",
    flexDirection: "row",
    paddingHorizontal: 14,
    paddingVertical: 14
  },
  wrapper: {
    backgroundColor: "#F8FAFF"
  },
});
