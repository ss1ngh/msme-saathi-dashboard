import { expect, test } from "@playwright/test";
import {
  chooseOption,
  overviewCards,
  trackPageErrors,
} from "./helpers";

test.describe("Programme Overview", () => {
  let errors: string[];

  test.beforeEach(async ({ page }) => {
    errors = trackPageErrors(page);
    await page.goto("/");
    await expect(
      page.getByRole("heading", { name: "Programme Overview", level: 1 }),
    ).toBeVisible();
  });

  test.afterEach(() => {
    expect(errors).toEqual([]);
  });

  test("shows demo data, eight KPIs, programme progress, partner chart and recent activity", async ({
    page,
  }) => {
    await expect(page.getByText(/Last updated/)).toBeVisible();

    const cards = overviewCards(page);
    await expect(cards).toHaveCount(8);
    await expect(page.getByRole("link", { name: /^View .* details$/ })).toHaveCount(4);

    const expectedCards = [
      ["Consenting MSMEs", "214", "Target 500", "43% of target"],
      ["Profiles Completed", "168", "Target 300", "56% of target"],
      ["Credit-Readiness Packs", "71", "Target 175", "41% of target"],
      ["Compliance Checklists", "58", "Target 125", "46% of target"],
      ["Institutional / Market Referrals", "29", "Target 75", "39% of target"],
      ["Escalations Handled", "36", "36 of 41 handled", "88% handled"],
      ["Time to Next Relevant Action", "22%", "reduction", "Target 25%", "88% of target"],
      ["Users Taking an Advised Step", "68%", "Target 70%", "97% of target"],
    ];

    for (const [index, fragments] of expectedCards.entries()) {
      for (const fragment of fragments) {
        await expect(cards.nth(index)).toContainText(fragment);
      }
    }

    const progressItems = page.locator(
      'section[aria-labelledby="programme-progress-heading"] li',
    );
    await expect(progressItems).toHaveCount(7);
    await expect(progressItems.nth(0)).toContainText("214 / 500");
    await expect(progressItems.nth(0)).toContainText("43%");
    await expect(progressItems.nth(5)).toContainText("Advised-step rate");
    await expect(progressItems.nth(5)).toContainText("67.8% / 70%");
    await expect(progressItems.nth(5)).toContainText("97%");
    await expect(progressItems.nth(6)).toContainText("Sampled satisfaction");
    await expect(progressItems.nth(6)).toContainText("81.9% / 80%");
    await expect(progressItems.nth(6)).toContainText("102%");
    await expect(
      progressItems.nth(6).locator('[role="progressbar"]'),
    ).toHaveAttribute("aria-valuenow", "100");
    await expect(
      progressItems.nth(6).locator('[role="progressbar"] > div'),
    ).toHaveCSS("width", /.+/);

    // Chart bars render after the short entry animation; values stay accessible.
    await expect(page.locator(".recharts-bar-rectangle path")).toHaveCount(4, {
      timeout: 8_000,
    });
    const chart = page.locator(
      'section[aria-labelledby="partner-performance-heading"]',
    );
    await expect(chart).toContainText("214");
    await expect(chart.locator("ul.sr-only li").nth(0)).toContainText("Partner A");
    await expect(chart.locator("ul.sr-only li").nth(0)).toContainText("61");

    const activityRows = page.locator(
      'section[aria-labelledby="recent-activity-heading"] tbody tr',
    );
    await expect(activityRows).toHaveCount(8);
    await expect(activityRows.first()).toContainText("Rajesh Kumar");
    await expect(activityRows.first()).toContainText("Kumar Textiles");
    await expect(activityRows.first()).toContainText("Business profile completed");
    await expect(activityRows.first()).toContainText("Completed");
    await expect(activityRows.first()).toContainText("Content v2.4");
    await expect(
      page.getByRole("link", { name: /View all history/ }),
    ).toHaveAttribute("href", "/history");

    // Tooltip explains the metric.
    await page.getByRole("button", { name: "About Consenting MSMEs" }).hover();
    await expect(
      page.getByText(/Unique MSME owners who have given consent/),
    ).toBeVisible();

    // Sorting the activity table works.
    await page
      .locator('section[aria-labelledby="recent-activity-heading"] thead button', {
        hasText: "Activity",
      })
      .click();
    await expect(activityRows.first()).toContainText("Business Setup pack completed");
  });

  test("date range and partner filters change KPIs, chart and activity and stay in the URL", async ({
    page,
  }) => {
    const rangeResponse = page.waitForResponse((res) =>
      res.url().includes("/api/overview") && res.url().includes("range=7d"),
    );
    await page.getByRole("button", { name: "Filter programme data" }).click();
    await chooseOption(page, "overview-date-range", "Last 7 days");
    const firstResponse = await rangeResponse;
    expect(firstResponse.status()).toBe(200);
    await expect(page).toHaveURL(/\/\?range=7d$/);
    await expect(overviewCards(page).nth(0)).toContainText("30");
    await expect(overviewCards(page).nth(0)).toContainText("6% of target");

    const partnerResponse = page.waitForResponse((res) =>
      res.url().includes("/api/overview") &&
      res.url().includes("range=7d") &&
      res.url().includes("partner=partner-b"),
    );
    await chooseOption(page, "overview-partner", /Partner B/);
    expect((await partnerResponse).status()).toBe(200);
    await expect(page).toHaveURL(/range=7d&partner=partner-b/);

    await expect(overviewCards(page).nth(0)).toContainText("8");
    await expect(overviewCards(page).nth(0)).toContainText("2% of target");
    await expect(overviewCards(page).nth(1)).toContainText("6");
    await expect(overviewCards(page).nth(6)).toContainText("19%");
    await expect(overviewCards(page).nth(7)).toContainText("63%");

    await expect(page.locator(".recharts-bar-rectangle path")).toHaveCount(1, {
      timeout: 8_000,
    });
    const activityRows = page.locator(
      'section[aria-labelledby="recent-activity-heading"] tbody tr',
    );
    await expect(activityRows.first()).toContainText("Priya Sharma");
    await expect(activityRows).toHaveCount(4);
    for (const row of await activityRows.all()) {
      await expect(row).not.toContainText("Rajesh Kumar");
    }

    // Reload keeps the filtered view (server reads the same URL params).
    await page.reload();
    await expect(
      page.getByRole("heading", { name: "Programme Overview", level: 1 }),
    ).toBeVisible();
    await expect(overviewCards(page).nth(0)).toContainText("8");
    await page.getByRole("button", { name: "Filter programme data" }).click();
    await expect(page.locator("#overview-date-range")).toContainText("Last 7 days");
    await expect(page.locator("#overview-partner")).toContainText("Partner B");
  });

  test("refresh button re-fetches programme data", async ({ page }) => {
    const refreshed = page.waitForResponse(
      (res) =>
        res.url().includes("/api/overview?range=all") &&
        res.request().method() === "GET",
    );
    await page.getByRole("button", { name: "Refresh data" }).click();
    const response = await refreshed;
    expect(response.status()).toBe(200);
    const body = await response.json();
    expect(body.dataSource).toBe("demo");
    expect(body.metrics[0].value).toBe(214);
    await expect(page.getByRole("button", { name: "Refresh data" })).toBeEnabled();
    await expect(page.getByText(/Last updated/)).toBeVisible();
  });

  test("a failed refresh keeps the last real snapshot and shows an error, not different data", async ({
    page,
  }) => {
    await expect(overviewCards(page).nth(0)).toContainText("214");

    await page.route(/\/api\/overview\?/, (route) =>
      route.fulfill({
        status: 503,
        contentType: "application/json",
        body: JSON.stringify({
          error: {
            code: "DATA_UNAVAILABLE",
            message: "Simulated outage: the live database could not be reached.",
          },
        }),
      }),
    );

    await page.getByRole("button", { name: "Refresh data" }).click();
    await expect(page.locator('main [role="alert"]')).toContainText(
      "Refresh failed — showing the last loaded snapshot",
    );
    await expect(page.locator('main [role="alert"]')).toContainText("Simulated outage");
    await expect(overviewCards(page).nth(0)).toContainText("214");

    await page.unroute(/\/api\/overview\?/);
    const recovered = page.waitForResponse((res) =>
      res.url().includes("/api/overview?"),
    );
    await page.getByRole("button", { name: "Try again" }).click();
    expect((await recovered).status()).toBe(200);
    await expect(page.locator('main [role="alert"]')).toHaveCount(0);
    await expect(overviewCards(page).nth(0)).toContainText("214");
  });

  test("when a filter request fails, an error state appears with no demo fallback", async ({
    page,
  }) => {
    await page.route(/\/api\/overview\?/, (route) =>
      route.fulfill({
        status: 503,
        contentType: "application/json",
        body: JSON.stringify({
          error: {
            code: "DATA_UNAVAILABLE",
            message: "Simulated outage: the live database could not be reached.",
          },
        }),
      }),
    );

    await page.getByRole("button", { name: "Filter programme data" }).click();
    await chooseOption(page, "overview-date-range", "Last 7 days");
    await expect(page.locator('main [role="alert"]')).toContainText("Programme data unavailable");
    await expect(overviewCards(page)).toHaveCount(0);
    await expect(page.locator(".recharts-bar-rectangle path")).toHaveCount(0);

    await page.unroute(/\/api\/overview\?/);
    const recovered = page.waitForResponse((res) =>
      res.url().includes("/api/overview?range=7d"),
    );
    await page.getByRole("button", { name: "Retry" }).click();
    expect((await recovered).status()).toBe(200);
    await expect(page.locator('main [role="alert"]')).toHaveCount(0);
    await expect(overviewCards(page)).toHaveCount(8);
    await expect(overviewCards(page).nth(0)).toContainText("30");
  });

  test("progress and partner cards have independent range controls", async ({ page }) => {
    const progress = page.locator(
      'section[aria-labelledby="programme-progress-heading"]',
    );
    const partner = page.locator(
      'section[aria-labelledby="partner-performance-heading"]',
    );
    await expect(progress.getByRole("button", { name: /Days|Months|Year/ })).toHaveCount(4);
    await expect(partner.getByRole("button", { name: /Days|Months|Year/ })).toHaveCount(4);
    await expect(progress.getByRole("button", { name: "1 Year" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );

    const progressResponse = page.waitForResponse(
      (res) =>
        res.url().includes("/api/overview?") &&
        new URL(res.url()).searchParams.get("range") === "7d",
    );
    await progress.getByRole("button", { name: "7 Days" }).click();
    expect((await progressResponse).status()).toBe(200);
    await expect(progress.locator("ol li").first()).toContainText("30 / 500");
    await expect(progress.locator("ol li").first()).toContainText("6%");
    await expect(progress.getByRole("button", { name: "7 Days" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );

    // The KPI cards and the partner chart keep their own ranges.
    await expect(overviewCards(page).nth(0)).toContainText("214");
    await expect(partner).toContainText("214 onboarded");

    const partnerResponse = page.waitForResponse(
      (res) =>
        res.url().includes("/api/overview?") &&
        new URL(res.url()).searchParams.get("range") === "6m",
    );
    await partner.getByRole("button", { name: "6 Months" }).click();
    expect((await partnerResponse).status()).toBe(200);
    await expect(partner).toContainText("201 onboarded");
    await expect(partner.getByRole("button", { name: "6 Months" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    await expect(progress.locator("ol li").first()).toContainText("30 / 500");
    await expect(overviewCards(page).nth(0)).toContainText("214");
  });

  test("KPI cards open related lists and keep the active filters", async ({ page }) => {
    await expect(
      page.getByRole("heading", { name: "Pilot targets on track" }),
    ).toHaveCount(0);

    await page.getByRole("link", { name: "View Profiles Completed details" }).click();
    await expect(page).toHaveURL(/\/overview\/profilesCompleted$/);
    await expect(
      page.getByRole("heading", { name: "Profiles Completed", level: 1 }),
    ).toBeVisible();
    const profiles = page.locator('section[aria-labelledby="metric-detail-heading"]');
    await expect(profiles.locator("tbody tr")).toHaveCount(3);
    await expect(profiles.locator("tbody tr").first()).toContainText("Rajesh Kumar");
    await expect(profiles.locator("tbody tr").first()).toContainText("Kumar Textiles");
    await expect(profiles.locator("tbody tr").first()).toContainText(
      "Textile manufacturing",
    );
    await expect(profiles.locator("tbody tr").first()).toContainText(
      "Kanpur, Uttar Pradesh",
    );
    await expect(profiles.locator("tbody tr").first()).toContainText(
      "rajesh.kumar@example.com",
    );
    await expect(profiles.locator("tbody tr").first()).toContainText("+91 98765 43210");
    await expect(page.getByRole("link", { name: "Back to overview" })).toHaveAttribute(
      "href",
      "/",
    );

    await page.goto("/");
    await page.getByRole("link", { name: "View Escalations Handled details" }).click();
    await expect(page).toHaveURL(/\/overview\/escalationsHandled$/);
    const escalations = page.locator('section[aria-labelledby="metric-detail-heading"]');
    await expect(escalations.locator("tbody tr")).toHaveCount(2);
    await expect(escalations.locator("tbody tr").nth(0)).toContainText("Escalated");
    await expect(escalations.locator("tbody tr").nth(1)).toContainText("Resolved");

    await page.goto("/");
    await page.getByRole("button", { name: "Filter programme data" }).click();
    await chooseOption(page, "overview-date-range", "Last 7 days");
    await page.keyboard.press("Escape");
    await page.getByRole("link", { name: /View Institutional \/ Market Referrals details/ }).click();
    await expect(page).toHaveURL(/\/overview\/referrals\?range=7d$/);
    const referrals = page.locator('section[aria-labelledby="metric-detail-heading"]');
    await expect(referrals.locator("tbody tr")).toHaveCount(4);
    await expect(referrals).toContainText("Institutional referral created");
    await expect(page.getByRole("link", { name: "Back to overview" })).toHaveAttribute(
      "href",
      "/?range=7d",
    );
  });

  test("sidebar navigation, active state and desktop collapse work", async ({
    page,
  }) => {
    const sidebar = page.locator("aside");
    await expect(sidebar.getByRole("link", { name: "Overview" })).toHaveAttribute(
      "aria-current",
      "page",
    );
    await expect(
      sidebar.getByRole("link", { name: "Interaction History" }),
    ).not.toHaveAttribute("aria-current", "page");

    await page.getByRole("button", { name: "Collapse sidebar" }).click();
    await expect(
      page.getByRole("button", { name: "Expand sidebar" }),
    ).toBeVisible();
    await expect(sidebar).toHaveClass(/w-\[84px\]/);
    await page.getByRole("button", { name: "Expand sidebar" }).click();
    await expect(sidebar).toHaveClass(/w-\[264px\]/);

    await sidebar.getByRole("link", { name: "Interaction History" }).click();
    await expect(page).toHaveURL(/\/history$/);
    await expect(
      page.getByRole("heading", { name: "Interaction History", level: 1 }),
    ).toBeVisible();
    await expect(
      sidebar.getByRole("link", { name: "Interaction History" }),
    ).toHaveAttribute("aria-current", "page");
    await expect(sidebar.getByRole("link", { name: "Overview" })).not.toHaveAttribute(
      "aria-current",
      "page",
    );
  });
});
