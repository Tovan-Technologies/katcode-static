import { expect, test } from "@playwright/test";
import type { Page } from "@playwright/test";

const next = {
    id: "test-event",
    title: "Test event",
    description: "Test-only event details.",
    status: "upcoming",
    featured: true
};
const catalogue = { schemaVersion: 1, items: [next] };

async function mock(page: Page, endpoint = "/__test/hackathons.json"): Promise<void> {
    await page.route("**/hackathons/", async (route) => {
        if (!route.request().isNavigationRequest()) return route.continue();
        const response = await route.fetch();
        const html = (await response.text()).replace(
            /data-hackathons-url="[^"]*"/,
            `data-hackathons-url="${endpoint}"`
        );
        await route.fulfill({ response, body: html });
    });
}

test("native Hackathons renders event, notifications, FAQ and theme", async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));
    await page.emulateMedia({ reducedMotion: "reduce" });
    await mock(page);
    await page.route("**/__test/hackathons.json", (route) => route.fulfill({ json: catalogue }));
    await page.goto("/hackathons/");
    await expect(page).toHaveTitle("Hackathons | KATCODE");
    await expect(page.locator("x-dc, sc-if, sc-for, script[type='text/x-dc']")).toHaveCount(0);
    await expect(page.locator("#hk-next-title")).toHaveText(`Next: ${next.title}`);
    await expect(page.locator("#hk-next-message")).toHaveText(next.description);
    await expect(page.locator(".hk-win")).toHaveAttribute("aria-label", /Illustrative/);
    await page.getByRole("button", { name: "See the mini hackathon", exact: true }).click();
    await page.getByRole("button", { name: "Hear about the next one", exact: true }).click();
    await expect(page.locator("#kc-hn1")).toBeFocused();
    await page.locator("#kc-hn1").fill("invalid");
    await page.locator("[data-notify-form] button").click();
    await expect(page.locator("#hk-notify-error-1")).toContainText("Enter an email");
    await page.locator("#kc-hn1").fill("test@example.com");
    await page.locator("#kc-hn1").press("Enter");
    await expect(page.locator("#hk-notify-error-1")).toContainText("not connected");
    await page.locator("#kc-hn2").fill("test@example.com");
    await page.locator("[data-notify-bottom] button").click();
    await expect(page.locator("#hk-notify-error-2")).toContainText("not connected");
    await expect(page.locator(".kc-fq").first()).toHaveAttribute("aria-expanded", "true");
    await page.locator(".kc-fq").nth(1).click();
    await expect(page.locator(".kc-fq").first()).toHaveAttribute("aria-expanded", "false");
    await expect(page.locator(".kc-fq").nth(1)).toHaveAttribute("aria-expanded", "true");
    await page.emulateMedia({ colorScheme: "dark" });
    await expect(page.locator("#kc-hackathons")).toHaveAttribute("data-theme", "dark");
    await expect(page.locator(".hk-vbtn")).toHaveAttribute("aria-label", "Play video");
    expect(errors).toEqual([]);
});

test("Hackathons handles unavailable, malformed and empty catalogues", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await mock(page);
    let response: unknown = { schemaVersion: 1, items: [next, next] };
    let fail = true;
    await page.route("**/__test/hackathons.json", (route) =>
        fail ? route.fulfill({ status: 503 }) : route.fulfill({ json: response })
    );
    await page.goto("/hackathons/");
    await expect(page.locator("#hk-next-retry")).toBeVisible();
    fail = false;
    await page.locator("#hk-next-retry").click();
    await expect(page.locator("#hk-next-retry")).toBeVisible();
    await expect(page.locator("#hk-next-message")).toContainText("Unable to load");
    response = { schemaVersion: 1, items: [] };
    await page.locator("#hk-next-retry").click();
    await expect(page.locator("#hk-next-message")).toContainText("No upcoming");
    await expect(page.locator("#hk-next-retry")).toBeHidden();
});

test("Hackathons fits 320px and has no fabricated upcoming event", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 900 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await mock(page, "");
    await page.goto("/hackathons/");
    await expect(page.locator("#hk-next-title")).toHaveText("Next hackathon");
    await page.evaluate(() => document.fonts.ready);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
        true
    );
});
