import { defineConfig } from "@playwright/test";

export default defineConfig({
    testDir: "./tests/browser",
    fullyParallel: true,
    workers: 2,
    retries: process.env.CI ? 1 : 0,
    reporter: "list",
    use: {
        baseURL: "http://127.0.0.1:4173",
        browserName: "chromium",
        trace: "retain-on-failure",
        screenshot: "only-on-failure"
    },
    projects: [
        { name: "desktop", use: { viewport: { width: 1440, height: 900 } } },
        {
            name: "mobile",
            use: { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }
        }
    ],
    webServer: {
        command: "npm run serve -- --port=4173",
        url: "http://127.0.0.1:4173",
        reuseExistingServer: false,
        timeout: 120000
    }
});
