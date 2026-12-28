import { expect, test } from "@playwright/test";

test("the hero limits pointer travel and honours reduced motion", async ({ page, isMobile }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  const quote = page.locator('[data-placement="hero"]');
  await page.getByRole("button", { name: "Essential only" }).click();
  await expect(quote).toBeVisible();
  const bounds = await quote.boundingBox();
  if (!bounds) throw new Error("Missing hero action");
  await page.mouse.move(bounds.x + 12, bounds.y + bounds.height / 2);
  if (!isMobile) {
    await expect(quote).toHaveAttribute("data-tracking", "");
    const pull = await quote.evaluate((el) => {
      const style = getComputedStyle(el);
      return Math.hypot(parseFloat(style.getPropertyValue("--pointer-x")), parseFloat(style.getPropertyValue("--pointer-y")));
    });
    expect(pull).toBeGreaterThan(0);
    expect(pull).toBeLessThanOrEqual(6.001);
  }
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(quote).not.toHaveAttribute("data-tracking", "");
  await expect(quote).toHaveCSS("translate", "none");
});

test("demo blocks can be reordered without dragging and restored in place", async ({ page }) => {
  await page.goto("/services/website-development");
  await page.getByRole("button", { name: "Essential only" }).click();
  const button = (name: string) => page.getByRole("button", { name, exact: true });
  await button("Navigation Bar").click();
  await button("Hero Section").click();
  await button("Move Hero Section up").click();
  await expect(button("Move Hero Section up")).toBeDisabled();
  await button("Remove Hero Section").click();
  await button("Undo").click();
  await expect(button("Move Hero Section up")).toBeDisabled();
  await expect(button("Move Navigation Bar up")).toBeEnabled();
  await expect(button("Undo")).toHaveCount(0);
});

test("rapid filter changes settle on the final category", async ({ page }) => {
  await page.goto("/portfolio");
  await page.getByRole("button", { name: "Essential only" }).click();
  const filters = page.locator('[data-track-selection="filter"]');
  const all = filters.getByRole("button", { name: "All", exact: true });
  const initial = await page.locator("#portfolio-projects > div").count();
  expect(initial).toBeGreaterThan(0);
  await filters.getByRole("button", { name: "Design", exact: true }).click();
  await filters.getByRole("button", { name: "Website", exact: true }).click();
  await all.click();
  await expect(all).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("#portfolio-projects > div")).toHaveCount(initial);
  await expect.poll(() => filters.evaluate((el) => {
    const selected = el.querySelector<HTMLElement>('[aria-pressed="true"]')!;
    return getComputedStyle(el).getPropertyValue("--selection-x") === selected.offsetLeft + "px";
  })).toBe(true);
});

test("workflow controls support keyboard placement, movement and undo", async ({ page }) => {
  await page.goto("/ai-automation");
  await page.getByRole("button", { name: "Essential only" }).click();
  const add = page.getByRole("button", { name: /^Gmail Inbox/ });
  await add.focus();
  await add.press("Enter");
  const node = page.locator(".workflow-node").first();
  await expect(node).toBeVisible();
  const start = await node.evaluate((el) => (el as HTMLElement).offsetLeft);
  await node.press("ArrowRight");
  await expect.poll(() => node.evaluate((el) => (el as HTMLElement).offsetLeft)).toBe(start + 8);
  await page.getByRole("button", { name: "Remove Gmail Inbox" }).click();
  await expect(node).toHaveCount(0);
  await page.getByRole("button", { name: "Undo" }).click();
  await expect.poll(() => node.evaluate((el) => (el as HTMLElement).offsetLeft)).toBe(start + 8);
});
