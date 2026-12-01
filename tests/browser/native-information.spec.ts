import { expect, test } from "@playwright/test";

test.use({ reducedMotion: "reduce" });

test("About pillar controls and pause state", async ({ page }) => {
    await page.goto("/about/");
    const controls = page.locator(".pillar-select");
    const pause = page.locator(".pillar-pause");
    await expect(pause).toHaveText("Play");
    await controls.nth(2).click();
    await expect(controls.nth(2)).toHaveAttribute("aria-pressed", "true");
    await expect(page.locator("#pillar-2")).toHaveAttribute("aria-hidden", "false");
    await expect(page.locator("#pillar-0")).toHaveAttribute("aria-hidden", "true");
    await pause.click();
    await expect(pause).toHaveText("Pause");
    await pause.click();
    await expect(pause).toHaveText("Play");
});

test("Contact preselection, character counter and honest unavailable submission", async ({
    page
}) => {
    await page.goto("/contact/?topic=technical");
    await expect(page.locator("#topic")).toHaveValue("technical");
    await page.locator("#first").fill("Test");
    await page.locator("#last").fill("Student");
    await page.locator("#email").fill("test@example.com");
    await page.locator("#subject").fill("Test enquiry");
    await page.locator("#message").fill("Testing the form");
    await expect(page.locator("#counter")).toHaveText("16 / 3000");
    await page.locator('#contact-form button[type="submit"]').click();
    await expect(page.locator("#form-status")).toBeVisible();
    await expect(page.locator("#form-status")).toContainText("Nothing was sent");
});

test("FAQ opens nested questions from URL hashes", async ({ page }) => {
    await page.goto("/faq/#project-help");
    await expect(page.locator("#category-projects")).toHaveJSProperty("open", true);
    await expect(page.locator("#project-help")).toHaveJSProperty("open", true);
    await page.evaluate(() => {
        location.hash = "#beginner";
    });
    await expect(page.locator("#category-learning")).toHaveJSProperty("open", true);
    await expect(page.locator("#beginner")).toHaveJSProperty("open", true);
});

test("Pricing switches purchase modes and preview module topics", async ({ page }) => {
    await page.goto("/pricing/");
    await page.locator('[data-mode="topic"]').click();
    await expect(page.locator("#topic-field")).toBeVisible();
    await page.locator("#p-topic").selectOption("Loops");
    await expect(page.locator("#selection-title")).toHaveText("Loops");
    await page.locator("#p-module").selectOption("fundamentals");
    await expect(page.locator("#p-topic")).toBeDisabled();
    await expect(page.locator("#selection-status")).toHaveText("In development");
    await page.locator('[data-mode="project"]').click();
    await expect(page.locator("#project-field")).toBeVisible();
    await expect(page.locator("#module-field")).toBeHidden();
    await expect(page.locator("#selection-cta")).toHaveAttribute("href", "/projects");
    await expect(page.locator("#selection-price")).toHaveText("Not yet published");
    await page.locator('[data-mode="semester"]').click();
    await expect(page.locator("#selection-title")).toHaveText("Java Fundamentals");
});

test("Notifications filters updates and validates registration interests", async ({ page }) => {
    await page.goto("/notifications/?topic=projects");
    const interests = page.locator('input[name="interest"]');
    await expect(interests.first()).not.toBeChecked();
    await expect(page.locator('input[name="interest"][value="projects"]')).toBeChecked();
    await page.locator('[data-filter="projects"]').click();
    await expect(page.locator("[data-category]:visible")).toHaveCount(1);
    await expect(page.locator("#u-count")).toHaveText("Showing 1 update");
    await page.locator('[data-filter="all"]').click();
    await expect(page.locator("[data-category]:visible")).toHaveCount(4);
    await page.locator("#u-email").fill("test@example.com");
    await page.locator('input[name="interest"][value="projects"]').uncheck();
    await page.locator('.u-form button[type="submit"]').click();
    await expect(page.locator("#u-status")).toHaveText(
        "Please select at least one update category."
    );
    await page.locator('input[name="interest"][value="projects"]').check();
    await page.locator('.u-form button[type="submit"]').click();
    await expect(page.locator("#u-status")).toContainText("has not been submitted or stored");
});

test("404 offers same-origin back navigation", async ({ page }) => {
    await page.goto("/about/");
    await page.goto("/404.html", { referer: page.url() });
    await expect(page.locator("#nf-back")).toBeVisible();
    await expect(page.locator("#nf-explore")).toBeHidden();
    await page.locator("#nf-back").click();
    await expect(page).toHaveURL(/\/about\/?$/);
});

test("Maintenance retry reloads the current document", async ({ page }) => {
    await page.goto("/maintenance/");
    const request = page.waitForRequest(
        (request) =>
            request.isNavigationRequest() &&
            /^\/maintenance\/?$/.test(new URL(request.url()).pathname)
    );
    await page.locator("#mt-retry").click();
    await request;
    await expect(page.locator("#mt-retry")).toBeVisible();
});
