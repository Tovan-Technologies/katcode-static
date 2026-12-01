import { expect, test } from "@playwright/test";
import type { Page } from "@playwright/test";

const first = {
    id: "test-first",
    title: "First test project",
    description: "A test-only project.",
    category: "Java",
    code: "if (value > 0) {}",
    mark: ".java",
    shape: "decision",
    status: "available",
    freeToStart: true,
    kind: "module",
    featured: true,
    moduleTitle: "Test Foundations",
    topics: ["Decisions"],
    duration: "About 1 hour",
    level: "Starter",
    input: "Test input",
    output: "Test output",
    repositorySlug: "test-first",
    milestones: [
        { title: "Read input", description: "Read the data." },
        { title: "Verify", description: "Check the result." }
    ],
    accessNote: "Included in the test module",
    priceMinor: null
};
const second = {
    ...first,
    id: "test-second",
    title: "Second test project",
    repositorySlug: "test-second",
    shape: "process",
    featured: false
};
const guided = {
    ...first,
    id: "test-guided",
    title: "Guided test project",
    repositorySlug: "test-guided",
    shape: "end",
    kind: "guided",
    featured: false,
    moduleTitle: "",
    priceMinor: 4900,
    accessNote: "Once-off test purchase"
};
const catalogue = { schemaVersion: 1, items: [first, second, guided] };

async function mockCatalogue(page: Page, fail = false): Promise<void> {
    await page.route("**/projects/", async (route) => {
        if (!route.request().isNavigationRequest()) {
            await route.continue();
            return;
        }
        const response = await route.fetch();
        const html = (await response.text()).replace(
            /data-projects-url="[^"]*"/,
            'data-projects-url="/__test/projects.json"'
        );
        await route.fulfill({ response, body: html });
    });
    await page.route("**/__test/projects.json", (route) =>
        fail ? route.fulfill({ status: 503 }) : route.fulfill({ json: catalogue })
    );
}

test("native Projects filters and opens project details", async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));
    await page.emulateMedia({ reducedMotion: "reduce" });
    await mockCatalogue(page);
    await page.goto("/projects/");
    await expect(page).toHaveTitle("Projects | KATCODE");
    await expect(page.locator("x-dc, sc-if, sc-for, script[type='text/x-dc']")).toHaveCount(0);
    await expect(page.locator(".pp-grid .pp-card")).toHaveCount(3);
    await expect(page.locator(".pp-feat .pp-title")).toHaveText(first.title);
    await expect(page.locator(".pp-feat .pp-fms li")).toHaveCount(2);
    await expect(page.locator(".pp-tiles .pp-tile")).toHaveCount(2);
    await page.getByRole("button", { name: "Guided projects 1", exact: true }).click();
    await expect(page.locator(".pp-grid .pp-card")).toHaveCount(1);
    await page.locator(".pp-grid .pp-cbtn").click();
    await expect(page.locator(".pp-dh1")).toHaveText(guided.title);
    await expect(page.locator("#projects-detail-price b")).toContainText("49");
    await expect(page.locator(".pp-ladder li")).toHaveCount(2);
    await expect(page.locator(".pp-dmore")).toBeHidden();
    await page.locator(".pp-back").click();
    await expect(page.locator(".pp-grid .pp-card")).toHaveCount(1);
    await page.getByRole("button", { name: "All 3", exact: true }).click();
    await page.locator(".pp-feat .pp-cbtn").click();
    await expect(page.locator(".pp-dh1")).toHaveText(first.title);
    await expect(page.locator(".pp-dshape")).toHaveAttribute(
        "src",
        "/assets/images/shapes/decision.png"
    );
    await page.locator(".pp-mcard").click();
    await expect(page.locator(".pp-dh1")).toHaveText(second.title);
    await expect(page.locator(".pp-dshape")).toHaveAttribute(
        "src",
        "/assets/images/shapes/process.png"
    );
    await page.locator(".pp-back").click();
    await page.locator(".kc-fq").nth(1).click();
    await expect(page.locator(".kc-fq").nth(1)).toHaveAttribute("aria-expanded", "true");
    await expect(page.locator(".kv-chap")).toHaveCount(5);
    await page.emulateMedia({ colorScheme: "dark" });
    await expect(page.locator("#kc-projects")).toHaveAttribute("data-theme", "dark");
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
        true
    );
    expect(errors).toEqual([]);
});

test("Projects catalogue failures can be retried", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await mockCatalogue(page, true);
    await page.goto("/projects/");
    await expect(page.locator("#projects-message")).toContainText("Unable to load");
    await page.unroute("**/__test/projects.json");
    await page.route("**/__test/projects.json", (route) => route.fulfill({ json: catalogue }));
    await page.getByRole("button", { name: "Try again" }).click();
    await expect(page.locator(".pp-grid .pp-card")).toHaveCount(3);
});

test("Projects rejects malformed and duplicate catalogue records", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await mockCatalogue(page);
    await page.unroute("**/__test/projects.json");
    await page.route("**/__test/projects.json", (route) =>
        route.fulfill({ json: { schemaVersion: 1, items: [first, first] } })
    );
    await page.goto("/projects/");
    await expect(page.locator("#projects-message")).toContainText("Unable to load");
    await expect(page.locator(".pp-grid .pp-card")).toHaveCount(0);
});

test("Projects fits a 320px viewport including the shared footer", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 900 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await mockCatalogue(page);
    await page.goto("/projects/");
    await expect(page.locator(".pp-grid .pp-card")).toHaveCount(3);
    await page.evaluate(() => document.fonts.ready);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
        true
    );
});
