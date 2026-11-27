const { defineConfig, devices } = require('@playwright/test');

const baseURL = 'http://127.0.0.1:4178';

module.exports = defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  workers: 2,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  projects: [
    {
      name: 'chromium-desktop',
      testIgnore: '**/*.mobile.spec.js',
      use: { ...devices['Desktop Chrome'], viewport: { width: 1280, height: 800 } },
    },
    {
      name: 'chromium-mobile',
      testIgnore: '**/*.desktop.spec.js',
      use: { ...devices['Pixel 7'] },
    },
  ],
  webServer: {
    command: 'node tests/serve-dist.mjs',
    url: baseURL,
    reuseExistingServer: false,
  },
});
