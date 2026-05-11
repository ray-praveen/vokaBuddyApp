import axios from "axios";
import { env } from "../../config/env";
import { attachAuthToken } from "./interceptors";

export const apiClient = axios.create({
  baseURL: env.apiBaseUrl,
  timeout: 12000
});

attachAuthToken(apiClient);

