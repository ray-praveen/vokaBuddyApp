import { Linking, Pressable, StyleSheet, Switch, Text, View } from "react-native";
import { useEffect, useState } from "react";
import { Audio } from "expo-av";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import ScreenWrapper from "../../../components/layout/ScreenWrapper/ScreenWrapper";
import Button from "../../../components/common/Button/Button";
import { useAuthStore } from "../../../store";

let notificationsModule = null;
try {
  notificationsModule = require("expo-notifications");
} catch (error) {
  notificationsModule = null;
}

export default function PermissionsScreen({ navigation }) {
  const setMicPermissionGranted = useAuthStore((state) => state.setMicPermissionGranted);
  const setNotificationPermissionStatus = useAuthStore((state) => state.setNotificationPermissionStatus);
  const [micEnabled, setMicEnabled] = useState(false);
  const [notificationsEnabled, setNotificationsEnabled] = useState(false);
  const [micStatus, setMicStatus] = useState("unknown");
  const [notificationStatus, setNotificationStatus] = useState("unknown");

  useEffect(() => {
    async function hydratePermissionState() {
      const micPermission = await Audio.getPermissionsAsync();
      setMicStatus(micPermission.granted ? "granted" : micPermission.status || "unknown");
      setMicEnabled(Boolean(micPermission.granted));
    }
    hydratePermissionState();
  }, []);

  async function requestMicrophonePermission() {
    const microphonePermission = await Audio.requestPermissionsAsync();
    setMicStatus(microphonePermission.granted ? "granted" : microphonePermission.status || "denied");
    setMicEnabled(Boolean(microphonePermission.granted));
    if (microphonePermission.granted) {
      await setMicPermissionGranted(true);
      return true;
    }

    await setMicPermissionGranted(false);
    return false;
  }

  async function continueFlow() {
    const micGranted = micEnabled ? await requestMicrophonePermission() : false;
    if (notificationsEnabled) {
      await enableNotifications();
    }

    if (micGranted) {
      navigation.replace("Setup");
      return;
    }

    const refreshPermission = await Audio.getPermissionsAsync();
    if (refreshPermission.granted) {
      navigation.replace("Setup");
    }
  }

  async function enableNotifications() {
    if (!notificationsModule?.requestPermissionsAsync) {
      await setNotificationPermissionStatus("unavailable");
      setNotificationStatus("unavailable");
      return;
    }

    const notificationPermission = await notificationsModule.requestPermissionsAsync();
    const status = notificationPermission.status || "undetermined";
    await setNotificationPermissionStatus(status);
    setNotificationStatus(status);
    setNotificationsEnabled(status === "granted");
  }

  async function handleMicToggle(nextValue) {
    if (!nextValue) {
      setMicEnabled(false);
      setMicStatus("disabled");
      await setMicPermissionGranted(false);
      return;
    }

    await requestMicrophonePermission();
  }

  async function handleNotificationToggle(nextValue) {
    if (!nextValue) {
      setNotificationsEnabled(false);
      setNotificationStatus("skipped");
      await setNotificationPermissionStatus("skipped");
      return;
    }

    setNotificationsEnabled(true);
    await enableNotifications();
  }

  function openDeviceSettings() {
    Linking.openSettings().catch(() => null);
  }

  return (
    <ScreenWrapper style={styles.wrapper}>
      <LinearGradient colors={["#EEF2FF", "#F5F3FF"]} style={styles.heroIcon}>
        <Ionicons name="shield-checkmark-outline" size={42} color="#4F46E5" />
      </LinearGradient>
      <Text style={styles.title}>Let&apos;s Set Things Up</Text>
      <Text style={styles.subtitle}>We need a couple of permissions to give you the best experience.</Text>

      <View style={styles.card}>
        <View style={[styles.iconWrap, { backgroundColor: "#E9EDFF" }]}>
          <Ionicons name="mic-outline" size={22} color="#4F46E5" />
        </View>
        <View style={styles.cardBody}>
          <Text style={styles.cardTitle}>Microphone Access</Text>
          <Text style={styles.cardText}>Required to hear your voice and chat with VoxaBuddy.</Text>
          <Text style={styles.statusText}>Status: {micStatus}</Text>
        </View>
        <Switch value={micEnabled} onValueChange={handleMicToggle} />
      </View>

      <View style={styles.card}>
        <View style={[styles.iconWrap, { backgroundColor: "#EEF2F7" }]}>
          <Ionicons name="notifications-outline" size={22} color="#475569" />
        </View>
        <View style={styles.cardBody}>
          <Text style={styles.cardTitle}>Notifications</Text>
          <Text style={styles.cardText}>Optional bedtime reminders and story nudges.</Text>
          <Text style={styles.statusText}>Status: {notificationStatus}</Text>
        </View>
        <Switch value={notificationsEnabled} onValueChange={handleNotificationToggle} />
      </View>

      <View style={styles.actions}>
        <Button title="Grant Permissions" onPress={continueFlow} />
        <Button title="Enable Notifications (Optional)" variant="secondary" onPress={enableNotifications} />
      </View>

      <Pressable style={styles.settingsLink} onPress={openDeviceSettings}>
        <Text style={styles.settingsLinkText}>Open device settings if permission is denied</Text>
      </Pressable>
    </ScreenWrapper>
  );
}

const styles = StyleSheet.create({
  actions: {
    marginTop: 10
  },
  card: {
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderColor: "#E5E7EB",
    borderRadius: 18,
    borderWidth: 1,
    flexDirection: "row",
    marginTop: 14,
    paddingHorizontal: 14,
    paddingVertical: 16
  },
  cardBody: {
    flex: 1
  },
  cardText: {
    color: "#475569",
    fontSize: 14,
    lineHeight: 20,
    marginTop: 4
  },
  cardTitle: {
    color: "#0F172A",
    fontSize: 24 / 1.5,
    fontWeight: "800"
  },
  heroIcon: {
    alignItems: "center",
    alignSelf: "center",
    borderRadius: 36,
    height: 72,
    justifyContent: "center",
    marginTop: 6,
    width: 72
  },
  iconWrap: {
    alignItems: "center",
    borderRadius: 18,
    height: 44,
    justifyContent: "center",
    marginRight: 12,
    width: 44
  },
  settingsLink: {
    alignItems: "center",
    marginTop: 14
  },
  settingsLinkText: {
    color: "#475569",
    fontSize: 13,
    fontWeight: "600"
  },
  statusText: {
    color: "#475569",
    fontSize: 12,
    fontWeight: "700",
    marginTop: 4,
    textTransform: "capitalize"
  },
  subtitle: {
    color: "#334155",
    fontSize: 17,
    lineHeight: 24,
    marginTop: 8,
    textAlign: "center"
  },
  title: {
    color: "#0F172A",
    fontSize: 36 / 1.2,
    fontWeight: "900",
    marginTop: 18,
    textAlign: "center"
  },
  wrapper: {
    backgroundColor: "#F8FAFF"
  }
});
