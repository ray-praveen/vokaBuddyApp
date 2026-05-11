import { ActivityIndicator } from "react-native";
import { colors } from "../../../theme";

export default function Loader() {
  return <ActivityIndicator color={colors.primary} size="large" />;
}

