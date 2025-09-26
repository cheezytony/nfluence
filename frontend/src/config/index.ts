// Frontend configuration
export const config = {
  // Application
  appName: import.meta.env.VITE_APP_NAME || 'Nfluence',
  environment: import.meta.env.VITE_APP_ENV || 'development',
  isProduction: import.meta.env.PROD,
  isDevelopment: import.meta.env.DEV,

  // API
  apiBaseUrl: import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api',

  // Authentication
  jwtStorageKey: import.meta.env.VITE_JWT_STORAGE_KEY || 'nfluence_jwt',

  // External Services
  paystackPublicKey: import.meta.env.VITE_PAYSTACK_PUBLIC_KEY || '',

  // Feature Flags
  enableAnalytics: import.meta.env.VITE_ENABLE_ANALYTICS === 'true',
  enableErrorReporting: import.meta.env.VITE_ENABLE_ERROR_REPORTING === 'true',

  // File Upload
  maxFileSize: parseInt(import.meta.env.VITE_MAX_FILE_SIZE || '10485760'), // 10MB
  supportedFormats: (import.meta.env.VITE_SUPPORTED_FORMATS || 'jpg,jpeg,png,mp4,mov').split(','),
};

// Validation for required configuration
const requiredConfig = ['paystackPublicKey'];
const missingConfig = requiredConfig.filter((key) => !config[key as keyof typeof config]);

if (missingConfig.length > 0 && config.isProduction) {
  throw new Error(`Missing required configuration: ${missingConfig.join(', ')}`);
}

export default config;
