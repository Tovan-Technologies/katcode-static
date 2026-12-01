import { expect, test } from "@playwright/test";
import type { Page } from "@playwright/test";

const course = {
    id: "test-java",
    title: "Test Java course",
    description: "A test-only course.",
    category: "Java",
    code: "if (value > 0) {}",
    mark: ".java",
    shape: "start",
    status: "available",
    freeToStart: true
};
const module = {
    ...course,
    id: "test-foundations",
    courseId: course.id,
    number: 1,
    title: "Test Foundations",
    metadata: ["Beginner"],
    outline: "Test outline",
    topics: [
        { id: "first", title: "Sequence", shape: "start", lessons: ["Step one"] },
        { id: "second", title: "Decisions", shape: "decision", lessons: ["If", "Else"] }
    ]
};
const upcoming = {
    ...course,
    id: "test-python",
    title: "Test Python course",
    category: "Python",
    mark: ".py",
    status: "coming-soon",
    shape: "decision",
    freeToStart: false
};

async function mockCatalogues(page: Page, failModules = false): Promise<void> {
    await page.route("**/learn/", async (route) => {
        if (!route.request().isNavigationRequest()) {
            await route.continue();
            return;
        }
        const response = await route.fetch();
        const html = (await response.text())
            .replace(/data-courses-url="[^"]*"/, 'data-courses-url="/__test/courses.json"')
            .replace(/data-modules-url="[^"]*"/, 'data-modules-url="/__test/modules.json"');
        await route.fulfill({ response, body: html });
    });
    await page.route("**/__test/courses.json", (route) =>
        route.fulfill({ json: { schemaVersion: 1, items: [course, upcoming] } })
    );
    await page.route("**/__test/modules.json", (route) =>
        failModules
            ? route.fulfill({ status: 503 })
            : route.fulfill({ json: { schemaVersion: 1, items: [module] } })
    );
}

test("native Learn renders, filters and selects topics", async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));
    await page.emulateMedia({ reducedMotion: "reduce" });
    await mockCatalogues(page);
    await page.goto("/learn/");
    await expect(page).toHaveTitle("Learn | KATCODE");
    await expect(page.locator("x-dc, sc-if, sc-for, script[type='text/x-dc']")).toHaveCount(0);
    await expect(page.locator(".lp-mtitle")).toHaveText("Test Foundations");
    await expect(page.locator(".lp-stitle")).toHaveText("Test Python course");
    await page.locator(".lp-course-outline summary").click();
    await page.getByRole("tab", { name: "Sequence" }).click();
    await expect(page.locator(".lp-lessons li")).toHaveCount(1);
    await page.getByRole("tab", { name: "Decisions" }).click();
    await expect(page.locator(".lp-lessons li")).toHaveCount(2);
    await page.getByRole("button", { name: "Python", exact: true }).click();
    await expect(page.locator(".lp-mtitle")).toHaveCount(0);
    await page.locator(".lp-ask").click();
    await page.locator("#lp-nin").fill("invalid");
    await page.locator("#learn-notify-send").click();
    await expect(page.locator(".hk-nerr")).toContainText("Enter an email");
    await page.locator("#lp-nin").fill("test@example.com");
    await page.locator("#learn-notify-send").click();
    await expect(page.locator(".hk-nerr")).toContainText("not connected");
    await page.locator("#learn-notify-close").click();
    await expect(page.locator("#lp-notify")).toBeHidden();
    await page.getByRole("button", { name: "All", exact: true }).click();
    await expect(page.locator(".lp-mtitle")).toHaveCount(1);
    await page.locator(".kc-fq").nth(1).click();
    await expect(page.locator(".kc-fq").nth(1)).toHaveAttribute("aria-expanded", "true");
    await expect(page.locator(".kc-fq").first()).toHaveAttribute("aria-expanded", "false");
    await expect(page.locator(".kv-chap")).toHaveCount(4);
    await page.emulateMedia({ colorScheme: "dark" });
    await expect(page.locator("#kc-learn")).toHaveAttribute("data-theme", "dark");
    expect(errors).toEqual([]);
});

test("catalogue failure can be retried", async ({ page }) => {
    await mockCatalogues(page, true);
    await page.goto("/learn/");
    await expect(page.locator("#learn-catalogue-message")).toContainText("Unable to load");
    await page.unroute("**/__test/modules.json");
    await page.route("**/__test/modules.json", (route) =>
        route.fulfill({ json: { schemaVersion: 1, items: [module] } })
    );
    await page.getByRole("button", { name: "Try again" }).click();
    await expect(page.locator(".lp-mtitle")).toHaveText("Test Foundations");
});
