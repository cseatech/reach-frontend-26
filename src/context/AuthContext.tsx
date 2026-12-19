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

export interface User {
  id?: string | number;
  user_id?: string | number;
  email: string;
  name?: string;
  cseaCode?: string;
  adminId?: number;
  admin_id?: number;
  privileged?: boolean;

  [key: string]: any;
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
  verifyOTP: (email: string, otp: string) => Promise<void>;
  resetPassword: (newPassword: string) => Promise<void>;
  changePasswordUser: (oldPassword: string, newPassword: string) => Promise<void>;
  getProfile: (ceaCode: string) => Promise<User>;
  updateProfile: (data: Record<string, any>) => Promise<void>;
  // Admin auth
  loginAdmin: (email: string, password: string) => Promise<void>;
  // Common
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


        const userData =
          response.data?.user ||
          response.user ||
          null;

        if (!userData) {
          throw new Error(
            "No user data in login response"
          );
        }

        localStorage.setItem("user", "yes");
        setUser(userData);
        setIsLoading(false);
      } catch (err) {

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

        localStorage.setItem("user", "no");
        setUser(userData);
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


  /* =======================================================
     FETCH CURRENT USER
     ======================================================= */

  const fetchCurrentUser = useCallback(
    async () => {
      setIsLoading(true);
      clearError();

      try {
        const userType = localStorage.getItem("user");

        if (userType === "yes") {
          const response = await authAPI.getCurrentUser();
          const userData =
            response.user ||
            response.data?.user ||
            response.data ||
            null;

          setUser(userData);
          return;
        }

        if (userType === "no") {
          const response = await adminAPI.getCurrentAdmin();
          const userData =
            response.user ||
            response.data?.user ||
            response.data ||
            null;

          setUser(userData);
          return;
        }

        /*
         * First try normal user authentication.
         */
        // try {
        //   const response =
        //     await authAPI.getCurrentUser();

        //   const userData =
        //     response.user ||
        //     response.data?.user ||
        //     response.data ||
        //     null;

        //   if (userData) {
        //     setUser(userData);
        //     return;
        //   }
        // } catch {
        //   /*
        //    * Not a normal user.
        //    * Try admin authentication below.
        //    */
        // }

        // /*
        //  * Try admin authentication.
        //  */
        // try {
        //   const response =
        //     await adminAPI.getCurrentAdmin();

        //   const userData =
        //     response.user ||
        //     response.data?.user ||
        //     response.data ||
        //     null;

        //   if (userData) {
        //     setUser(userData);
        //     return;
        //   }
        // } catch {
        //   /*
        //    * No authenticated session.
        //    */
        // }

        setUser(null);
      } catch {
        setUser(null);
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
    const isAdmin = user?.admin_id != null || user?.adminId != null;

    const logoutRequest = isAdmin
      ? adminAPI.logout()
      : authAPI.logout();

    /*
     * Immediately clear frontend state.
     */
    localStorage.removeItem("user");
    setUser(null);
    clearError();

    /*
     * The actual backend logout is still called.
     */
    void logoutRequest.catch(
      () => undefined
    );
  }, [clearError, user]);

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