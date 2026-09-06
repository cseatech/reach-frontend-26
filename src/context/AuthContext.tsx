import React, { createContext, useContext, useState, useEffect } from 'react';

export type UserRole = 'public' | 'admin' | 'superadmin';

export interface AuthUser {
    cseaCode?: string;
    adminId?: number;
    name: string;
    email: string;
    role: UserRole;
    privileged?: boolean;
    token?: string;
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
 * Parses JWT Base64Url payload in browser
 */
export function parseJwt(token: string): JwtPayload | null {
    try {
        const base64Url = token.split('.')[1];
        if (!base64Url) return null;
        const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
        const jsonPayload = decodeURIComponent(
            atob(base64)
                .split('')
                .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
                .join('')
        );
        return JSON.parse(jsonPayload);
    } catch {
        return null;
    }
}

/**
 * Extracts UserRole from JWT token payload
 */
export function getRoleFromToken(token?: string | null): UserRole {
    if (!token) return 'public';
    const decoded = parseJwt(token);
    if (!decoded) {
        // Fallback for mock preview tokens
        if (token.includes('superadmin')) return 'superadmin';
        if (token.includes('admin')) return 'admin';
        return 'public';
    }

    if (decoded.role === 'admin' && decoded.privileged) return 'superadmin';
    if (decoded.role === 'superadmin') return 'superadmin';
    if (decoded.role === 'admin') return 'admin';
    return 'public';
}

interface AuthContextType {
    role: UserRole;
    tokenRole: UserRole;
    user: AuthUser | null;
    setRole: (role: UserRole) => void;
    loginAs: (userData: AuthUser) => void;
    logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [role, setRoleState] = useState<UserRole>('public');
    const [user, setUser] = useState<AuthUser | null>(null);

    useEffect(() => {
        const savedToken =
            localStorage.getItem('sync_auth_token') || sessionStorage.getItem('sync_auth_token');

        if (savedToken) {
            const extractedRole = getRoleFromToken(savedToken);
            const decoded = parseJwt(savedToken);

            setRoleState(extractedRole);
            localStorage.setItem('sync_user_role', extractedRole);

            if (extractedRole === 'superadmin') {
                setUser({
                    adminId: decoded?.admin_id || 1,
                    name: decoded?.name || 'Super Admin (Kamalesh)',
                    email: decoded?.email || 'chairman@csea.ceg',
                    role: 'superadmin',
                    privileged: true,
                    token: savedToken,
                });
            } else if (extractedRole === 'admin') {
                setUser({
                    adminId: decoded?.admin_id || 2,
                    name: decoded?.name || 'Event Admin (Varshini)',
                    email: decoded?.email || 'techlead@csea.ceg',
                    role: 'admin',
                    privileged: false,
                    token: savedToken,
                });
            } else {
                setUser({
                    cseaCode: decoded?.csea_code || 'CSEA-2026-001',
                    name: decoded?.name || 'Aravind Swamy',
                    email: decoded?.email || 'aravind@ceg.annauniv.edu',
                    role: 'public',
                    token: savedToken,
                });
            }
        } else {
            const savedRole = (localStorage.getItem('sync_user_role') as UserRole) || 'public';
            setRoleState(savedRole);
        }
    }, []);

    const tokenRole = user?.token ? getRoleFromToken(user.token) : getRoleFromToken(localStorage.getItem('sync_auth_token'));

    const setRole = (newRole: UserRole) => {
        setRoleState(newRole);
        localStorage.setItem('sync_user_role', newRole);

        if (newRole === 'superadmin') {
            const mockSuperAdmin: AuthUser = {
                adminId: 1,
                name: 'Super Admin (Kamalesh)',
                email: 'chairman@csea.ceg',
                role: 'superadmin',
                privileged: true,
                token: 'mock-superadmin-jwt-token',
            };
            setUser(mockSuperAdmin);
            localStorage.setItem('sync_auth_token', mockSuperAdmin.token!);
        } else if (newRole === 'admin') {
            const mockAdmin: AuthUser = {
                adminId: 2,
                name: 'Event Admin (Varshini)',
                email: 'techlead@csea.ceg',
                role: 'admin',
                privileged: false,
                token: 'mock-admin-jwt-token',
            };
            setUser(mockAdmin);
            localStorage.setItem('sync_auth_token', mockAdmin.token!);
        } else {
            const mockUser: AuthUser = {
                cseaCode: 'CSEA-2026-001',
                name: 'Aravind Swamy',
                email: 'aravind@ceg.annauniv.edu',
                role: 'public',
                token: 'mock-user-jwt-token',
            };
            setUser(mockUser);
            localStorage.setItem('sync_auth_token', mockUser.token!);
        }
    };

    const loginAs = (userData: AuthUser) => {
        setUser(userData);
        const extractedRole = userData.token ? getRoleFromToken(userData.token) : userData.role;
        setRoleState(extractedRole);
        if (userData.token) {
            localStorage.setItem('sync_auth_token', userData.token);
        }
        localStorage.setItem('sync_user_role', extractedRole);
    };

    const logout = () => {
        setUser(null);
        setRoleState('public');
        localStorage.removeItem('sync_auth_token');
        sessionStorage.removeItem('sync_auth_token');
        localStorage.removeItem('sync_user_role');
    };

    return (
        <AuthContext.Provider value={{ role, tokenRole, user, setRole, loginAs, logout }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};
