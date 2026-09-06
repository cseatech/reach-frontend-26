import React, { createContext, useContext, useState, useCallback, useEffect, ReactNode } from "react";
import { authAPI, adminAPI } from "../services/api";

interface User {
  id: string;
  email: string;
  role: "user" | "admin" | "superadmin";
  [key: string]: any;
}

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isInitialized: boolean;
  isLoading: boolean;
  error: string | null;
  // User auth
  registerUser: (registrationData: Record<string, unknown>) => Promise<void>;
  verifyRegisterUser: (email: string, otp: string) => Promise<void>;
  loginUser: (email: string, password: string) => Promise<void>;
  getOTP: (email: string) => Promise<void>;
  verifyOTP: (email: string, otp: string) => Promise<void>;
  resetPassword: (newPassword: string) => Promise<void>;
  changePasswordUser: (oldPassword: string, newPassword: string) => Promise<void>;
  getProfile: (ceaCode: string) => Promise<User>;
  updateProfile: (data: Record<string, any>) => Promise<void>;
  // Admin auth
  loginAdmin: (email: string, password: string) => Promise<void>;
  changePasswordAdmin: (oldPassword: string, newPassword: string) => Promise<void>;
  // Common
  logout: () => void;
  fetchCurrentUser: () => Promise<void>;
  clearError: () => void;
  setError: (message: string) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isInitialized, setIsInitialized] = useState(false);
  const [resetToken, setResetToken] = useState<string | null>(null);

  const clearError = useCallback(() => setError(null), []);

  const handleError = (err: any) => {
    const message = err instanceof Error ? err.message : "An error occurred";
    setError(message);
    setIsLoading(false);
  };

  // User Registration
  const registerUser = useCallback(async (registrationData: Record<string, unknown>) => {
    setIsLoading(true);
    clearError();
    try {
      await authAPI.initiateRegistration(registrationData);
      setIsLoading(false);
    } catch (err) {
      handleError(err);
      throw err;
    }
  }, [clearError]);

  const verifyRegisterUser = useCallback(async (email: string, otp: string) => {
    setIsLoading(true);
    clearError();
    try {
      await authAPI.verifyRegistration(email, otp);
      setIsLoading(false);
    } catch (err) {
      handleError(err);
      throw err;
    }
  }, [clearError]);

  // User Login
  const loginUser = useCallback(async (email: string, password: string) => {
    setIsLoading(true);
    clearError();
    try {
      const response = await authAPI.login(email, password);
      console.log("Login Response:", response);
      const userData =  response.data?.user || null;
      console.log("Extracted User Data:", userData);
      if (userData) {
        setUser(userData);
        console.log("User set successfully");
      } else {
        throw new Error("No user data in response");
      }
      setIsLoading(false);
    } catch (err) {
      console.error("Login Error:", err);
      handleError(err);
    }
  }, [clearError]);

  // Get OTP
  const getOTP = useCallback(async (email: string) => {
    setIsLoading(true);
    clearError();
    try {
      await authAPI.getOTP(email);
      setIsLoading(false);
    } catch (err) {
      handleError(err);
    }
  }, [clearError]);

  // Verify OTP
  const verifyOTP = useCallback(async (email: string, otp: string) => {
    setIsLoading(true);
    clearError();
    try {
      const response = await authAPI.verifyOTP(email, otp);
      const token = response.data?.resetToken;
      if (token) {
        // throw new Error("Password reset token was not returned");
        setResetToken(token);
      }
      setIsLoading(false);
    } catch (err) {
      handleError(err);
    }
  }, [clearError]);

  // Reset Password
  const resetPassword = useCallback(
    async (newPassword: string) => {
      setIsLoading(true);
      clearError();
      try {
        if (!resetToken) {
          throw new Error("Password reset session has expired");
        }
        await authAPI.forgetPassword(resetToken, newPassword);
        setResetToken(null);
        setIsLoading(false);
      } catch (err) {
        handleError(err);
      }
    },
    [clearError, resetToken]
  );

  // Change Password (User)
  const changePasswordUser = useCallback(
    async (oldPassword: string, newPassword: string) => {
      setIsLoading(true);
      clearError();
      try {
        await authAPI.changePassword(oldPassword, newPassword);
        setIsLoading(false);
      } catch (err) {
        handleError(err);
        throw err;
      }
    },
    [clearError]
  );

  // Get Profile
  const getProfile = useCallback(async (ceaCode: string): Promise<User> => {
    setIsLoading(true);
    clearError();
    try {
      const response = await authAPI.getProfile(ceaCode);
      setIsLoading(false);
      return response.user || response.data;
    } catch (err) {
      handleError(err);
      throw err;
    }
  }, [clearError]);

  // Update Profile
  const updateProfile = useCallback(async (data: Record<string, any>) => {
    setIsLoading(true);
    clearError();
    try {
      const response = await authAPI.updateProfile(data);
      const updatedData =
        response.user ||
        response.data?.user ||
        response.data?.profile ||
        response.data ||
        data;
      setUser((prevUser) => (prevUser ? { ...prevUser, ...updatedData } : updatedData));
      setIsLoading(false);
    } catch (err) {
      handleError(err);
      throw err;
    }
  }, [clearError]);

  // Admin Login
  const loginAdmin = useCallback(async (email: string, password: string) => {
    setIsLoading(true);
    clearError();
    try {
      const response = await adminAPI.login(email, password);
      const userData = response.user || response.data?.user || null;
      if (userData) {
        setUser(userData);
      } else {
        throw new Error("No user data in response");
      }
      setIsLoading(false);
    } catch (err) {
      handleError(err);
    }
  }, [clearError]);

  // Change Password (Admin)
  const changePasswordAdmin = useCallback(
    async (oldPassword: string, newPassword: string) => {
      setIsLoading(true);
      clearError();
      try {
        await adminAPI.changePassword(oldPassword, newPassword);
        setIsLoading(false);
      } catch (err) {
        handleError(err);
        throw err;
      }
    },
    [clearError]
  );

  // Fetch Current User
  const fetchCurrentUser = useCallback(async () => {
    setIsLoading(true);
    clearError();
    try {
      try {
        const response = await authAPI.getCurrentUser();
        const userData = response.user || response.data?.user || response.data || null;
        if (userData) {
          setUser(userData);
        }
      } catch {
        const response = await adminAPI.getCurrentAdmin();
        const userData = response.user || response.data?.user || response.data || null;
        if (userData) {
          setUser(userData);
        }
      }
    } catch {
      setUser(null);
    } finally {
      setIsLoading(false);
      setIsInitialized(true);
    }
  }, [clearError]);

  useEffect(() => {
    void fetchCurrentUser();
  }, [fetchCurrentUser]);

  // Logout
  const logout = useCallback(() => {
    const logoutRequest = user?.role === "admin" || user?.role === "superadmin"
      ? adminAPI.logout()
      : authAPI.logout();
    setUser(null);
    void logoutRequest.catch(() => undefined);
    clearError();
  }, [clearError, user]);

  const value: AuthContextType = {
    user,
    isAuthenticated: !!user,
    isInitialized,
    isLoading,
    error,
    registerUser,
    verifyRegisterUser,
    loginUser,
    getOTP,
    verifyOTP,
    resetPassword,
    changePasswordUser,
    getProfile,
    updateProfile,
    loginAdmin,
    changePasswordAdmin,
    logout,
    fetchCurrentUser,
    clearError,
    setError,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return context;
};
