import { expect, test, type Page } from "@playwright/test";
import {
  chooseOption,
  clearSearch,
  ownerStatus,
  searchOwners,
  trackPageErrors,
} from "./helpers";

function istDateOffset(days: number): string {
  const shifted = new Date(Date.now() + days * 24 * 60 * 60 * 1000);
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(shifted);
}

const ownerSection = (page: Page) =>
  page.locator('section[aria-labelledby="business-owners-heading"]');

test.describe("Interaction History", () => {
  let errors: string[];

  test.beforeEach(async ({ page }) => {
    errors = trackPageErrors(page);
    await page.goto("/history");
    await expect(
      page.getByRole("heading", { name: "Interaction History", level: 1 }),
    ).toBeVisible();
    await expect(ownerStatus(page)).toHaveText("12 business owners");
  });

  test.afterEach(() => {
    expect(errors).toEqual([]);
  });

  test("searches by owner name, phone, email and business name, then clears", async ({
    page,
  }) => {
    await expect(ownerSection(page).locator("caption")).toContainText(
      "Business owners matching the current search and filters",
    );

    await searchOwners(page, "pRiYa", "pRiYa");
    await expect(ownerStatus(page)).toHaveText("1 business owner");
    await expect(page).toHaveURL(/q=pRiYa/);
    await expect(ownerSection(page).locator("table tbody tr")).toHaveCount(1);
    await expect(ownerSection(page).locator("table tbody tr").first()).toContainText(
      "Sharma Food Products",
    );

    // A request URL encodes the query, but the raw search text is preserved in state.
    await clearSearch(page);
    await expect(ownerStatus(page)).toHaveText("12 business owners");
    await expect(page).not.toHaveURL(/q=/);

    await searchOwners(page, "9876543210", "9876543210");
    await expect(ownerStatus(page)).toHaveText("1 business owner");
    await expect(ownerSection(page).locator("table tbody tr").first()).toContainText(
      "Rajesh Kumar",
    );

    await clearSearch(page);
    await searchOwners(page, "MEERA.IYER@EXAMPLE.COM", "MEERA.IYER@EXAMPLE.COM");
    await expect(ownerStatus(page)).toHaveText("1 business owner");
    await expect(ownerSection(page).locator("table tbody tr").first()).toContainText(
      "Iyer Spice Gardens",
    );

    await clearSearch(page);
    await searchOwners(page, "agro", "agro");
    await expect(ownerStatus(page)).toHaveText("1 business owner");
    await expect(ownerSection(page).locator("table tbody tr").first()).toContainText(
      "Bundelkhand Agro Mills",
    );

    await clearSearch(page);
    await expect(ownerStatus(page)).toHaveText("12 business owners");
    await expect(page.locator("#business-search")).toHaveValue("");
  });

  test("debounces typing so only one request is sent for a short burst", async ({
    page,
  }) => {
    const queries: string[] = [];
    page.on("request", (request) => {
      const url = new URL(request.url());
      if (url.pathname === "/api/business-owners") {
        queries.push(url.searchParams.get("q") ?? "");
      }
    });

    const response = page.waitForResponse((res) => {
      const url = new URL(res.url());
      return url.pathname === "/api/business-owners" && url.searchParams.get("q") === "Priya";
    });
    const input = page.locator("#business-search");
    await input.pressSequentially("Pri", { delay: 50 });
    await input.pressSequentially("ya", { delay: 50 });
    await response;
    await page.waitForTimeout(450);

    expect(queries).toEqual(["Priya"]);
    await expect(ownerStatus(page)).toHaveText("1 business owner");
  });

  test("filters by module, status and date individually and combined", async ({
    page,
  }) => {
    const agentResponse = page.waitForResponse(
      (res) =>
        res.url().includes("/api/business-owners?") &&
        res.url().includes("agent=Compliance"),
    );
    await chooseOption(page, "history-agent", "Compliance Navigator");
    await agentResponse;
    await expect(ownerStatus(page)).toHaveText("5 business owners");
    await expect(page).toHaveURL(/agent=Compliance\+Navigator/);
    await expect(ownerSection(page).locator('table tbody tr')).toHaveCount(5);

    const combinedResponse = page.waitForResponse(
      (res) =>
        res.url().includes("/api/business-owners?") &&
        res.url().includes("status=escalated") &&
        res.url().includes("agent=Compliance"),
    );
    await chooseOption(page, "history-status", "Escalated");
    await combinedResponse;
    await expect(ownerStatus(page)).toHaveText("1 business owner");
    await expect(ownerSection(page).locator('table tbody tr').first()).toContainText(
      "Amit Verma",
    );
    await expect(ownerSection(page).locator('table tbody tr').first()).toContainText(
      "Escalated",
    );

    await page.getByRole("button", { name: "Reset filters" }).click();
    await expect(ownerStatus(page)).toHaveText("12 business owners");
    await expect(page).not.toHaveURL(/agent=|status=/);

    const yesterday = istDateOffset(-1);
    const today = istDateOffset(0);
    const dateResponse = page.waitForResponse((res) => {
      const url = new URL(res.url());
      return (
        url.pathname === "/api/business-owners" &&
        url.searchParams.get("from") === yesterday &&
        url.searchParams.get("to") === today
      );
    });
    await page.locator("#history-from").fill(yesterday);
    await page.locator("#history-to").fill(today);
    await dateResponse;
    await expect(ownerStatus(page)).toHaveText(/^([1-9]|1[01]) business owners$/);
    await expect(page).toHaveURL(new RegExp(`from=${yesterday}.*to=${today}`));

    const dateAndAgent = page.waitForResponse((res) => {
      const url = new URL(res.url());
      return (
        url.pathname === "/api/business-owners" &&
        url.searchParams.get("from") === yesterday &&
        url.searchParams.get("to") === today &&
        url.searchParams.get("agent") === "Credit Readiness"
      );
    });
    await chooseOption(page, "history-agent", "Credit Readiness");
    await dateAndAgent;
    await expect(ownerStatus(page)).toHaveText(/^([1-9]|1[01]) business owner(s)?$/);

    await page.getByRole("button", { name: "Reset filters" }).click();
    await expect(ownerStatus(page)).toHaveText("12 business owners");
    await expect(page).not.toHaveURL(/from=|to=|agent=/);
  });

  test("paginates through owners", async ({ page }) => {
    const table = ownerSection(page).locator("table");
    await expect(table.locator("tbody tr")).toHaveCount(8);
    await expect(page.getByText("Showing 1–8 of 12 business owners")).toBeVisible();

    const nextResponse = page.waitForResponse(
      (res) =>
        res.url().includes("/api/business-owners?") && res.url().includes("page=2"),
    );
    await page.getByRole("button", { name: "Next", exact: true }).click();
    await nextResponse;
    await expect(table.locator("tbody tr")).toHaveCount(4);
    await expect(page.getByText("Showing 9–12 of 12 business owners")).toBeVisible();
    await expect(page.getByRole("button", { name: "Next", exact: true })).toBeDisabled();
    await expect(page.getByRole("button", { name: "Previous", exact: true })).toBeEnabled();
    await expect(page).toHaveURL(/page=2/);
    await expect(ownerStatus(page)).toHaveText("12 business owners");

    await page.getByRole("button", { name: "Previous", exact: true }).click();
    await expect(table.locator("tbody tr")).toHaveCount(8);
    await expect(page.getByRole("button", { name: "Previous", exact: true })).toBeDisabled();
    await expect(page).not.toHaveURL(/page=2/);
  });

  test("sorts owners on the server and keeps sorting while paging", async ({ page }) => {
    const table = ownerSection(page).locator("table");
    const nameHeader = table.locator("thead button", { hasText: "Business Owner" });

    const ascResponse = page.waitForResponse(
      (res) =>
        res.url().includes("sortBy=name") &&
        res.url().includes("sortDir=asc") &&
        res.url().includes("page=1"),
    );
    await nameHeader.click();
    await ascResponse;
    await expect(table.locator("tbody tr").first()).toContainText("Amit Verma");

    const descResponse = page.waitForResponse(
      (res) => res.url().includes("sortBy=name") && res.url().includes("sortDir=desc"),
    );
    await nameHeader.click();
    await descResponse;
    await expect(table.locator("tbody tr").first()).toContainText("Suresh Patel");

    const pageTwoResponse = page.waitForResponse(
      (res) =>
        res.url().includes("sortBy=name") &&
        res.url().includes("sortDir=desc") &&
        res.url().includes("page=2"),
    );
    await page.getByRole("button", { name: "Next", exact: true }).click();
    await pageTwoResponse;
    await expect(table.locator("tbody tr")).toHaveCount(4);
    await expect(table.locator("tbody tr").last()).toContainText("Amit Verma");
  });

  test("opens an owner's conversations, navigates to the transcript, and returns", async ({
    page,
  }) => {
    const table = ownerSection(page).locator("table");
    await table
      .getByRole("button", { name: "View conversations for Rajesh Kumar" })
      .click();

    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();
    await expect(dialog.locator('[data-slot="sheet-title"]')).toHaveText("Rajesh Kumar");
    await expect(dialog).toContainText("Kumar Textiles · Textile manufacturing");
    await expect(dialog).toContainText("+91 98765 43210");
    await expect(page).toHaveURL(/owner=owner-1/);

    const conversationLinks = dialog.locator('a[href^="/history/conv-"]');
    await expect(conversationLinks).toHaveCount(2);
    await expect(conversationLinks.nth(0)).toContainText(
      "Documents required for working capital",
    );
    await expect(conversationLinks.nth(0)).toContainText("Credit Readiness");
    await expect(conversationLinks.nth(0)).toContainText("Active");
    await expect(conversationLinks.nth(0)).toContainText("6 messages");
    await expect(conversationLinks.nth(0)).toContainText("Last activity");
    await expect(conversationLinks.nth(1)).toContainText("GST registration requirements");

    await conversationLinks.nth(0).click();
    await page.waitForURL("**/history/conv-1-2");
    await expect(
      page.getByRole("heading", {
        name: "Documents required for working capital",
        level: 1,
      }),
    ).toBeVisible();
    await expect(page.getByText("Illustrative transcript")).toBeVisible();
    await expect(page.getByRole("link", { name: /Back to conversations/ })).toBeVisible();

    const headerCard = page.locator('section[aria-labelledby="conversation-heading"]');
    await expect(headerCard).toContainText("Credit Readiness");
    await expect(headerCard).toContainText("Active");
    await expect(headerCard).toContainText("Rajesh Kumar");
    await expect(headerCard).toContainText("Kumar Textiles");
    await expect(headerCard).toContainText("Conversation date:");
    await expect(headerCard).toContainText("Kanpur, Uttar Pradesh");

    const messages = page.locator('[data-sender]');
    await expect(messages).toHaveCount(6);
    await expect(page.locator('[data-sender="user"]')).toHaveCount(3);
    await expect(page.locator('[data-sender="assistant"]')).toHaveCount(3);
    await expect(messages.first()).toContainText("My buyers pay late");
    await expect(messages.first()).toHaveAttribute("data-sender", "user");
    await expect(page.getByText("MSME Saathi").first()).toBeVisible();

    const sourceLinks = page.locator('a[target="_blank"][rel="noopener noreferrer"]');
    await expect(sourceLinks.first()).toBeVisible();
    await expect(sourceLinks.first()).toHaveAttribute("href", /^https:\/\//);
    await expect(sourceLinks.first()).toContainText("Small Industries Development Bank of India");

    // Read-only transcript: no composer, no send button, no editable historical content.
    await expect(
      page.locator(
        'textarea, input[type="text"], input[type="search"], [contenteditable="true"]',
      ),
    ).toHaveCount(0);
    await expect(page.getByRole("button", { name: /send/i })).toHaveCount(0);
    await expect(
      page.getByText(
        "This is a historical conversation. Messages are displayed for reference only.",
      ),
    ).toBeVisible();

    await page.getByRole("link", { name: /Back to conversations/ }).click();
    await page.waitForURL("**/history?owner=owner-1");
    const reopened = page.getByRole("dialog");
    await expect(reopened.locator('[data-slot="sheet-title"]')).toHaveText("Rajesh Kumar");
    await expect(reopened.locator('a[href^="/history/conv-"]')).toHaveCount(2);

    await reopened.getByRole("button", { name: "Close conversations" }).click();
    await expect(page.getByRole("dialog")).toBeHidden();
    await expect(page).not.toHaveURL(/owner=/);

    // Owner names in the table are also direct entry points.
    await table.getByRole("button", { name: "Amit Verma", exact: true }).click();
    const secondDialog = page.getByRole("dialog");
    await expect(secondDialog.locator('[data-slot="sheet-title"]')).toHaveText("Amit Verma");
    await expect(secondDialog.locator('a[href^="/history/conv-"]')).toHaveCount(2);
    await expect(secondDialog).toContainText("Verma Manufacturing");
  });

  test("shows a useful empty state and can clear all filters", async ({ page }) => {
    await searchOwners(page, "zzzz-no-owner", "zzzz-no-owner");
    await expect(ownerStatus(page)).toHaveText("0 business owners");
    await expect(
      page.getByRole("heading", { name: "No business owners match these filters" }),
    ).toBeVisible();
    await expect(ownerSection(page).locator("table")).toHaveCount(0);

    await page.getByRole("button", { name: "Clear search and filters" }).click();
    await expect(ownerStatus(page)).toHaveText("12 business owners");
    await expect(page.locator("#business-search")).toHaveValue("");
    await expect(ownerSection(page).locator("table tbody tr")).toHaveCount(8);
  });

  test("shows loading skeletons, then an error state on a failed request, then recovers", async ({
    page,
  }) => {
    let delayNext = true;
    await page.route(/\/api\/business-owners\?/, async (route) => {
      if (delayNext) {
        delayNext = false;
        await new Promise((resolve) => setTimeout(resolve, 900));
      }
      await route.continue();
    });

    const delayed = page.waitForResponse(
      (res) =>
        res.url().includes("/api/business-owners?") && res.url().includes("q=Priya"),
    );
    await page.locator("#business-search").fill("Priya");
    await expect(ownerStatus(page)).toHaveText("Searching business owners…");
    await expect(
      page.getByRole("status", { name: "Loading business owners" }),
    ).toBeVisible();
    await delayed;
    await expect(ownerStatus(page)).toHaveText("1 business owner");
    await expect(ownerSection(page).locator("table tbody tr")).toHaveCount(1);
    await page.unroute(/\/api\/business-owners\?/);

    await page.route(/\/api\/business-owners\?/, (route) =>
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
    await page.locator("#business-search").fill("Meera");
    await expect(
      page.getByRole("heading", { name: "Business owners could not be loaded" }),
    ).toBeVisible();
    await expect(ownerStatus(page)).toHaveText("Results unavailable");
    await expect(ownerSection(page).locator("table")).toHaveCount(0);
    await expect(page.getByText("Simulated outage")).toBeVisible();
    await expect(page.getByText("No demo data has been substituted.")).toBeVisible();

    await page.unroute(/\/api\/business-owners\?/);
    const recovered = page.waitForResponse(
      (res) =>
        res.url().includes("/api/business-owners?") && res.url().includes("q=Meera"),
    );
    await page.getByRole("button", { name: "Retry" }).click();
    await recovered;
    await expect(ownerStatus(page)).toHaveText("1 business owner");
    await expect(ownerSection(page).locator("table tbody tr")).toHaveCount(1);
    await expect(ownerSection(page).locator("table tbody tr").first()).toContainText(
      "Meera Iyer",
    );
  });
});

test.describe("Conversation fallback routes", () => {
  test("unknown conversation shows the not-found page without console errors", async ({
    page,
  }) => {
    const errors = trackPageErrors(page);
    const response = await page.goto("/history/conv-does-not-exist");
    expect(response?.status()).toBe(404);
    await expect(
      page.getByRole("heading", { name: "We couldn't find that record" }),
    ).toBeVisible();
    await expect(
      page.getByRole("link", { name: "Go to Interaction History" }),
    ).toHaveAttribute("href", "/history");
    expect(errors).toEqual([]);
  });
});
