import { test, expect } from "@playwright/test";

test.setTimeout(180000);

const routes = [
    "/",
    "/learn",
    "/projects",
    "/hackathons",
    "/public-profile",
    "/terms",
    "/privacy",
    "/cookies",
    "/refunds",
    "/about",
    "/contact",
    "/faq",
    "/pricing",
    "/notifications",
    "/404.html",
    "/maintenance"
];

test("shared header and theme on every public page", async ({ page }) => {
    await page.emulateMedia({ colorScheme: "light" });
    for (const route of routes) {
        await page.goto(route, { waitUntil: "domcontentloaded" });
        const header = page.locator("[data-kc-public-shell]");
        await expect(header).toHaveCount(1);
        await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
        await page.emulateMedia({ colorScheme: "dark" });
        await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
        await page.emulateMedia({ colorScheme: "light" });
        await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
        await expect(page.locator(".kc-loader")).toHaveCount(0);
    }
});

test("mobile menu and header direction", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/about");
    const header = page.locator("[data-kc-public-shell]");
    const button = header.locator("[data-kc-menu]");
    await button.click();
    await expect(button).toHaveAttribute("aria-expanded", "true");
    await page.keyboard.press("Escape");
    await expect(button).toHaveAttribute("aria-expanded", "false");
    await page.evaluate(() => window.dispatchEvent(new WheelEvent("wheel", { deltaY: 120 })));
    await expect(header).toHaveClass(/kc-header-hidden/);
    await page.evaluate(() => window.dispatchEvent(new WheelEvent("wheel", { deltaY: -120 })));
    await expect(header).not.toHaveClass(/kc-header-hidden/);
});

test("shared footer fits small screens", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 800 });
    for (const route of routes.filter(
        (value) => !["/public-profile", "/404.html", "/maintenance"].includes(value)
    )) {
        await page.goto(route, { waitUntil: "domcontentloaded" });
        const footer = page.locator("footer[data-kc-native-footer]");
        await expect(footer).toHaveCount(1);
        await page.evaluate(() => document.fonts.ready);
        const overflow = await footer.evaluate(
            (element) => element.scrollWidth > element.clientWidth + 1
        );
        expect(overflow, route).toBe(false);
        await expect(footer.locator("#kc-news")).toBeDisabled();
    }
});

test("legal reading surface and mobile table of contents", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.emulateMedia({ colorScheme: "light" });
    await page.goto("/terms");
    const reading = page.locator(".kc-legal .reading-surface");
    const background = await reading.evaluate(
        (element) => getComputedStyle(element).backgroundColor
    );
    await page.emulateMedia({ colorScheme: "dark" });
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
    expect(await reading.evaluate((element) => getComputedStyle(element).backgroundColor)).toBe(
        background
    );
    const button = page.locator(".toc-mobile");
    await button.click();
    await expect(button).toHaveAttribute("aria-expanded", "true");
    await page.locator("#toc-list a").first().click();
    await expect(button).toHaveAttribute("aria-expanded", "false");
});
