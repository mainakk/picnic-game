import { defineConfig, devices } from '@playwright/test';

const host = '127.0.0.1';
const port = 43127;
const baseURL = `http://${host}:${port}`;
const chrome = process.env.PICNIC_CHROME === '1';

export default defineConfig({
  testDir: './browser',
  use: {
    ...(chrome ? { ...devices['Desktop Chrome'], channel: 'chrome' } : devices['Desktop Firefox']),
    baseURL,
    trace: 'retain-on-failure'
  },
  webServer: {
    command: 'node server.js',
    env: { HOST: host, PORT: String(port) },
    url: baseURL,
    reuseExistingServer: false
  }
});
