import { apiClient } from "./api/client";
import { endpoints } from "./api/endpoints";

export async function getProfile() {
  const response = await apiClient.get(endpoints.profile);
  return response.data;
}

export async function updateProfile(profile) {
  const response = await apiClient.put(endpoints.profile, profile);
  return response.data;
}

