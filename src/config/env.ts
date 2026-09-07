
interface EnvConfig {
  apiUrl: string;
  appName: string;
  otpTimerSeconds: number;
}

export const env: EnvConfig = {
  apiUrl: import.meta.env.VITE_API_URL || "http://localhost:3000/api/v1",
  appName: import.meta.env.VITE_APP_NAME || "CSEA Authentication",
  otpTimerSeconds:
    Number(import.meta.env.VITE_OTP_TIMER_SECONDS) ||
    (Number(import.meta.env.VITE_OTP_TIMER_MINUTES)
      ? Number(import.meta.env.VITE_OTP_TIMER_MINUTES) * 60
      : 300),
};

// Validate required environment variables
export function validateEnv(): void {
  if (!env.apiUrl) {
    console.warn("VITE_API_URL is not set, using default: http://localhost:3000/api/v1");
  }
}

export default env;
