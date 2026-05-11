import { useEffect, useRef, useState } from "react";
import {
  Animated,
  Easing,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { sendOtp, verifyOtp } from "../services/authApi";
import { saveToken } from "../../../services/storage.service";
import { useAuthStore, useUserStore } from "../../../store";
import { isValidOtp } from "../../../utils/validators";

const countries = [
  { code: "IN", dialCode: "+91", flag: "IN", name: "India", minLength: 10, maxLength: 10 },
  { code: "US", dialCode: "+1", flag: "US", name: "United States", minLength: 10, maxLength: 10 },
  { code: "GB", dialCode: "+44", flag: "GB", name: "United Kingdom", minLength: 10, maxLength: 10 },
  { code: "AE", dialCode: "+971", flag: "AE", name: "United Arab Emirates", minLength: 9, maxLength: 9 },
  { code: "SG", dialCode: "+65", flag: "SG", name: "Singapore", minLength: 8, maxLength: 8 },
  { code: "CUSTOM", dialCode: "+", flag: "WW", name: "Other countries", minLength: 8, maxLength: 15 }
];

function getRequestErrorMessage(requestError, fallback) {
  if (requestError?.response?.data?.error) {
    return requestError.response.data.error;
  }

  if (requestError?.response?.data?.message) {
    return requestError.response.data.message;
  }

  if (!requestError?.response) {
    return "We couldn't reach the server. Please check your connection and try again.";
  }

  return fallback;
}

export default function LoginScreen() {
  const [step, setStep] = useState("name");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [otpHint, setOtpHint] = useState("");
  const [selectedCountry, setSelectedCountry] = useState(countries[0]);
  const [showCountryPicker, setShowCountryPicker] = useState(false);
  const login = useAuthStore((state) => state.login);
  const setPhoneStore = useAuthStore((state) => state.setPhone);
  const setChildName = useUserStore((state) => state.setChildName);
  const shellAnim = useRef(new Animated.Value(0)).current;
  const formAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(shellAnim, {
      toValue: 1,
      duration: 520,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true
    }).start();
  }, [shellAnim]);

  useEffect(() => {
    formAnim.setValue(0);
    Animated.timing(formAnim, {
      toValue: 1,
      duration: 360,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true
    }).start();
  }, [formAnim, step]);

  const shellTranslateY = shellAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [-20, 0]
  });
  const formTranslateX = formAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [20, 0]
  });
  const sanitizedPhone = phone.replace(/\D/g, "");
  const normalizedPhoneDigits =
    selectedCountry.code === "CUSTOM" ? sanitizedPhone : sanitizedPhone.replace(/^0+/, "");
  const fullPhone = `${selectedCountry.dialCode}${normalizedPhoneDigits}`;
  const isPhoneValid =
    normalizedPhoneDigits.length >= selectedCountry.minLength &&
    normalizedPhoneDigits.length <= selectedCountry.maxLength;

  const getStepTitle = () => {
    if (step === "phone") {
      return "Let's Verify You";
    }
    if (step === "otp") {
      return "Enter Code";
    }
    return "What's Your Name?";
  };

  const getStepSubtitle = () => {
    if (step === "phone") {
      return "We'll send you a code to verify";
    }
    if (step === "otp") {
      return `Enter the 6-digit code sent to ${selectedCountry.dialCode} ${sanitizedPhone}`;
    }
    return "Tell us your name so we can personalize your experience";
  };

  const continueFromName = () => {
    if (!name.trim()) {
      return;
    }
    setError("");
    setStep("phone");
  };

  const continueFromPhone = async () => {
    if (!isPhoneValid) {
      return;
    }

    setIsSubmitting(true);
    setError("");
    setOtpHint("");
    try {
      const result = await sendOtp(fullPhone);
      setPhoneStore(fullPhone);
      if (result?.otp) {
        setOtpHint(result.otp);
      }
      setStep("otp");
    } catch (requestError) {
      setError(getRequestErrorMessage(requestError, "Could not send OTP. Please try again."));
    } finally {
      setIsSubmitting(false);
    }
  };

  const completeLogin = async () => {
    if (!isValidOtp(otp)) {
      return;
    }

    setIsSubmitting(true);
    setError("");
    try {
      const result = await verifyOtp(fullPhone, otp, name.trim());
      await saveToken(result.token);
      setChildName(result.user?.childName || name.trim());
      await login(result.token);
    } catch (requestError) {
      setError(getRequestErrorMessage(requestError, "Invalid OTP. Please check the code and try again."));
    } finally {
      setIsSubmitting(false);
    }
  };

  const renderForm = () => {
    if (step === "phone") {
      return (
        <>
          <View style={styles.phoneInputWrap}>
            <Pressable style={styles.countryButton} onPress={() => setShowCountryPicker(true)}>
              <Text style={styles.countryFlag}>{selectedCountry.flag}</Text>
              <Text style={styles.countryCode}>{selectedCountry.dialCode}</Text>
              <Ionicons name="chevron-down" size={16} color="#6B7280" />
            </Pressable>
            <TextInput
              autoFocus
              keyboardType="phone-pad"
              maxLength={selectedCountry.maxLength}
              onChangeText={(value) => setPhone(value.replace(/\D/g, ""))}
              placeholder="Phone number"
              placeholderTextColor="#9CA3AF"
              style={styles.phoneInput}
              value={phone}
            />
          </View>
          <Text style={styles.helperText}>
            We'll verify this number with a one-time code. Supports international numbers.
          </Text>
          <GradientButton
            disabled={!isPhoneValid || isSubmitting}
            title={isSubmitting ? "Sending..." : "Send Code"}
            onPress={continueFromPhone}
          />
        </>
      );
    }

    if (step === "otp") {
      return (
        <>
          <TextInput
            autoFocus
            keyboardType="number-pad"
            maxLength={6}
            onChangeText={(value) => setOtp(value.replace(/\D/g, "").slice(0, 6))}
            placeholder="000000"
            placeholderTextColor="#9CA3AF"
            style={[styles.input, styles.otpInput]}
            value={otp}
          />
          <GradientButton
            disabled={!isValidOtp(otp) || isSubmitting}
            title={isSubmitting ? "Verifying..." : "Verify & Continue"}
            onPress={completeLogin}
          />
          {!!otpHint && <Text style={styles.helperText}>Test OTP: {otpHint}</Text>}
          <Pressable
            onPress={() => {
              setStep("phone");
              setOtp("");
              setError("");
            }}
          >
            <Text style={styles.retryLink}>Back to phone number</Text>
          </Pressable>
        </>
      );
    }

    return (
      <>
        <TextInput
          autoFocus
          autoCapitalize="words"
          onChangeText={setName}
          placeholder="Enter your name"
          placeholderTextColor="#9CA3AF"
          style={styles.input}
          value={name}
        />
        <GradientButton
          disabled={!name.trim() || isSubmitting}
          icon="arrow-forward"
          title="Continue"
          onPress={continueFromName}
        />
      </>
    );
  };

  return (
    <LinearGradient colors={["#EEF2FF", "#FFFFFF", "#FAF5FF"]} style={styles.gradient}>
      <SafeAreaView style={styles.safeArea}>
        <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} style={styles.keyboardView}>
          <Animated.View
            style={[
              styles.panel,
              {
                opacity: shellAnim,
                transform: [{ translateY: shellTranslateY }]
              }
            ]}
          >
            <View style={styles.header}>
              <LinearGradient colors={["#4F46E5", "#9333EA"]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.iconCard}>
                <Ionicons name="call" size={40} color="#FFFFFF" />
              </LinearGradient>
              <Text style={styles.title}>{getStepTitle()}</Text>
              <Text style={styles.subtitle}>{getStepSubtitle()}</Text>
            </View>

            <Animated.View
              style={[
                styles.form,
                {
                  opacity: formAnim,
                  transform: [{ translateX: formTranslateX }]
                }
              ]}
            >
              {renderForm()}
              {error ? <Text style={styles.error}>{error}</Text> : null}
            </Animated.View>
          </Animated.View>
        </KeyboardAvoidingView>
        <Modal animationType="fade" transparent visible={showCountryPicker} onRequestClose={() => setShowCountryPicker(false)}>
          <Pressable style={styles.modalBackdrop} onPress={() => setShowCountryPicker(false)}>
            <Pressable style={styles.countrySheet}>
              <Text style={styles.sheetTitle}>Select country code</Text>
              <ScrollView showsVerticalScrollIndicator={false}>
                {countries.map((country) => (
                  <Pressable
                    key={country.code}
                    style={styles.countryOption}
                    onPress={() => {
                      setSelectedCountry(country);
                      setPhone("");
                      setOtpHint("");
                      setShowCountryPicker(false);
                      setError("");
                    }}
                  >
                    <Text style={styles.countryFlag}>{country.flag}</Text>
                    <View style={styles.countryMeta}>
                      <Text style={styles.countryName}>{country.name}</Text>
                      <Text style={styles.countryDialCode}>{country.dialCode}</Text>
                    </View>
                    {selectedCountry.code === country.code ? (
                      <Ionicons name="checkmark-circle" size={22} color="#4F46E5" />
                    ) : null}
                  </Pressable>
                ))}
              </ScrollView>
            </Pressable>
          </Pressable>
        </Modal>
      </SafeAreaView>
    </LinearGradient>
  );
}

function GradientButton({ disabled, icon, title, onPress }) {
  return (
    <Pressable disabled={disabled} onPress={onPress} style={({ pressed }) => [styles.buttonWrap, pressed && !disabled && styles.buttonPressed, disabled && styles.buttonDisabled]}>
      <LinearGradient colors={["#4F46E5", "#9333EA"]} start={{ x: 0, y: 0.5 }} end={{ x: 1, y: 0.5 }} style={styles.button}>
        <Text style={styles.buttonText}>{title}</Text>
        {icon ? <Ionicons name={icon} size={20} color="#FFFFFF" /> : null}
      </LinearGradient>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    alignItems: "center",
    borderRadius: 16,
    flexDirection: "row",
    gap: 8,
    justifyContent: "center",
    paddingVertical: 17,
    width: "100%"
  },
  buttonDisabled: {
    opacity: 0.5
  },
  buttonPressed: {
    transform: [{ scale: 0.95 }]
  },
  buttonText: {
    color: "#FFFFFF",
    fontSize: 18,
    fontWeight: "700"
  },
  buttonWrap: {
    borderRadius: 16,
    elevation: 8,
    shadowColor: "#4F46E5",
    shadowOffset: { height: 9, width: 0 },
    shadowOpacity: 0.22,
    shadowRadius: 14
  },
  error: {
    color: "#DC2626",
    fontSize: 14,
    lineHeight: 20,
    textAlign: "center"
  },
  form: {
    gap: 18,
    width: "100%"
  },
  gradient: {
    flex: 1
  },
  header: {
    alignItems: "center",
    marginBottom: 48
  },
  iconCard: {
    alignItems: "center",
    borderRadius: 24,
    elevation: 10,
    height: 80,
    justifyContent: "center",
    marginBottom: 16,
    shadowColor: "#312E81",
    shadowOffset: { height: 12, width: 0 },
    shadowOpacity: 0.22,
    shadowRadius: 18,
    width: 80
  },
  input: {
    backgroundColor: "#FFFFFF",
    borderColor: "#E5E7EB",
    borderRadius: 16,
    borderWidth: 2,
    color: "#111827",
    fontSize: 18,
    paddingHorizontal: 24,
    paddingVertical: 16,
    width: "100%"
  },
  countryButton: {
    alignItems: "center",
    borderRightColor: "#E5E7EB",
    borderRightWidth: 1,
    flexDirection: "row",
    gap: 7,
    height: "100%",
    paddingHorizontal: 16
  },
  countryCode: {
    color: "#111827",
    fontSize: 17,
    fontWeight: "700"
  },
  countryDialCode: {
    color: "#6B7280",
    fontSize: 13,
    marginTop: 3
  },
  countryFlag: {
    color: "#111827",
    fontSize: 15,
    fontWeight: "800"
  },
  countryMeta: {
    flex: 1
  },
  countryName: {
    color: "#111827",
    fontSize: 16,
    fontWeight: "700"
  },
  countryOption: {
    alignItems: "center",
    borderBottomColor: "#F3F4F6",
    borderBottomWidth: 1,
    flexDirection: "row",
    gap: 14,
    paddingVertical: 15
  },
  countrySheet: {
    backgroundColor: "#FFFFFF",
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    maxHeight: "62%",
    paddingBottom: 24,
    paddingHorizontal: 24,
    paddingTop: 22,
    width: "100%"
  },
  helperText: {
    color: "#6B7280",
    fontSize: 13,
    lineHeight: 19,
    marginTop: -8,
    textAlign: "center"
  },
  keyboardView: {
    flex: 1,
    justifyContent: "center",
    padding: 32
  },
  otpInput: {
    letterSpacing: 8,
    textAlign: "center"
  },
  panel: {
    width: "100%"
  },
  modalBackdrop: {
    backgroundColor: "rgba(17, 24, 39, 0.3)",
    flex: 1,
    justifyContent: "flex-end"
  },
  phoneInput: {
    color: "#111827",
    flex: 1,
    fontSize: 18,
    paddingHorizontal: 18,
    paddingVertical: 16
  },
  phoneInputWrap: {
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderColor: "#E5E7EB",
    borderRadius: 16,
    borderWidth: 2,
    flexDirection: "row",
    overflow: "hidden",
    width: "100%"
  },
  safeArea: {
    flex: 1
  },
  retryLink: {
    color: "#4F46E5",
    fontSize: 14,
    fontWeight: "700",
    textAlign: "center"
  },
  subtitle: {
    color: "#4B5563",
    fontSize: 16,
    lineHeight: 23,
    maxWidth: 340,
    textAlign: "center"
  },
  title: {
    color: "#111827",
    fontSize: 30,
    fontWeight: "800",
    lineHeight: 38,
    marginBottom: 8,
    textAlign: "center"
  },
  sheetTitle: {
    color: "#111827",
    fontSize: 18,
    fontWeight: "800",
    marginBottom: 8
  }
});
