import axios, { AxiosInstance, AxiosRequestConfig } from "axios";
import { useAuthStore } from "@/store/auth.store";

// Create axios instance with default config
const createApiClient = (): AxiosInstance => {
  const client = axios.create({
    // Expected to include `/api/v1` (see `env.example`)
    baseURL: process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000/api/v1",
    timeout: 30000,
    headers: {
      "Content-Type": "application/json",
    },
  });

  // Request interceptor
  client.interceptors.request.use(
    (config) => {
      // Add auth token if available (client-side only)
      const token = useAuthStore.getState().token;
      if (token) {
        config.headers = config.headers ?? {};
        (config.headers as any).Authorization = `Bearer ${token}`;
      }
      return config;
    },
    (error) => {
      return Promise.reject(error);
    }
  );

  // Response interceptor
  client.interceptors.response.use(
    (response) => {
      return response;
    },
    (error) => {
      // Handle common errors
      if (error.response?.status === 401) {
        // Auto-logout on unauthorized
        try {
          useAuthStore.getState().logout();
        } catch {
          // ignore
        }
      } else if (error.response?.status === 500) {
        // Handle server error
        console.error("Server error");
      } else if (error.code === "ECONNREFUSED" || error.code === "ERR_NETWORK") {
        // Network error - API might not be running
        console.error("Network error - API may not be available:", error.message);
      } else if (error.response?.status === 404) {
        // Not found
        console.error("API endpoint not found:", error.config?.url);
      }
      
      // Log full error in development
      if (process.env.NODE_ENV === "development") {
        console.error("API Error Details:", {
          message: error.message,
          code: error.code,
          status: error.response?.status,
          url: error.config?.url,
          baseURL: error.config?.baseURL,
        });
      }
      
      return Promise.reject(error);
    }
  );

  return client;
};

export const apiClient = createApiClient();
