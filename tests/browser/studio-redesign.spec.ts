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
  const cards = results.getByRole("article");
  await expect(cards).toHaveCount(2);
  await expect(results).not.toContainText(/Nov 16|Dec 7|2026|Week [14]|Skyline Flow|Plumbing in Toronto/);
  const roofing = cards.first();
  await expect(roofing.getByRole("heading", { name: "Metal roofing in the GTA" })).toBeVisible();
  await expect(roofing.locator("dt")).toHaveText(["Form leads in 30 days", "Cost per lead"]);
  await expect(roofing.locator("dd")).toHaveText(["84", "C$33.52"]);
  await expect(roofing.locator("blockquote, figcaption")).toHaveCount(0);
  await expect(roofing).toContainText("When someone requests a roofing estimate");

  const salon = cards.last();
  const review = testimonials.find(({ projectHref }) => projectHref === "/portfolio/ottawa-beauty-salon")!;
  await expect(salon.locator("figcaption")).toHaveCount(0);
  await expect(salon.locator("blockquote")).toHaveText(`“${review.content}”`);
  await expect(salon.getByText("Website redesign, SEO & Meta ads", { exact: true })).toBeVisible();
  await expect(salon.getByText("+223%", { exact: true })).toBeVisible();
  await expect(salon.getByText("Total conversations in 30 days")).toBeVisible();
  await expect(salon.locator("dl")).toHaveAccessibleName(/Facebook and Instagram.*before and after ads launched/);
  await expect(salon.locator("dt")).toHaveText(["Before", "After"]);
  await expect(salon.locator("dd")).toHaveText(["105", "339"]);

  for (const [name, href] of [
    ["metal roofing in the GTA", "/portfolio/roofing-lead-generation"],
    ["Ottawa beauty salon", "/portfolio/ottawa-beauty-salon"],
  ]) {
    const projectLink = results.getByRole("link", { name: `View project for ${name}` });
    await expect(projectLink).toHaveText("View project");
    await expect(projectLink).toHaveAttribute("href", href);
    expect((await projectLink.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  }

  const demo = page.getByRole("region", { name: "Quote requests on your phone" });
  const alert = demo.getByRole("complementary", { name: "Example phone notification" });
  await expect(alert).toContainText("New quote request");
  await expect(alert).toContainText("Roof repair in Ottawa");
  await expect(alert).toContainText("Alex · (613) 555-0142");
  await expect(demo.getByRole("combobox")).toHaveCount(0);
  await expect(demo.getByRole("link", { name: "See how it works" })).toHaveAttribute("href", "/portfolio/roofing-lead-generation");
  await expect(demo.getByRole("link", { name: "Get a free quote" })).toHaveAttribute("href", "/contact?intent=quote");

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

test("the roofing card opens an anonymous case study with the same results", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Essential only" }).click();
  await page.getByRole("link", { name: "View project for metal roofing in the GTA" }).click();
  await expect(page).toHaveURL(/\/portfolio\/roofing-lead-generation$/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("84 roofing leads in 30 days.");
  await expect(page.getByText(/C\$33\.52 in ad spend per form lead/)).toBeVisible();
  await expect(page.locator('meta[name="description"]')).toHaveAttribute("content", /84 roofing form leads in 30 days at C\$33\.52/);
  await expect(page.getByText(/campaign figures are private/)).toHaveCount(0);
});

test("project headers retain the title and back link without a separate category label", async ({ page }) => {
  for (const slug of ["skyline-flow", "ottawa-beauty-salon"]) {
    await page.goto(`/portfolio/${slug}`);
    const header = page.locator("section").filter({ has: page.getByRole("heading", { level: 1 }) });
    await expect(header.getByRole("link", { name: "All Projects" })).toHaveAttribute("href", "/portfolio");
    await expect(header.getByText("Website", { exact: true })).toHaveCount(0);
  }
});

test("the anonymous salon review links to the case study without identifying the business", async ({ page }) => {
  await page.goto("/testimonials");
  await page.getByRole("button", { name: "Essential only" }).click();
  const card = page.locator(".studio-glass").filter({ hasText: "Ottawa beauty salon" });
  await expect(card.getByText("Website redesign, SEO & Meta ads", { exact: true })).toBeVisible();
  await expect(card.locator("p")).not.toContainText(/ads/i);
  await card.getByRole("link", { name: "View the project for Ottawa beauty salon" }).click();
  await expect(page).toHaveURL(/\/portfolio\/ottawa-beauty-salon$/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Website, SEO & Ads for an Ottawa Salon");
  await expect(page.getByRole("link", { name: "Visit Live Site" })).toHaveCount(0);
  await expect(page.getByRole("heading", { name: "Meta Ads", exact: true })).toBeVisible();
  await expect(page.getByText(/105 conversations.*Facebook and Instagram.*339.*182.*ads.*157.*organic/)).toBeVisible();
  await expect(page.getByRole("link", { name: "Meta Ads", exact: true })).toHaveAttribute("href", "/services/facebook-lead-generation");
});

test("mobile backgrounds reach the top while navigation clears the status bar", async ({ page, isMobile }) => {
  test.skip(!isMobile, "iPhone safe-area layout");
  await page.emulateMedia({ reducedMotion: "reduce" });
  const nav = page.getByRole("navigation", { name: "Main navigation" });
  for (const path of ["/", "/contact", "/guides", "/services/facebook-lead-generation"]) {
    await page.goto(path);
    await expect(page.locator('meta[name="viewport"]')).toHaveAttribute("content", /viewport-fit=cover/);
    const hero = page.locator("main :is(header, section)").first();
    await expect(hero).toHaveCSS("background-image", /gradient/);
    const padding = await hero.evaluate(el => parseFloat(getComputedStyle(el).paddingTop));
    // Browser emulation has no physical cutout. Simulate a Dynamic Island inset.
    await page.addStyleTag({ content: ":root { --safe-top: 59px; }" });
    expect((await hero.boundingBox())!.y).toBe(0);
    expect((await nav.boundingBox())!.y).toBe(73);
    expect(await hero.evaluate(el => parseFloat(getComputedStyle(el).paddingTop))).toBeCloseTo(padding + 59);
  }
  await page.getByRole("button", { name: "Essential only" }).click();
  await page.getByRole("button", { name: "Open menu" }).click();
  const close = page.getByRole("dialog").getByRole("button", { name: "Close" });
  await expect(close).toBeVisible();
  await expect.poll(async () => (await close.boundingBox())?.y).toBeGreaterThanOrEqual(59);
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
  const salon = section.locator('[aria-roledescription="slide"]').filter({ hasText: "Ottawa beauty salon" });
  await expect(salon.locator("figcaption")).toContainText("Website redesign, SEO & Meta ads");
  await expect(salon.locator("blockquote")).not.toContainText(/ads/i);
});
