import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "./tests/browser",
  workers: 1,
  timeout: 60000,
  expect: { timeout: 10000 },
  use: {
    baseURL: "http://127.0.0.1:4189/dark-souls-portfolio/",
    viewport: { width: 1158, height: 901 },
    headless: !!process.env.CI,
    screenshot: "only-on-failure",
    actionTimeout: 10000,
  },
  webServer: {
    command:
      "node node_modules/vite/bin/vite.js preview --host 127.0.0.1 --port 4189 --strictPort --base /dark-souls-portfolio/",
    url: "http://127.0.0.1:4189/dark-souls-portfolio/",
  },
});
