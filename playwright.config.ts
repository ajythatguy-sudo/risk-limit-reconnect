import { defineConfig } from 'playwright/test';

export default defineConfig({
  testMatch: 'limits.spec.ts',
  use: {
    browserName: 'chromium',
    channel: process.env.USE_SYSTEM_CHROME === '1' ? 'chrome' : undefined,
    trace: 'retain-on-failure',
  },
});
