import { apiClient } from "./api/client";
import { endpoints } from "./api/endpoints";

export async function sendOtp(phone) {
  const response = await apiClient.post(endpoints.sendOtp, { phone });
  return response.data;
}

export async function verifyOtp(phone, otp, childName) {
  const response = await apiClient.post(endpoints.verifyOtp, { phone, otp, childName });
  return response.data;
}
