import { useEffect, useMemo, useState } from "react";
import { StyleSheet } from "react-native";
import ScreenWrapper from "../../../components/layout/ScreenWrapper/ScreenWrapper";
import Button from "../../../components/common/Button/Button";
import Input from "../../../components/common/Input/Input";
import { Body, Title } from "../../../components/common/Typography/Typography";
import { useAuthStore } from "../../../store";
import { isValidOtp } from "../../../utils/validators";
import { saveToken } from "../../../services/storage.service";
import { sendOtp, verifyOtp } from "../services/authApi";

const RESEND_WAIT_SECONDS = 30;

export default function OtpScreen({ route }) {
  const [otp, setOtp] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(RESEND_WAIT_SECONDS);
  const [infoMessage, setInfoMessage] = useState("");
  const login = useAuthStore((state) => state.login);
  const storedPhone = useAuthStore((state) => state.phone);
  const phone = route?.params?.phone || storedPhone;

  useEffect(() => {
    if (secondsLeft <= 0) {
      return undefined;
    }

    const timer = setInterval(() => {
      setSecondsLeft((current) => {
        if (current <= 1) {
          clearInterval(timer);
          return 0;
        }
        return current - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [secondsLeft]);

  const resendLabel = useMemo(() => {
    if (secondsLeft <= 0) {
      return "Resend OTP";
    }
    return `Resend OTP in ${secondsLeft}s`;
  }, [secondsLeft]);

  async function verify() {
    setIsSubmitting(true);
    setError("");
    setInfoMessage("");

    try {
      const result = await verifyOtp(phone, otp);
      await saveToken(result.token);
      await login(result.token);
    } catch (requestError) {
      const apiMessage = requestError?.response?.data?.error || "";
      const normalizedMessage = apiMessage.toLowerCase();
      const invalidOtpError =
        normalizedMessage.includes("invalid") || normalizedMessage.includes("otp") || requestError?.response?.status === 400;
      setError(invalidOtpError ? "Invalid OTP. Please check and try again." : apiMessage || "Invalid OTP. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  async function resendCode() {
    if (secondsLeft > 0 || isResending) {
      return;
    }

    setIsResending(true);
    setError("");
    setInfoMessage("");
    try {
      await sendOtp(phone);
      setOtp("");
      setSecondsLeft(RESEND_WAIT_SECONDS);
      setInfoMessage("A new OTP has been sent.");
    } catch (requestError) {
      setError(requestError?.response?.data?.error || "Could not resend OTP. Please try again.");
    } finally {
      setIsResending(false);
    }
  }

  return (
    <ScreenWrapper>
      <Title>Enter OTP</Title>
      <Body>Enter the 6-digit code sent to your phone.</Body>
      <Input
        keyboardType="number-pad"
        maxLength={6}
        onChangeText={(value) => setOtp(value.replace(/\D/g, ""))}
        placeholder="000000"
        value={otp}
      />
      {error ? <Body>{error}</Body> : null}
      {!error && infoMessage ? <Body>{infoMessage}</Body> : null}
      <Button disabled={!isValidOtp(otp) || isSubmitting} title={isSubmitting ? "Verifying..." : "Verify"} onPress={verify} />
      <Button
        disabled={secondsLeft > 0 || isResending}
        title={isResending ? "Resending..." : resendLabel}
        variant="secondary"
        style={styles.resendButton}
        onPress={resendCode}
      />
    </ScreenWrapper>
  );
}

const styles = StyleSheet.create({
  resendButton: {
    marginTop: 10
  }
});
