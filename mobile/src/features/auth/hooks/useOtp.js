import { useState } from "react";

export function useOtp() {
  const [otp, setOtp] = useState("");
  return { otp, setOtp };
}

