import { apiClient } from "./api/client";
import { endpoints } from "./api/endpoints";

export async function getSubscriptionStatus() {
  const response = await apiClient.get(endpoints.subscription);
  return response.data;
}
