import Constants from "expo-constants";
import { Platform } from "react-native";

function getExpoHost() {
  const hostUri =
    Constants.expoConfig?.hostUri ||
    Constants.manifest2?.extra?.expoGo?.debuggerHost ||
    Constants.manifest?.debuggerHost;

  return hostUri?.split(":")?.[0];
}

function resolveApiBaseUrl() {
  const configuredApiBaseUrl = Constants.expoConfig?.extra?.apiBaseUrl;
  const isLocalhost =
    !configuredApiBaseUrl ||
    configuredApiBaseUrl.includes("localhost") ||
    configuredApiBaseUrl.includes("127.0.0.1");
  const expoHost = getExpoHost();

  if (isLocalhost && expoHost) {
    return `http://${expoHost}:4000/api`;
  }

  if (isLocalhost && Platform.OS === "android") {
    return "http://10.0.2.2:4000/api";
  }

  return configuredApiBaseUrl || "http://localhost:4000/api";
}

export const env = {
  apiBaseUrl: resolveApiBaseUrl()
};
