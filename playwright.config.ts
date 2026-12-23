import { defineConfig, devices } from '@playwright/test';

const port = 4329;

// 빌드 결과(dist)를 검사한다. 먼저 `npm run build`를 실행한다.
export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  use: { ...devices['Desktop Chrome'], actionTimeout: 5_000, baseURL: `http://localhost:${port}` },
  webServer: { command: `npm run preview -- --ignore-lock --port ${port}`, port },
});
