import { type AxiosRequestConfig } from 'axios';
interface ApiResponse<T = any> {
    success: boolean;
    message?: string;
    data?: T;
    user?: T;
}
declare function apiCall<T = any>(endpoint: string, options?: AxiosRequestConfig): Promise<ApiResponse<T>>;
export declare const authAPI: {
    initiateRegistration: (registrationData: Record<string, unknown>) => Promise<ApiResponse<any>>;
    verifyRegistration: (email: string, otp: string) => Promise<ApiResponse<any>>;
    login: (email: string, password: string) => Promise<ApiResponse<any>>;
    logout: () => Promise<ApiResponse<any>>;
    getOTP: (email: string) => Promise<ApiResponse<any>>;
    verifyOTP: (email: string, otp: string) => Promise<ApiResponse<any>>;
    forgetPassword: (resetToken: string, newPassword: string) => Promise<ApiResponse<any>>;
    changePassword: (oldPassword: string, newPassword: string) => Promise<ApiResponse<any>>;
    getProfile: (ceaCode: string) => Promise<ApiResponse<any>>;
    updateProfile: (profileData: Record<string, any>) => Promise<ApiResponse<any>>;
    getCurrentUser: () => Promise<ApiResponse<any>>;
};
export declare const adminAPI: {
    login: (email: string, password: string) => Promise<ApiResponse<any>>;
    logout: () => Promise<ApiResponse<any>>;
    getCurrentAdmin: () => Promise<ApiResponse<any>>;
};
export default apiCall;
