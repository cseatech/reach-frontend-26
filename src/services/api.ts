// API Service for all backend endpoints
import axios, { type AxiosRequestConfig } from 'axios'
import { env } from "../config/env";

const API_BASE_URL = env.apiUrl;

interface ApiResponse<T = any> {
  success: boolean;
  message?: string;
  data?: T;
  user?: T;
}

// Create axios instance with default config
const axiosInstance = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true, // Include cookies for JWT
  headers: {
    "Content-Type": "application/json",
  },
});

// Request interceptor
axiosInstance.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("sync_auth_token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor
axiosInstance.interceptors.response.use(
  (response) => {
    console.log("API Response:", response.data);
    return response.data;
  },
  (error) => {
    const message = error.response?.data?.message || error.message || "API request failed";
    console.error(`API Error:`, message);
    throw new Error(message);
  }
);

async function apiCall<T = any>(
  endpoint: string,
  options: AxiosRequestConfig = {}
): Promise<ApiResponse<T>> {
  try {
    const response = await axiosInstance({
      url: endpoint,
      ...options,
    });
    return response as unknown as ApiResponse<T>;
  } catch (error) {
    console.error(`API Error [${endpoint}]:`, error);
    throw error;
  }
}

// ── AUTH ENDPOINTS ──
export const authAPI = {
  // User Registration
  initiateRegistration: async (registrationData: Record<string, unknown>) =>
    apiCall("/register/initiate", {
      method: "POST",
      data: registrationData,
    }),

  verifyRegistration: async (email: string, otp: string) =>
    apiCall("/register/verify", {
      method: "POST",
      data: { email, otp },
    }),

  // User Login
  login: async (email: string, password: string) =>
    apiCall("/auth/login", {
      method: "POST",
      data: { email, password },
    }),

  logout: async () =>
    apiCall("/auth/logout", {
      method: "POST",
    }),

  // OTP for Password Reset
  getOTP: async (email: string) =>
    apiCall("/auth/getOTP", {
      method: "POST",
      data: { email },
    }),

  verifyOTP: async (email: string, otp: string) =>
    apiCall("/auth/verifyOTP", {
      method: "POST",
      data: { email, otp },
    }),

  // Password Management
  forgetPassword: async (resetToken: string, newPassword: string) =>
    apiCall("/auth/forgetPassword", {
      method: "POST",
      data: { reset_token: resetToken, newPassword },
    }),

  changePassword: async (oldPassword: string, newPassword: string) =>
    apiCall("/auth/changePassword", {
      method: "POST",
      data: { oldPassword, newPassword },
    }),

  // Profile
  getProfile: async (ceaCode: string) =>
    apiCall(`/auth/profile/${ceaCode}`, {
      method: "GET",
    }),

  updateProfile: async (profileData: Record<string, any>) =>
    apiCall("/auth/profile", {
      method: "PUT",
      data: profileData,
    }),

  getCurrentUser: async () =>
    apiCall("/auth/me", {
      method: "GET",
    }),

  // Participated Events
  getParticipatedEvents: async (cseaCode: string) =>
    apiCall(`/events/participant/${cseaCode}`, {
      method: "GET",
    }),

  // Certificates
  getCertificates: async (cseaCode: string) =>
    apiCall(`/users/${cseaCode}/certificates`, {
      method: "GET",
    }),
};

// ── ADMIN ENDPOINTS ──
export const adminAPI = {
  // Admin Login
  login: async (email: string, password: string) =>
    apiCall("/admin/login", {
      method: "POST",
      data: { email, password },
    }),

  logout: async () =>
    apiCall("/admin/logout", {
      method: "POST",
    }),

  // Get Current Admin
  getCurrentAdmin: async () =>
    apiCall("/admin/me", {
      method: "GET",
    }),
};

export default apiCall;
