import { expect, test } from "@playwright/test";
import { testimonials } from "../../src/lib/testimonials";

test("the homepage hero fills the first screen and page progress follows scrolling", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await page.getByRole("button", { name: "Essential only" }).click();

  const hero = page.getByRole("region", { name: /Get more calls\.\s*Book more jobs\./ });
  await expect(hero.getByRole("heading", { level: 1 })).toBeInViewport();
  await expect.poll(() => hero.evaluate((element) =>
    element.getBoundingClientRect().height - window.innerHeight,
  )).toBeGreaterThanOrEqual(-1);
  await expect(hero.getByRole("link", { name: "Get more leads" })).toHaveAttribute("href", "/contact?intent=quote");
  await expect(page.getByRole("region", { name: "From first visit to first enquiry" })).toHaveCount(0);

  const seeResults = hero.getByRole("link", { name: "See how we get you more leads" });
  await expect(seeResults).toBeInViewport();
  await seeResults.press("Enter");
  await expect(page).toHaveURL(/#client-results$/);
  await expect(page.locator("#client-results")).toBeInViewport();

  const results = page.getByRole("region", { name: "What changed for our clients" });
  for (const project of ["/portfolio/skyline-flow", "/portfolio/white-beauty-space"]) {
    const review = testimonials.find(({ projectHref }) => projectHref === project)!;
    const example = results.getByRole("article").filter({ hasText: review.role });
    await expect(example.locator("blockquote")).toHaveText(`“${review.content}”`);
    await expect(example.getByRole("link")).toHaveAttribute("href", project);
  }

  const demo = page.locator("#selected-work");
  await demo.getByRole("combobox").selectOption("Roof inspection");
  await demo.getByRole("button", { name: "Preview the owner’s alert" }).click();
  await expect(demo.getByText("New roofing enquiry")).toBeVisible();
  await expect(demo.getByText("Roof inspection · Ottawa")).toBeVisible();
  await demo.getByRole("button", { name: "Show the form again" }).click();
  await expect(demo.getByText("Facebook quote form", { exact: true })).toBeVisible();

  // Returning to the hero leaves the fragment in the URL.
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
  await expect(results).not.toBeInViewport();
  await seeResults.click();
  await expect(results.getByRole("heading", { level: 2 })).toBeInViewport();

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
  await expect(section.locator("xpath=preceding-sibling::*[1]").getByRole("heading", { name: "Our services" })).toBeVisible();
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
