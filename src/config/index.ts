import {NativeModules, Platform} from 'react-native';

// Safely import react-native-config with fallback
let Config: any = {};
try {
  const rnConfigModule =
    require('react-native-config').default || require('react-native-config');
  Config =
    rnConfigModule && Object.keys(rnConfigModule).length > 0
      ? rnConfigModule
      : NativeModules?.RNCConfig || {};
} catch (error) {
  console.warn('⚠️ react-native-config not available, using defaults');
  Config = {};
}

/**
 * Environment Configuration
 * This module provides typed access to environment variables
 */

const rawApiUrl = Config.API_URL;
const apiUrl =
  Platform.OS === 'android' && /localhost|127\.0\.0\.1/.test(rawApiUrl)
    ? rawApiUrl
        .replace('localhost', '10.0.2.2')
        .replace('127.0.0.1', '10.0.2.2')
    : rawApiUrl;

export const ENV = {
  // API Configuration
  API_URL: apiUrl || 'https://dummyjson.com',
  API_TIMEOUT: parseInt(Config.API_TIMEOUT || '30000', 10),

  // Feature Flags
  ENABLE_LOGGING: Config.ENABLE_LOGGING === 'true',
  ENABLE_ANALYTICS: Config.ENABLE_ANALYTICS === 'true',

  // App Configuration
  APP_ENV: Config.APP_ENV || 'development',
  APP_NAME: Config.APP_NAME || 'Listo',

  // Authentication (optional)
  AUTH_CLIENT_ID: Config.AUTH_CLIENT_ID,
  AUTH_CLIENT_SECRET: Config.AUTH_CLIENT_SECRET,

  // Third-party Services (optional)
  GOOGLE_MAPS_API_KEY: Config.GOOGLE_MAPS_API_KEY,
  STRIPE_PUBLIC_KEY: Config.STRIPE_PUBLIC_KEY,

  // Helper methods
  isDevelopment: () => Config.APP_ENV === 'development',
  isStaging: () => Config.APP_ENV === 'staging',
  isProduction: () => Config.APP_ENV === 'production',
} as const;

// Log configuration on app start (only in dev)
if (ENV.ENABLE_LOGGING) {
  console.log('📱 App Configuration:', {
    env: ENV.APP_ENV,
    apiUrl: ENV.API_URL,
    logging: ENV.ENABLE_LOGGING,
    analytics: ENV.ENABLE_ANALYTICS,
  });
}

export default ENV;
