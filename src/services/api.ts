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

// Response interceptor
axiosInstance.interceptors.response.use(
  (response) => {
    return response.data;
  },
  async (error) => {
    let message = "API request failed";
    if (error.response?.data instanceof Blob) {
      try {
        const text = await error.response.data.text();
        const json = JSON.parse(text);
        message = json.message || json.error || message;
      } catch {
        message = error.message || message;
      }
    } else {
      message = error.response?.data?.message || error.message || message;
    }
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

  downloadCertificateBlob: async (
    cseaCode: string,
    eventId: number,
    type: "winner" | "participation" | "appreciation" = "winner"
  ): Promise<Blob> => {
    const normalizedType = type === "participation" ? "participation" : "winner";
    const response = await axiosInstance.get(
      `/certificates/download?cseaCode=${encodeURIComponent(cseaCode)}&eventId=${eventId}&type=${normalizedType}`,
      {
        responseType: "blob",
      }
    );
    return response as unknown as Blob;
  },
};

// ── ADMIN ENDPOINTS ──
export const adminAPI = {
  // Admin Login
  login: async (email: string, password: string) =>
    apiCall("/admin/login", {
      method: "POST",
      data: { email, password },
    }),

  // Admin Password Reset
  requestPasswordResetOTP: async (email: string) =>
    apiCall("/admin/auth/getOTP", {
      method: "POST",
      data: { email },
    }),

  verifyPasswordResetOTP: async (email: string, otp: string) =>
    apiCall("/admin/auth/verifyOTP", {
      method: "POST",
      data: { email, otp },
    }),

  resetPassword: async (resetToken: string, newPassword: string) =>
    apiCall("/admin/auth/forgetPassword", {
      method: "POST",
      data: { reset_token: resetToken, newPassword },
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
