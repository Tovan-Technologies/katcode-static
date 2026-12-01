import { defineConfig } from "@playwright/test";
import developmentConfig from "./playwright.config";

export default defineConfig({
    ...developmentConfig,

    webServer: {
        command: "python3 -m http.server 4173 --bind 127.0.0.1 --directory _src",
        url: "http://127.0.0.1:4173",
        reuseExistingServer: false,
        timeout: 30000
    }
});
