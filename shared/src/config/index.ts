// Shared configuration
export const config = {
  // API endpoints (relative to base URL)
  endpoints: {
    auth: {
      login: '/auth/login',
      register: '/auth/register',
      refresh: '/auth/refresh',
      logout: '/auth/logout',
    },
    users: '/users',
    content: '/content',
    campaigns: '/campaigns',
    brands: '/brands',
    plans: '/plans',
  },

  // Default request configuration
  request: {
    timeout: 30000, // 30 seconds
    retries: 3,
  },

  // Validation rules
  validation: {
    password: {
      minLength: 8,
      requireSpecialChar: true,
      requireNumber: true,
    },
    username: {
      minLength: 3,
      maxLength: 30,
      pattern: /^[a-zA-Z0-9_]+$/,
    },
  },

  // File upload constraints
  upload: {
    maxFileSize: 10 * 1024 * 1024, // 10MB
    allowedImageTypes: ['image/jpeg', 'image/png', 'image/gif', 'image/webp'],
    allowedVideoTypes: ['video/mp4', 'video/quicktime', 'video/x-msvideo'],
  },
};

export default config;
