import { expect, test } from "@playwright/test";

test("the studio walkthrough is keyboard operable and page progress follows scrolling", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await page.getByRole("button", { name: "Essential only" }).click();
  const walkthrough = page.getByRole("region", { name: "From first visit to first enquiry" });
  await expect(walkthrough.getByRole("button", { name: "Website" })).toHaveAttribute("aria-pressed", "true");
  const advertising = walkthrough.getByRole("button", { name: "Advertising" });
  await advertising.press("Enter");
  await expect(advertising).toHaveAttribute("aria-pressed", "true");
  await expect(walkthrough.getByRole("heading", { name: "Reach people ready to enquire." })).toBeVisible();
  await expect(walkthrough.getByRole("link", { name: "Explore advertising" })).toHaveAttribute(
    "href", "/services/advertisement-creation",
  );
  await walkthrough.getByRole("button", { name: "Follow-up" }).click();
  await expect(walkthrough.getByRole("heading", { name: "Get the details to your team." })).toBeVisible();

  const progress = page.getByRole("progressbar", { name: "Page reading progress", includeHidden: true });
  await page.evaluate(() => window.scrollTo({ top: document.documentElement.scrollHeight, behavior: "instant" }));
  await expect(progress).toHaveAttribute("aria-valuenow", "100");
  await page.goto("/guides/website-enquiry-checklist");
  await expect(progress).toHaveAttribute("aria-valuenow", "0");
  await page.evaluate(() => window.scrollTo({ top: document.documentElement.scrollHeight, behavior: "instant" }));
  await expect(progress).toHaveAttribute("aria-valuenow", "100");
});

test("the new homepage and menu fit a 320px viewport", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 });
  await page.goto("/");
  await page.getByRole("button", { name: "Essential only" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  const overflow = await page.evaluate(() =>
    document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow).toBeLessThanOrEqual(1);
  await page.getByRole("button", { name: "Open menu" }).click();
  const menu = page.getByRole("dialog", { name: "Navigation" });
  await expect(menu.getByRole("link", { name: "Guides" })).toBeVisible();
  await menu.getByRole("button", { name: "More" }).click();
  await expect(menu.getByRole("link", { name: "Facebook Lead Generation" })).toBeVisible();
});
