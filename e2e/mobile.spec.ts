import { expect, test } from "@playwright/test";
import {
  expectNoHorizontalOverflow,
  ownerStatus,
  searchOwners,
  trackPageErrors,
} from "./helpers";

test.use({ viewport: { width: 390, height: 844 }, hasTouch: true });

test.describe("Mobile experience", () => {
  let errors: string[];

  test.beforeEach(async ({ page }) => {
    errors = trackPageErrors(page);
  });

  test.afterEach(() => {
    expect(errors).toEqual([]);
  });

  test("overview is usable without horizontal page overflow", async ({ page }) => {
    await page.goto("/");
    await expect(
      page.getByRole("heading", { name: "Programme Overview", level: 1 }),
    ).toBeVisible();
    await expect(page.locator("aside")).toBeHidden();
    await expect(page.getByRole("button", { name: "Open navigation" })).toBeVisible();
    await expectNoHorizontalOverflow(page);

    const cards = page.locator('section[aria-labelledby="scorecard-heading"] article');
    await expect(cards).toHaveCount(8);
    const firstBox = await cards.nth(0).boundingBox();
    const secondBox = await cards.nth(1).boundingBox();
    expect(firstBox && secondBox && secondBox.y > firstBox.y + firstBox.height - 2).toBe(true);
    await expect(cards.nth(0)).toContainText("214");
    await page.getByRole("button", { name: "Filter programme data" }).click();
    await expect(page.locator("#overview-date-range")).toBeVisible();
    await expect(page.locator("#overview-partner")).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.getByRole("button", { name: "Refresh data" })).toBeVisible();
  });

  test("mobile navigation drawer opens, navigates, marks the active route and closes", async ({
    page,
  }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "Open navigation" }).click();

    const drawer = page.getByRole("dialog");
    await expect(drawer).toBeVisible();
    await expect(drawer.getByRole("link", { name: "Overview" })).toHaveAttribute(
      "aria-current",
      "page",
    );
    await expect(drawer).toContainText("Programme Dashboard");

    await drawer.getByRole("link", { name: "Interaction History" }).click();
    await page.waitForURL("**/history");
    await expect(page.getByRole("dialog")).toBeHidden();
    await expect(
      page.getByRole("heading", { name: "Interaction History", level: 1 }),
    ).toBeVisible();
    await expectNoHorizontalOverflow(page);

    await page.getByRole("button", { name: "Open navigation" }).click();
    const reopened = page.getByRole("dialog");
    await expect(
      reopened.getByRole("link", { name: "Interaction History" }),
    ).toHaveAttribute("aria-current", "page");
    await expect(reopened.getByRole("link", { name: "Overview" })).not.toHaveAttribute(
      "aria-current",
      "page",
    );

    await reopened.getByRole("button", { name: "Close navigation" }).click();
    await expect(page.getByRole("dialog")).toBeHidden();

    await page.getByRole("button", { name: "Open navigation" }).click();
    await page
      .getByRole("dialog")
      .getByRole("link", { name: "Overview" })
      .click();
    await page.waitForURL((url) => url.pathname === "/");
    await expect(
      page.getByRole("heading", { name: "Programme Overview", level: 1 }),
    ).toBeVisible();
  });

  test("owners appear as cards and open conversations and transcripts on mobile", async ({
    page,
  }) => {
    await page.goto("/history");
    await expect(ownerStatus(page)).toHaveText("12 business owners");
    const section = page.locator('section[aria-labelledby="business-owners-heading"]');
    await expect(section.locator("table")).toBeHidden();
    const cards = section.locator("ul > li > article");
    await expect(cards).toHaveCount(8);
    await expectNoHorizontalOverflow(page);

    await searchOwners(page, "Priya", "Priya");
    await expect(ownerStatus(page)).toHaveText("1 business owner");
    await expect(cards).toHaveCount(1);
    await expect(cards.first()).toContainText("Sharma Food Products");
    await expect(cards.first()).toContainText("+91 98200 11223");
    await expect(cards.first()).toContainText("Lucknow, Uttar Pradesh");
    await expect(cards.first()).toContainText("2 conversations");

    await cards.first().getByRole("button", { name: "View conversations" }).click();
    const dialog = page.getByRole("dialog");
    await expect(dialog.locator('[data-slot="sheet-title"]')).toHaveText("Priya Sharma");
    const conversationLinks = dialog.locator('a[href^="/history/conv-"]');
    await expect(conversationLinks).toHaveCount(2);
    const sheetBox = await dialog.boundingBox();
    expect(sheetBox?.width).toBeLessThanOrEqual(390);

    await conversationLinks.first().click();
    await page.waitForURL("**/history/conv-2-2");
    await expect(
      page.getByRole("heading", { name: "Business registration guidance", level: 1 }),
    ).toBeVisible();
    await expect(
      page.locator('section[aria-labelledby="conversation-heading"]'),
    ).toContainText("Priya Sharma");
    await expectNoHorizontalOverflow(page);
    await expect(page.locator('[data-sender]')).toHaveCount(6);
    await expect(
      page.getByText(
        "This is a historical conversation. Messages are displayed for reference only.",
      ),
    ).toBeVisible();

    await page.getByRole("link", { name: /Back to conversations/ }).click();
    await page.waitForURL("**/history?owner=owner-2");
    await expect(page.getByRole("dialog").locator('[data-slot="sheet-title"]')).toHaveText(
      "Priya Sharma",
    );
    await expect(
      page.getByRole("dialog").locator('a[href^="/history/conv-"]'),
    ).toHaveCount(2);

    await page.getByRole("button", { name: "Close conversations" }).click();
    await expect(page.getByRole("dialog")).toBeHidden();
    await expect(ownerStatus(page)).toHaveText("12 business owners");
    await expectNoHorizontalOverflow(page);
  });
});
