import React from "react";
import type { ReactNode } from "react";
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
/**
 * Parses JWT Base64Url payload in browser.
 */
export declare function parseJwt(token: string): JwtPayload | null;
/**
 * Converts backend/token role into the role expected
 * by the frontend.
 */
export declare function getRoleFromToken(token?: string | null): UserRole;
interface AuthContextType {
    user: User | null;
    isAuthenticated: boolean;
    isInitialized: boolean;
    isLoading: boolean;
    error: string | null;
    role: UserRole;
    tokenRole: UserRole;
    setRole: (role: UserRole) => void;
    loginAs: (userData: AuthUser) => void;
    registerUser: (registrationData: Record<string, unknown>) => Promise<void>;
    verifyRegisterUser: (email: string, otp: string) => Promise<void>;
    loginUser: (email: string, password: string) => Promise<void>;
    getOTP: (email: string) => Promise<void>;
    verifyOTP: (email: string, otp: string) => Promise<void>;
    resetPassword: (newPassword: string) => Promise<void>;
    changePasswordUser: (oldPassword: string, newPassword: string) => Promise<void>;
    getProfile: (ceaCode: string) => Promise<User>;
    updateProfile: (data: Record<string, any>) => Promise<void>;
    loginAdmin: (email: string, password: string) => Promise<void>;
    logout: () => void;
    fetchCurrentUser: () => Promise<void>;
    clearError: () => void;
    setError: (message: string) => void;
}
export declare const AuthProvider: React.FC<{
    children: ReactNode;
}>;
export declare const useAuth: () => AuthContextType;
export {};
