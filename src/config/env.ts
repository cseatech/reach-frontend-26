// Environment variables configuration
// All VITE_ prefixed variables are automatically exposed by Vite

interface EnvConfig {
  apiUrl: string;
  appName: string;
  appVersion: string;
}

export const env: EnvConfig = {
  apiUrl: import.meta.env.VITE_API_URL || "http://localhost:3000/api",
  appName: import.meta.env.VITE_APP_NAME || "CSEA Authentication",
  appVersion: import.meta.env.VITE_APP_VERSION || "1.0.0",
};

// Validate required environment variables
export function validateEnv(): void {
  if (!env.apiUrl) {
    console.warn("VITE_API_URL is not set, using default: http://localhost:3000/api");
  }
}

export default env;
