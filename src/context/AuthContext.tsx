import React, {
  createContext,
  useContext,
  useState,
  useCallback,
  useEffect,
} from "react";
import type { ReactNode } from "react";
import { authAPI, adminAPI } from "../services/api";

/* =========================================================
   TYPES
   ========================================================= */

export type UserRole = "public" | "admin" | "superadmin";

export interface User {
  id?: string | number;
  email: string;
  name?: string;
  role: "user" | "admin" | "superadmin";
  cseaCode?: string;
  adminId?: number;
  privileged?: boolean;
  token?: string;

  [key: string]: any;
}

export interface AuthUser {
  id?: string | number;
  cseaCode?: string;
  adminId?: number;
  name: string;
  email: string;
  role: UserRole;
  privileged?: boolean;
  token?: string;

  [key: string]: any;
}

export interface JwtPayload {
  user_id?: number;
  admin_id?: number;
  csea_code?: string;
  email?: string;
  name?: string;
  role?: string;
  privileged?: boolean;
  exp?: number;
}

/* =========================================================
   JWT HELPERS
   ========================================================= */

/**
 * Parses JWT Base64Url payload in browser.
 */
export function parseJwt(token: string): JwtPayload | null {
  try {
    const base64Url = token.split(".")[1];

    if (!base64Url) {
      return null;
    }

    const base64 = base64Url
      .replace(/-/g, "+")
      .replace(/_/g, "/");

    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split("")
        .map(
          (c) =>
            "%" +
            ("00" + c.charCodeAt(0).toString(16)).slice(-2)
        )
        .join("")
    );

    return JSON.parse(jsonPayload);
  } catch {
    return null;
  }
}

/**
 * Converts backend/token role into the role expected
 * by the frontend.
 */
export function getRoleFromToken(
  token?: string | null
): UserRole {
  if (!token) {
    return "public";
  }

  const decoded = parseJwt(token);

  if (!decoded) {
    return "public";
  }

  if (
    decoded.role === "superadmin" ||
    (decoded.role === "admin" && decoded.privileged)
  ) {
    return "superadmin";
  }

  if (decoded.role === "admin") {
    return "admin";
  }

  return "public";
}

/**
 * Converts a backend user object into the frontend role format.
 *
 * Backend:
 *   user / admin / superadmin
 *
 * Frontend:
 *   public / admin / superadmin
 */
function normalizeRole(
  role?: string,
  privileged?: boolean
): UserRole {
  if (
    role === "superadmin" ||
    (role === "admin" && privileged)
  ) {
    return "superadmin";
  }

  if (role === "admin") {
    return "admin";
  }

  return "public";
}

/* =========================================================
   CONTEXT TYPE
   ========================================================= */

interface AuthContextType {
  /* ---------- Authentication state ---------- */

  user: User | null;
  isAuthenticated: boolean;
  isInitialized: boolean;
  isLoading: boolean;
  error: string | null;

  /* ---------- Role compatibility ---------- */

  role: UserRole;
  tokenRole: UserRole;
  setRole: (role: UserRole) => void;
  loginAs: (userData: AuthUser) => void;

  /* ---------- User authentication ---------- */

  registerUser: (
    registrationData: Record<string, unknown>
  ) => Promise<void>;

  verifyRegisterUser: (
    email: string,
    otp: string
  ) => Promise<void>;

  loginUser: (
    email: string,
    password: string
  ) => Promise<void>;

  getOTP: (email: string) => Promise<void>;

  verifyOTP: (
    email: string,
    otp: string
  ) => Promise<void>;

  resetPassword: (
    newPassword: string
  ) => Promise<void>;

  changePasswordUser: (
    oldPassword: string,
    newPassword: string
  ) => Promise<void>;

  getProfile: (
    ceaCode: string
  ) => Promise<User>;

  updateProfile: (
    data: Record<string, any>
  ) => Promise<void>;

  /* ---------- Admin authentication ---------- */

  loginAdmin: (
    email: string,
    password: string
  ) => Promise<void>;

  changePasswordAdmin: (
    oldPassword: string,
    newPassword: string
  ) => Promise<void>;

  /* ---------- Common ---------- */

  logout: () => void;
  fetchCurrentUser: () => Promise<void>;
  clearError: () => void;
  setError: (message: string) => void;
}

/* =========================================================
   CONTEXT
   ========================================================= */

const AuthContext = createContext<
  AuthContextType | undefined
>(undefined);

/* =========================================================
   AUTH PROVIDER
   ========================================================= */

export const AuthProvider: React.FC<{
  children: ReactNode;
}> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);

  const [role, setRoleState] =
    useState<UserRole>("public");

  const [isLoading, setIsLoading] =
    useState(false);

  const [error, setErrorState] =
    useState<string | null>(null);

  const [isInitialized, setIsInitialized] =
    useState(false);

  const [resetToken, setResetToken] =
    useState<string | null>(null);

  /* =======================================================
     ERROR HANDLING
     ======================================================= */

  const clearError = useCallback(() => {
    setErrorState(null);
  }, []);

  const setError = useCallback(
    (message: string) => {
      setErrorState(message);
    },
    []
  );

  const handleError = useCallback(
    (err: unknown) => {
      let message = "An error occurred";

      if (err instanceof Error) {
        message = err.message;
      } else if (
        typeof err === "object" &&
        err !== null &&
        "response" in err
      ) {
        const axiosError = err as any;

        message =
          axiosError.response?.data?.message ||
          axiosError.response?.data?.error ||
          axiosError.message ||
          message;
      }

      setErrorState(message);
      setIsLoading(false);
    },
    []
  );

  /* =======================================================
     USER REGISTRATION
     ======================================================= */

  const registerUser = useCallback(
    async (
      registrationData: Record<string, unknown>
    ) => {
      setIsLoading(true);
      clearError();

      try {
        await authAPI.initiateRegistration(
          registrationData
        );

        setIsLoading(false);
      } catch (err) {
        handleError(err);
        throw err;
      }
    },
    [clearError, handleError]
  );

  /* =======================================================
     VERIFY REGISTRATION OTP
     ======================================================= */

  const verifyRegisterUser = useCallback(
    async (
      email: string,
      otp: string
    ) => {
      setIsLoading(true);
      clearError();

      try {
        await authAPI.verifyRegistration(
          email,
          otp
        );

        setIsLoading(false);
      } catch (err) {
        handleError(err);
        throw err;
      }
    },
    [clearError, handleError]
  );

  /* =======================================================
     USER LOGIN
     ======================================================= */

  const loginUser = useCallback(
    async (
      email: string,
      password: string
    ) => {
      setIsLoading(true);
      clearError();

      try {
        const response =
          await authAPI.login(
            email,
            password
          );

        console.log(
          "Login Response:",
          response
        );

        const userData =
          response.data?.user ||
          response.user ||
          null;

        console.log(
          "Extracted User Data:",
          userData
        );

        if (!userData) {
          throw new Error(
            "No user data in login response"
          );
        }

        setUser(userData);

        const normalizedRole =
          normalizeRole(
            userData.role,
            userData.privileged
          );

        setRoleState(normalizedRole);

        localStorage.setItem(
          "sync_user_role",
          normalizedRole
        );

        console.log(
          "User logged in successfully"
        );

        setIsLoading(false);
      } catch (err) {
        console.error(
          "Login Error:",
          err
        );

        handleError(err);
        throw err;
      }
    },
    [clearError, handleError]
  );

  /* =======================================================
     GET OTP - FORGOT PASSWORD
     ======================================================= */

  const getOTP = useCallback(
    async (email: string) => {
      setIsLoading(true);
      clearError();

      try {
        await authAPI.getOTP(email);

        setIsLoading(false);
      } catch (err) {
        handleError(err);
        throw err;
      }
    },
    [clearError, handleError]
  );

  /* =======================================================
     VERIFY OTP - FORGOT PASSWORD
     ======================================================= */

  const verifyOTP = useCallback(
    async (
      email: string,
      otp: string
    ) => {
      setIsLoading(true);
      clearError();

      try {
        const response =
          await authAPI.verifyOTP(email, otp);

        const token = response.data?.resetToken;

        if (!token) {
          throw new Error(
            "Password reset token was not returned"
          );
        }

        setResetToken(token);
        setIsLoading(false);
      } catch (err) {
        handleError(err);
        throw err;
      }
    },
    [clearError, handleError]
  );

  /* =======================================================
     RESET PASSWORD
     ======================================================= */

  const resetPassword = useCallback(
    async (
      newPassword: string
    ) => {
      setIsLoading(true);
      clearError();

      try {
        if (!resetToken) {
          throw new Error(
            "Password reset session has expired"
          );
        }

        await authAPI.forgetPassword(
          resetToken,
          newPassword
        );

        setResetToken(null);

        setIsLoading(false);
      } catch (err) {
        handleError(err);
        throw err;
      }
    },
    [clearError, handleError, resetToken]
  );

  /* =======================================================
     CHANGE USER PASSWORD
     ======================================================= */

  const changePasswordUser = useCallback(
    async (
      oldPassword: string,
      newPassword: string
    ) => {
      setIsLoading(true);
      clearError();

      try {
        await authAPI.changePassword(
          oldPassword,
          newPassword
        );

        setIsLoading(false);
      } catch (err) {
        handleError(err);
        throw err;
      }
    },
    [clearError, handleError]
  );

  /* =======================================================
     GET PROFILE
     ======================================================= */

  const getProfile = useCallback(
    async (
      ceaCode: string
    ): Promise<User> => {
      setIsLoading(true);
      clearError();

      try {
        const response =
          await authAPI.getProfile(ceaCode);

        const profile =
          response.user ||
          response.data?.user ||
          response.data?.profile ||
          response.data;

        if (!profile) {
          throw new Error(
            "Profile data was not returned"
          );
        }

        setIsLoading(false);

        return profile;
      } catch (err) {
        handleError(err);
        throw err;
      }
    },
    [clearError, handleError]
  );

  /* =======================================================
     UPDATE PROFILE
     ======================================================= */

  const updateProfile = useCallback(
    async (
      data: Record<string, any>
    ) => {
      setIsLoading(true);
      clearError();

      try {
        const response =
          await authAPI.updateProfile(data);

        const updatedData =
          response.user ||
          response.data?.user ||
          response.data?.profile ||
          response.data ||
          data;

        setUser((prevUser) =>
          prevUser
            ? {
                ...prevUser,
                ...updatedData,
              }
            : updatedData
        );

        if (updatedData.role) {
          const normalizedRole =
            normalizeRole(
              updatedData.role,
              updatedData.privileged
            );

          setRoleState(normalizedRole);

          localStorage.setItem(
            "sync_user_role",
            normalizedRole
          );
        }

        setIsLoading(false);
      } catch (err) {
        handleError(err);
        throw err;
      }
    },
    [clearError, handleError]
  );

    /* =======================================================
     ADMIN LOGIN
     ======================================================= */

  const loginAdmin = useCallback(
    async (
      email: string,
      password: string
    ) => {
      setIsLoading(true);
      clearError();

      try {
        const response = await adminAPI.login(
          email,
          password
        );

        const userData =
          response.user ||
          response.data?.user ||
          response.data ||
          null;

        if (!userData) {
          throw new Error(
            "No admin data in login response"
          );
        }

        setUser(userData);

        const normalizedRole = normalizeRole(
          userData.role || "admin",
          userData.privileged
        );

        setRoleState(normalizedRole);

        localStorage.setItem(
          "sync_user_role",
          normalizedRole
        );

        setIsLoading(false);
      } catch (err) {
        handleError(err);
        throw err;
      }
    },
    [clearError, handleError]
  );

  /* =======================================================
     CHANGE ADMIN PASSWORD
     ======================================================= */

  const changePasswordAdmin = useCallback(
    async (
      oldPassword: string,
      newPassword: string
    ) => {
      setIsLoading(true);
      clearError();

      try {
        await adminAPI.changePassword(
          oldPassword,
          newPassword
        );

        setIsLoading(false);
      } catch (err) {
        handleError(err);
        throw err;
      }
    },
    [clearError, handleError]
  );

  /* =======================================================
     FETCH CURRENT USER
     ======================================================= */

  const fetchCurrentUser = useCallback(
    async () => {
      setIsLoading(true);
      clearError();

      try {
        /*
         * First try normal user authentication.
         */
        try {
          const response =
            await authAPI.getCurrentUser();

          const userData =
            response.user ||
            response.data?.user ||
            response.data ||
            null;

          if (userData) {
            setUser(userData);

            const normalizedRole =
              normalizeRole(
                userData.role,
                userData.privileged
              );

            setRoleState(normalizedRole);

            localStorage.setItem(
              "sync_user_role",
              normalizedRole
            );

            return;
          }
        } catch {
          /*
           * Not a normal user.
           * Try admin authentication below.
           */
        }

        /*
         * Try admin authentication.
         */
        try {
          const response =
            await adminAPI.getCurrentAdmin();

          const userData =
            response.user ||
            response.data?.user ||
            response.data ||
            null;

          if (userData) {
            setUser(userData);

            const normalizedRole =
              normalizeRole(
                userData.role || "admin",
                userData.privileged
              );

            setRoleState(normalizedRole);

            localStorage.setItem(
              "sync_user_role",
              normalizedRole
            );

            return;
          }
        } catch {
          /*
           * No authenticated session.
           */
        }

        setUser(null);
        setRoleState("public");
      } catch {
        setUser(null);
        setRoleState("public");
      } finally {
        setIsLoading(false);
        setIsInitialized(true);
      }
    },
    [clearError]
  );

  /* =======================================================
     INITIAL AUTH CHECK
     ======================================================= */

  useEffect(() => {
    void fetchCurrentUser();
  }, [fetchCurrentUser]);

  /* =======================================================
     LOGOUT
     ======================================================= */

  const logout = useCallback(() => {
    const isAdmin =
      user?.role === "admin" ||
      user?.role === "superadmin";

    const logoutRequest = isAdmin
      ? adminAPI.logout()
      : authAPI.logout();

    /*
     * Immediately clear frontend state.
     */
    setUser(null);
    setRoleState("public");
    clearError();

    localStorage.removeItem(
      "sync_user_role"
    );

    /*
     * The actual backend logout is still called.
     */
    void logoutRequest.catch(
      () => undefined
    );
  }, [clearError, user]);

  /* =======================================================
     ROLE COMPATIBILITY
     ======================================================= */

  const setRole = useCallback(
    (newRole: UserRole) => {
      /*
       * This function is retained so older protected
       * components using setRole do not break.
       *
       * IMPORTANT:
       * It no longer creates fake/mock authentication.
       */
      setRoleState(newRole);

      localStorage.setItem(
        "sync_user_role",
        newRole
      );
    },
    []
  );

  /* =======================================================
     LOGIN AS
     ======================================================= */

  const loginAs = useCallback(
    (userData: AuthUser) => {
      /*
       * Compatibility helper for components that may
       * already call loginAs().
       *
       * This does NOT create mock credentials.
       */
      const normalizedRole =
        normalizeRole(
          userData.role,
          userData.privileged
        );

      const convertedUser: User = {
        ...userData,
        role:
          normalizedRole === "public"
            ? "user"
            : normalizedRole,
      };

      setUser(convertedUser);
      setRoleState(normalizedRole);

      if (userData.token) {
        localStorage.setItem(
          "sync_auth_token",
          userData.token
        );
      }

      localStorage.setItem(
        "sync_user_role",
        normalizedRole
      );
    },
    []
  );

  /* =======================================================
     TOKEN ROLE
     ======================================================= */

  const tokenRole =
    user?.token
      ? getRoleFromToken(user.token)
      : role;

  /* =======================================================
     CONTEXT VALUE
     ======================================================= */

  const value: AuthContextType = {
    /* Authentication */
    user,
    isAuthenticated: !!user,
    isInitialized,
    isLoading,
    error,

    /* Role compatibility */
    role,
    tokenRole,
    setRole,
    loginAs,

    /* User authentication */
    registerUser,
    verifyRegisterUser,
    loginUser,
    getOTP,
    verifyOTP,
    resetPassword,
    changePasswordUser,
    getProfile,
    updateProfile,

    /* Admin authentication */
    loginAdmin,
    changePasswordAdmin,

    /* Common */
    logout,
    fetchCurrentUser,
    clearError,
    setError,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

/* =========================================================
   useAuth HOOK
   ========================================================= */

export const useAuth = (): AuthContextType => {
  const context = useContext(
    AuthContext
  );

  if (!context) {
    throw new Error(
      "useAuth must be used within AuthProvider"
    );
  }

  return context;
};