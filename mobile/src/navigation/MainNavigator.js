import { createNativeStackNavigator } from "@react-navigation/native-stack";
import HomeScreen from "../features/home/screens/HomeScreen";
import ModeSelectionScreen from "../features/modes/screens/ModeSelectionScreen";
import SettingsScreen from "../features/settings/screens/SettingsScreen";
import VoiceScreen from "../features/voice/screens/VoiceScreen";
import PermissionsScreen from "../features/auth/screens/PermissionsScreen";
import BasicSetupScreen from "../features/auth/screens/BasicSetupScreen";
import PaywallScreen from "../features/subscription/screens/PaywallScreen";
import { useAuthStore } from "../store/auth.store";

const Stack = createNativeStackNavigator();

export default function MainNavigator() {
  const isMicPermissionGranted = useAuthStore((state) => state.isMicPermissionGranted);
  const isPostAuthSetupCompleted = useAuthStore((state) => state.isPostAuthSetupCompleted);
  const initialRouteName =
    !isMicPermissionGranted ? "Permissions" : !isPostAuthSetupCompleted ? "Setup" : "Home";

  return (
    <Stack.Navigator initialRouteName={initialRouteName} screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Permissions" component={PermissionsScreen} />
      <Stack.Screen name="Setup" component={BasicSetupScreen} />
      <Stack.Screen name="Home" component={HomeScreen} />
      <Stack.Screen name="Voice" component={VoiceScreen} />
      <Stack.Screen name="Paywall" component={PaywallScreen} />
      <Stack.Screen name="ModeSelection" component={ModeSelectionScreen} />
      <Stack.Screen name="Settings" component={SettingsScreen} />
    </Stack.Navigator>
  );
}

