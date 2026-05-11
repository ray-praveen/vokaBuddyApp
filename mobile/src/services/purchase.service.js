import * as Linking from "expo-linking";
import { apiClient } from "./api/client";
import { endpoints } from "./api/endpoints";

export async function createPurchaseOrder({ plan, method }) {
  const response = await apiClient.post(endpoints.purchaseCreateOrder, { plan, method });
  return response.data;
}

export async function verifyPurchase({ receipt, plan }) {
  const response = await apiClient.post(endpoints.purchaseVerify, { receipt, plan });
  return response.data;
}

export async function launchCheckout(checkoutUrl) {
  if (!checkoutUrl) {
    return false;
  }
  await Linking.openURL(checkoutUrl);
  return true;
}
