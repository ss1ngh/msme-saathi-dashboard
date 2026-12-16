import fs from "node:fs";
import { defineConfig } from "@playwright/test";

const chromePath = process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE;
const executablePath =
  chromePath && fs.existsSync(chromePath)
    ? chromePath
    : fs.existsSync("/usr/bin/google-chrome")
      ? "/usr/bin/google-chrome"
      : undefined;

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: false,
  workers: 1,
  timeout: 45_000,
  expect: { timeout: 12_000 },
  reporter: [["list"]],
  use: {
    baseURL: "http://127.0.0.1:3100",
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
    launchOptions: executablePath
      ? { executablePath, args: ["--no-sandbox"] }
      : {},
  },
  webServer: {
    command: "pnpm exec next dev --port 3100 --hostname 127.0.0.1",
    url: "http://127.0.0.1:3100",
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
    env: {
      DATA_SOURCE: "demo",
      NEXT_TELEMETRY_DISABLED: "1",
    },
  },
});
