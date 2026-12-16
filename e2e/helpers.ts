import { expect, type Page } from "@playwright/test";

/** Collects page errors and console errors, ignoring expected network-failure noise. */
export function trackPageErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(`pageerror: ${error.message}`));
  page.on("console", (message) => {
    if (message.type() !== "error") return;
    const text = message.text();
    if (/Failed to load resource/.test(text)) return;
    errors.push(`console: ${text}`);
  });
  return errors;
}

export async function chooseOption(
  page: Page,
  triggerId: string,
  optionName: string | RegExp,
): Promise<void> {
  await page.locator(`#${triggerId}`).click();
  await page.getByRole("option", { name: optionName }).click();
}

export const overviewCards = (page: Page) =>
  page.locator('section[aria-labelledby="scorecard-heading"] article');

export const ownerStatus = (page: Page) =>
  page.locator('section[aria-labelledby="business-owners-heading"] p[role="status"]');

export async function searchOwners(
  page: Page,
  value: string,
  expectedQ: string,
): Promise<void> {
  const response = page.waitForResponse((res) => {
    const url = new URL(res.url());
    return (
      url.pathname === "/api/business-owners" &&
      url.searchParams.get("q") === expectedQ
    );
  });
  await page.locator("#business-search").fill(value);
  await response;
}

export async function clearSearch(page: Page): Promise<void> {
  await page.getByRole("button", { name: "Clear", exact: true }).click();
  await expect(page.locator("#business-search")).toHaveValue("");
  // The default view may be served from the in-memory query cache without a new request.
  await expect(ownerStatus(page)).toHaveText("12 business owners");
}

export async function expectNoHorizontalOverflow(page: Page): Promise<void> {
  const overflow = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    clientWidth: document.documentElement.clientWidth,
  }));
  expect(overflow.scrollWidth, "page should not scroll horizontally").toBeLessThanOrEqual(
    overflow.clientWidth,
  );
}
