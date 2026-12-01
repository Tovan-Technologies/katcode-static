import { test, expect } from "@playwright/test";
import type { Page } from "@playwright/test";

const courses = [
    {
        id: "test-java",
        title: "Test Java",
        description: "Test only",
        category: "Java",
        code: "int result = 1;",
        mark: ".java",
        shape: "start",
        status: "available",
        freeToStart: true
    },
    {
        id: "test-python",
        title: "Test Python",
        description: "Test only",
        category: "Python",
        code: "result = 1",
        mark: ".py",
        shape: "decision",
        status: "coming-soon",
        freeToStart: false
    }
];

async function mockCatalogue(page: Page, fail = false): Promise<void> {
    await page.route(/\/__test\/landing-courses\.json$/, (route) =>
        fail
            ? route.fulfill({ status: 503 })
            : route.fulfill({ json: { schemaVersion: 1, items: courses } })
    );
    await page.route(/\/__test\/landing-modules\.json$/, (route) =>
        route.fulfill({ json: { schemaVersion: 1, items: [] } })
    );
    await page.route(/\/__test\/landing-hackathons\.json$/, (route) =>
        route.fulfill({
            json: {
                schemaVersion: 1,
                items: [
                    {
                        id: "test-event",
                        title: "Test upcoming event",
                        description: "Test only",
                        status: "upcoming",
                        featured: true
                    }
                ]
            }
        })
    );
    await page.route(/\/$/, async (route) => {
        if (!route.request().isNavigationRequest()) return route.continue();
        const response = await route.fetch();
        const html = (await response.text())
            .replace(/data-courses-url="[^"]*"/, 'data-courses-url="/__test/landing-courses.json"')
            .replace(/data-modules-url="[^"]*"/, 'data-modules-url="/__test/landing-modules.json"')
            .replace(
                /data-hackathons-url="[^"]*"/,
                'data-hackathons-url="/__test/landing-hackathons.json"'
            );
        await route.fulfill({ response, body: html });
    });
}

test("native Landing preserves the cinematic sequence", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));
    await page.goto("/");
    const root = page.locator("#kc-landing");
    await expect(root).toHaveAttribute("data-phase", "hero");
    await expect(page.locator("x-dc, sc-if, sc-for, helmet, script[type='text/x-dc']")).toHaveCount(
        0
    );
    await expect(page.locator("[data-language]:not([hidden])")).toHaveAttribute(
        "data-language",
        "0"
    );
    await expect(page.locator("[data-language]")).toHaveCount(5);
    for (const phase of ["statement", "learn", "build", "compete"]) {
        await page.waitForTimeout(300);
        await page.keyboard.press("PageDown");
        await expect(root).toHaveAttribute("data-phase", phase);
    }
    await page.keyboard.press("PageDown");
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(0);
    await page.keyboard.press("PageUp");
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBeLessThanOrEqual(2);
    await page.waitForTimeout(300);
    await page.keyboard.press("PageUp");
    await expect(root).toHaveAttribute("data-phase", "build");
    expect(errors).toEqual([]);
});

test("native Landing renders and filters published courses", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await mockCatalogue(page);
    await page.goto("/");
    await expect(page.locator("#kc-crow .kc-ccard")).toHaveCount(2);
    await expect(page.locator("[data-landing-event-title]")).toHaveText(
        "Next: Test upcoming event"
    );
    const catalogue = page.locator("#kc-catalog");
    await catalogue.getByRole("button", { name: "Python", exact: true }).click();
    await expect(page.locator("#kc-crow .kc-ccard")).toHaveCount(1);
    await expect(page.locator("#kc-crow .kc-ctitle")).toHaveText("Test Python");
    await catalogue.getByRole("button", { name: "All", exact: true }).click();
    await expect(page.locator("#kc-crow .kc-ccard")).toHaveCount(2);
    const faq = page.locator("[data-landing-faq]").nth(1);
    await faq.locator("button").click();
    await expect(faq.locator("p")).toBeVisible();
    await expect(page.locator("[data-landing-faq]").first().locator("p")).toBeHidden();
    await page.emulateMedia({ colorScheme: "dark" });
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
});

test("native Landing handles catalogue failure", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await mockCatalogue(page, true);
    await page.goto("/");
    await expect(page.locator("#landing-catalogue-message")).toContainText("Unable to load");
    await expect(page.locator("#kc-crow .kc-ccard")).toHaveCount(0);
    await expect(page.locator("#landing-catalogue-retry")).toBeVisible();
});

test("native Landing rotates through programming language examples", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.goto("/");
    await expect(page.locator('[data-language="0"]')).not.toHaveAttribute("hidden", "");
    await expect(page.locator("[data-language]:not([hidden])")).toHaveAttribute(
        "data-language",
        "1",
        { timeout: 15000 }
    );
});
