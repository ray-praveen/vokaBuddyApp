import { apiClient } from "./api/client";
import { endpoints } from "./api/endpoints";

export async function sendChatMessage({ message, mode, childName, sessionId }) {
  try {
    const response = await apiClient.post(endpoints.chat, { message, mode, childName, sessionId });
    if (__DEV__) {
      console.log("[chat] response", response.data);
    }
    return response.data;
  } catch (error) {
    if (__DEV__) {
      console.log("[chat] api error", error?.message, error?.response?.status, error?.response?.data);
    }
    throw error;
  }
}

