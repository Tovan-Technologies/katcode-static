import { expect, test } from "@playwright/test";

const routes = [
    "/",
    "/learn/",
    "/projects/",
    "/hackathons/",
    "/public-profile/",
    "/about/",
    "/contact/",
    "/faq/",
    "/pricing/",
    "/notifications/",
    "/terms/",
    "/privacy/",
    "/cookies/",
    "/refunds/",
    "/404.html",
    "/maintenance/"
];

for (const route of routes) {
    test(`renders ${route}`, async ({ page }) => {
        const errors: string[] = [];
        page.on("pageerror", (error) => errors.push(error.message));
        const response = await page.goto(route, { waitUntil: "load" });
        expect(response?.ok()).toBe(true);
        await expect(page.locator("body")).toBeVisible();
        await expect(page).toHaveTitle(/KATCODE/);
        expect(errors).toEqual([]);
    });
}
