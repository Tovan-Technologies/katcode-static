import { expect, test } from "@playwright/test";

test("native sample profile preserves content and owner dismissal", async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));
    await page.emulateMedia({ colorScheme: "light" });
    await page.goto("/public-profile");
    const root = page.locator("#kc-public-profile");
    await expect(root).toHaveAttribute("data-theme", "light");
    await expect(page.getByRole("heading", { name: "Thabo Mokoena" })).toBeVisible();
    await expect(page.locator(".pp-preview-label")).toBeVisible();
    await expect(page.locator(".bd-list .bd")).toHaveCount(6);
    await expect(page.locator(".pp-projects .pp-proj")).toHaveCount(3);
    await expect(page.locator("x-dc, sc-if, helmet, script[type='text/x-dc']")).toHaveCount(0);
    await expect(page.locator("meta[name='robots']")).toHaveAttribute(
        "content",
        "noindex, nofollow"
    );
    await page.locator("#pp-hide-owner").click();
    await expect(page.locator(".pp-owner")).toBeHidden();
    await expect(page.locator(".pp-preview-label")).toBeVisible();
    await page.emulateMedia({ colorScheme: "dark" });
    await expect(root).toHaveAttribute("data-theme", "dark");
    await page.locator(".bd-btn").first().focus();
    await expect(page.locator(".bd-tip").first()).toBeVisible();
    expect(errors).toEqual([]);
});

test("profile main and footer fit 320px", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 800 });
    await page.goto("/public-profile");
    for (const selector of [".pp-main", ".pp-foot"]) {
        const bounds = await page.locator(selector).boundingBox();
        expect(bounds).not.toBeNull();
        expect(bounds!.x + bounds!.width).toBeLessThanOrEqual(321);
    }
});
