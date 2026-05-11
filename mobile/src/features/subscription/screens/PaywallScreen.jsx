import { useMemo, useState } from "react";
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import Header from "../../../components/layout/Header/Header";
import ScreenWrapper from "../../../components/layout/ScreenWrapper/ScreenWrapper";
import Button from "../../../components/common/Button/Button";
import { createPurchaseOrder, launchCheckout, verifyPurchase } from "../../../services/purchase.service";
import { getSubscriptionStatus } from "../../../services/subscription.service";
import { useUserStore } from "../../../store";

const PAYMENT_METHODS = [
  { id: "upi", label: "UPI", icon: "phone-portrait-outline" },
  { id: "card", label: "Cards", icon: "card-outline" },
  { id: "netbanking", label: "Net Banking", icon: "business-outline" }
];

export default function PaywallScreen({ navigation }) {
  const setPremiumStatus = useUserStore((state) => state.setPremiumStatus);
  const isPremium = useUserStore((state) => state.isPremium);
  const [method, setMethod] = useState("upi");
  const [isBusy, setIsBusy] = useState(false);
  const [message, setMessage] = useState("");
  const title = useMemo(() => (isPremium ? "Premium Active" : "Unlock Premium"), [isPremium]);

  async function subscribeNow() {
    setIsBusy(true);
    setMessage("");
    try {
      const order = await createPurchaseOrder({ plan: "monthly", method });
      await launchCheckout(order.checkoutUrl);
      const verify = await verifyPurchase({
        receipt: order.orderId,
        plan: "monthly"
      });
      setPremiumStatus({
        isPremium: verify.isPremium,
        expiryDate: verify.expiryDate
      });
      setMessage("Premium unlocked successfully.");
      navigation.goBack();
    } catch (error) {
      setMessage(error?.response?.data?.error || "Purchase failed. Please try again.");
    } finally {
      setIsBusy(false);
    }
  }

  async function restorePurchase() {
    setIsBusy(true);
    setMessage("");
    try {
      const status = await getSubscriptionStatus();
      setPremiumStatus({
        isPremium: status.isPremium,
        expiryDate: status.expiryDate
      });
      setMessage(status.isPremium ? "Premium restored." : "No active premium subscription found.");
    } catch (error) {
      setMessage("Unable to restore purchase right now.");
    } finally {
      setIsBusy(false);
    }
  }

  return (
    <ScreenWrapper style={styles.wrapper}>
      <Header title="Premium" onBack={() => navigation.goBack()} />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        <LinearGradient colors={["#4F46E5", "#7C3AED"]} style={styles.hero}>
          <Ionicons name="diamond-outline" size={28} color="#FFFFFF" />
          <Text style={styles.heroTitle}>{title}</Text>
          <Text style={styles.heroSubtitle}>Unlimited chats, smarter stories, continuity memory, and better voice quality.</Text>
        </LinearGradient>

        <View style={styles.featureList}>
          {["Unlimited daily conversations", "Advanced long-form storytelling", "Story memory continuity", "Premium voice quality"]
            .map((feature) => (
              <View key={feature} style={styles.featureItem}>
                <Ionicons name="checkmark-circle" size={18} color="#4F46E5" />
                <Text style={styles.featureText}>{feature}</Text>
              </View>
            ))}
        </View>

        <View style={styles.planCard}>
          <Text style={styles.planTitle}>Premium Monthly</Text>
          <Text style={styles.planPrice}>Rs 199 / month</Text>
        </View>

        <Text style={styles.methodTitle}>Choose payment method</Text>
        <View style={styles.methodRow}>
          {PAYMENT_METHODS.map((entry) => (
            <Pressable key={entry.id} style={[styles.methodChip, method === entry.id && styles.methodChipActive]} onPress={() => setMethod(entry.id)}>
              <Ionicons name={entry.icon} size={16} color={method === entry.id ? "#FFFFFF" : "#4F46E5"} />
              <Text style={[styles.methodLabel, method === entry.id && styles.methodLabelActive]}>{entry.label}</Text>
            </Pressable>
          ))}
        </View>

        {isBusy ? <ActivityIndicator style={styles.loader} color="#4F46E5" /> : null}
        {!!message ? <Text style={styles.message}>{message}</Text> : null}

        <Button title={isBusy ? "Processing..." : "Subscribe Now"} disabled={isBusy} onPress={subscribeNow} />
        <Button title="Restore Purchase" variant="secondary" style={styles.restoreButton} onPress={restorePurchase} disabled={isBusy} />
      </ScrollView>
    </ScreenWrapper>
  );
}

const styles = StyleSheet.create({
  content: { paddingBottom: 24 },
  featureItem: { alignItems: "center", flexDirection: "row", gap: 8, marginBottom: 8 },
  featureList: {
    backgroundColor: "#FFFFFF",
    borderColor: "#E2E8F0",
    borderRadius: 16,
    borderWidth: 1,
    marginTop: 14,
    padding: 14
  },
  featureText: { color: "#1E293B", fontSize: 13, fontWeight: "600" },
  hero: { borderRadius: 20, padding: 16 },
  heroSubtitle: { color: "rgba(255,255,255,0.95)", fontSize: 13, lineHeight: 19, marginTop: 6 },
  heroTitle: { color: "#FFFFFF", fontSize: 28 / 1.3, fontWeight: "900", marginTop: 6 },
  loader: { marginTop: 10 },
  message: { color: "#334155", fontSize: 13, fontWeight: "600", marginVertical: 10, textAlign: "center" },
  methodChip: {
    alignItems: "center",
    borderColor: "#C7D2FE",
    borderRadius: 12,
    borderWidth: 1,
    flexDirection: "row",
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 10
  },
  methodChipActive: { backgroundColor: "#4F46E5", borderColor: "#4F46E5" },
  methodLabel: { color: "#4F46E5", fontSize: 12, fontWeight: "700" },
  methodLabelActive: { color: "#FFFFFF" },
  methodRow: { flexDirection: "row", gap: 8, marginTop: 8 },
  methodTitle: { color: "#334155", fontSize: 12, fontWeight: "800", letterSpacing: 0.5, marginTop: 14, textTransform: "uppercase" },
  planCard: {
    backgroundColor: "#EEF2FF",
    borderColor: "#C7D2FE",
    borderRadius: 16,
    borderWidth: 1,
    marginTop: 12,
    padding: 14
  },
  planPrice: { color: "#1E1B4B", fontSize: 18, fontWeight: "900", marginTop: 4 },
  planTitle: { color: "#4338CA", fontSize: 13, fontWeight: "700" },
  restoreButton: { marginTop: 10 },
  wrapper: { backgroundColor: "#F8FAFF" }
});
