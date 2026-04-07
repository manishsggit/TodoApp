declare module 'react-native-config' {
  export interface NativeConfig {
    API_URL: string;
    API_TIMEOUT: string;
    APP_ENV: string;
    APP_NAME: string;
    ENABLE_LOGGING?: string;
    ENABLE_ANALYTICS?: string;
    AUTH_CLIENT_ID?: string;
    AUTH_CLIENT_SECRET?: string;
    GOOGLE_MAPS_API_KEY?: string;
    STRIPE_PUBLIC_KEY?: string;
  }

  export const Config: NativeConfig;
  export default Config;
}
