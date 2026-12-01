import { expect, test } from "@playwright/test";

const routes = [
    "/",
    "/learn/",
    "/projects/",
    "/hackathons/",
    "/about/",
    "/contact/",
    "/faq/",
    "/pricing/",
    "/notifications/",
    "/terms/",
    "/privacy/",
    "/cookies/",
    "/refunds/"
];

for (const route of routes) {
    test(`native footer ${route}`, async ({ page }) => {
        await page.goto(route, { waitUntil: "load" });
        const footer = page.locator("footer[data-kc-native-footer]");
        await expect(footer).toHaveCount(1);
        await expect(page.locator("x-dc footer[data-kc-native-footer]")).toHaveCount(0);
        await expect(footer.locator("#kc-news")).toBeDisabled();
        await expect(footer.getByRole("button", { name: "Notify me" })).toBeDisabled();
        await expect(footer.locator("#kc-news-status")).toBeVisible();
        await expect(footer.locator('a[href="/learn"]')).toHaveText("Learn");
        await expect(footer.locator('a[href="/notifications"]')).toHaveText("Notifications");
        await expect(footer.locator('a[href="/refunds"]')).toHaveText("Refund Policy");
        await expect(footer.locator("sc-if, sc-for, [sc-camel-on-click]")).toHaveCount(0);
    });
}
