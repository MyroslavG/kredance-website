import { expect, test } from "@playwright/test";
import { testimonials } from "../../src/lib/testimonials";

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

test("homepage testimonials bring each neighboring review into focus", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await page.getByRole("button", { name: "Essential only" }).click();

  const section = page.getByRole("region", { name: "What clients say." });
  const previous = section.getByRole("button", { name: "Previous testimonial" });
  const next = section.getByRole("button", { name: "Next testimonial" });
  const activeSlide = section.getByRole("group", { name: /^\d+ of \d+$/ });
  const leftPreview = section.locator('[data-slot="-1"]');
  const rightPreview = section.locator('[data-slot="1"]');
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(section.locator("xpath=preceding-sibling::*[1]").getByRole("heading", { level: 1 })).toBeVisible();
  await expect(section.getByRole("link", { name: "Read all testimonials" })).toHaveAttribute("href", "/testimonials");
  await expect(activeSlide).toHaveCount(1);
  await expect(activeSlide).toContainText("Hezekiah Francois");
  await expect(activeSlide.getByRole("img", { name: "5 out of 5 stars" })).toBeVisible();
  await expect(activeSlide).toHaveCSS("filter", "none");
  await expect(activeSlide).toHaveCSS("transition-duration", "0s");
  await expect(leftPreview).toBeVisible();
  await expect(rightPreview).toContainText("Volodymyr");
  await expect(leftPreview).toHaveAttribute("aria-hidden", "true");
  await expect(rightPreview).toHaveAttribute("inert", "");
  await expect(leftPreview).toHaveCSS("filter", "blur(2.5px)");
  await expect(rightPreview).toHaveCSS("scale", "0.84");

  const center = (await activeSlide.boundingBox())!;
  const left = (await leftPreview.boundingBox())!;
  const right = (await rightPreview.boundingBox())!;
  expect(left.x + left.width).toBeLessThan(center.x);
  expect(right.x).toBeGreaterThan(center.x + center.width);

  await next.press("ArrowRight");
  await expect(next).toBeFocused();
  await expect(activeSlide).toContainText("Volodymyr");
  await expect(leftPreview).toContainText("Hezekiah Francois");
  await expect(activeSlide.getByRole("img")).toHaveCount(0);
  await previous.click();
  await expect(activeSlide).toContainText("Hezekiah Francois");

  const total = await section.locator('[aria-roledescription="slide"]').count();
  expect(total).toBe(testimonials.length);
  await previous.click();
  await expect(activeSlide).toHaveAttribute("aria-label", `${total} of ${total}`);
  const seen = new Set<string>();

  for (let position = 1; position <= total; position++) {
    await next.click();
    await expect(activeSlide).toHaveCount(1);
    await expect(activeSlide).toHaveAttribute("aria-label", `${position} of ${total}`);
    seen.add(await activeSlide.locator("blockquote").innerText());
  }

  expect(seen.size).toBe(total);
});
