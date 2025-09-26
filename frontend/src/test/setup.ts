// Test utilities and setup
import { beforeAll, afterEach } from 'vitest';
import { cleanup } from '@testing-library/vue';
import { createApp } from 'vue';
import { createPinia } from 'pinia';
import { createRouter, createWebHistory } from 'vue-router';
import { QueryClient, VueQueryPlugin } from '@tanstack/vue-query';
import '@testing-library/jest-dom';

// Extend global types
declare global {
  function createTestApp(
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    component: any,
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    options?: any,
  ): {
    app: ReturnType<typeof createApp>;
    router: ReturnType<typeof createRouter>;
    pinia: ReturnType<typeof createPinia>;
    queryClient: QueryClient;
  };
}

// Clean up after each test
afterEach(() => {
  cleanup();
});

// Global test setup
beforeAll(() => {
  // Set up global test environment
  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    value: (query: string) => ({
      matches: false,
      media: query,
      onchange: null,
      addListener: () => {},
      removeListener: () => {},
      addEventListener: () => {},
      removeEventListener: () => {},
      dispatchEvent: () => {},
    }),
  });

  // Mock ResizeObserver
  global.ResizeObserver = class ResizeObserver {
    observe() {}
    unobserve() {}
    disconnect() {}
  };

  // Setup global test utilities
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  global.createTestApp = (component: any, options: any = {}) => {
    const app = createApp(component);

    // Setup Pinia store
    const pinia = createPinia();
    app.use(pinia);

    // Setup Vue Router
    const router = createRouter({
      history: createWebHistory(),
      routes: options.routes || [],
    });
    app.use(router);

    // Setup Vue Query
    const queryClient = new QueryClient({
      defaultOptions: {
        queries: {
          retry: false,
          gcTime: 0,
        },
        mutations: {
          retry: false,
        },
      },
    });
    app.use(VueQueryPlugin, { queryClient });

    return { app, router, pinia, queryClient };
  };
});

// Mock environment variables for tests
Object.defineProperty(import.meta, 'env', {
  value: {
    ...import.meta.env,
    VITE_APP_ENV: 'test',
    VITE_API_BASE_URL: 'http://localhost:3001/api',
  },
});
