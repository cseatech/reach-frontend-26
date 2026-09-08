interface EnvConfig {
    apiUrl: string;
    appName: string;
    otpTimerSeconds: number;
}
export declare const env: EnvConfig;
export declare function validateEnv(): void;
export default env;
