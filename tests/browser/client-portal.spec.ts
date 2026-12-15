import { expect, test } from "@playwright/test";

const fixture = `http://127.0.0.1:${process.env.TEST_FIXTURE_PORT ?? "4317"}`;

test("owner converts an enquiry and a client signs in and approves work", async ({ page, request, browser }, testInfo) => {
  await request.post(`${fixture}/__test/reset`);
  await page.route("**/*", (route) =>
    new URL(route.request().url()).hostname === "127.0.0.1" ? route.continue() : route.abort(),
  );
  await page.goto("/contact");
  const enquiry = page.getByRole("form", { name: "Project inquiry", exact: true });
  await enquiry.locator('[name="name"]').fill("Synthetic Portal Client");
  await enquiry.locator('[name="email"]').fill("portal-client@example.com");
  await enquiry.locator('[name="message"]').fill("A synthetic website project enquiry to test client onboarding.");
  await enquiry.getByRole("button", { name: "Send message" }).click();
  await expect(page.getByRole("heading", { name: "Your message is in." })).toBeVisible();

  await page.goto("/dashboard/leads");
  await page.getByLabel("Email", { exact: true }).fill("myroslav@kredance.com");
  await page.getByRole("button", { name: "Send sign-in code" }).click();
  await expect(page.getByLabel("Eight-digit code")).toBeVisible();
  const { emails } = await (await request.get(`${fixture}/__test/state`)).json();
  const ownerCode = emails.map((row: { payload: { template_params: { message: string } } }) =>
    row.payload.template_params.message.match(/code is: (\d{8})/)?.[1],
  ).find(Boolean);
  await page.getByLabel("Eight-digit code").fill(ownerCode);
  await page.getByRole("button", { name: "Open dashboard", exact: true }).click();
  await page.getByRole("button", { name: /Synthetic Portal Client/ }).first().click();
  await page.getByRole("link", { name: "Start a client project" }).click();
  await expect(page.getByLabel("Client email")).toHaveValue("portal-client@example.com");
  await page.getByLabel("Project name").fill("Synthetic homepage");
  await page.getByRole("button", { name: "Create project" }).click();
  await expect(page.getByRole("heading", { name: "Synthetic homepage" })).toBeVisible();

  await page.getByText("Review the homepage draft", { exact: true }).click();
  const edit = page.getByRole("form", { name: "Edit Review the homepage draft" });
  await edit.getByLabel("Status").selectOption("client");
  await edit.getByLabel("Preview or deliverable link").fill("https://example.com/synthetic-preview");
  await edit.getByRole("button", { name: "Save task" }).click();
  await expect(page.getByText("Task saved.", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Send sign-in email" }).click();
  await expect(page.getByText("Sign-in email requested.", { exact: true })).toBeVisible();
  const report = page.getByRole("form", { name: "Publish weekly results" });
  for (const [week, sessions, enquiries] of [["2026-11-30", "120", "6"], ["2026-12-07", "240", "12"]]) {
    await report.getByLabel("Week starting (Monday)").fill(week);
    await report.getByLabel("Website sessions").fill(sessions);
    await report.getByLabel("Website enquiries").fill(enquiries);
    await report.getByLabel("Source or context").fill("Synthetic website report");
    await report.getByRole("button", { name: "Publish weekly results" }).click();
    await expect(page.getByText("Weekly results published.", { exact: true })).toBeVisible();
  }

  await page.getByRole("button", { name: "Preview client dashboards" }).click();
  await expect(page).toHaveURL(/\/dashboard$/);
  const clientPicker = page.getByRole("combobox", { name: "Client", exact: true });
  await expect(clientPicker.getByRole("option", { name: "Synthetic Portal Client" })).toHaveCount(1);
  await page.getByRole("button", { name: "View as client" }).click();
  await expect(clientPicker).toHaveCount(0);
  await page.getByRole("button", { name: "Tasks", exact: true }).click();
  await page.getByText("Respond to draft", { exact: true }).click();
  await expect(page.getByRole("button", { name: "Approve", exact: true })).toBeDisabled();
  await page.getByRole("button", { name: "Back to owner preview" }).click();
  await page.getByRole("link", { name: "Manage clients" }).click();
  await expect(page.getByRole("heading", { name: "Synthetic homepage" })).toBeVisible();

  const clientContext = await browser.newContext({ viewport: page.viewportSize() ?? undefined });
  try {
    await clientContext.route("**/*", (route) =>
      new URL(route.request().url()).hostname === "127.0.0.1" ? route.continue() : route.abort(),
    );
    const client = await clientContext.newPage();
    await client.goto(new URL("/clients", page.url()).href);
    await expect(client).toHaveURL(/\/dashboard$/);
    await client.getByRole("button", { name: "I already have a code" }).click();
    await client.getByLabel("Email address").fill("portal-client@example.com");
    await client.getByLabel("Sign-in code").fill("123456");
    await client.getByRole("button", { name: "Sign in", exact: true }).click();
    await expect(client.getByRole("heading", { name: "Synthetic Portal Client" })).toBeVisible();
    await expect(client.getByRole("region", { name: "Results snapshot" })).toContainText("240");
    const sidebar = client.getByRole("navigation", { name: "Client dashboard" });
    const workspace = client.getByRole("region", { name: "Project workspace" });
    if (testInfo.project.name === "mobile") {
      await workspace.evaluate((element) => element.scrollTo({ top: element.scrollHeight, behavior: "instant" }));
      await expect.poll(() => workspace.evaluate((element) => element.scrollTop)).toBeGreaterThan(0);
      await expect(sidebar).toBeInViewport({ ratio: 1 });
      await expect(client.getByRole("group", { name: "Account actions" })).toBeInViewport({ ratio: 1 });
      const workspaceBounds = (await workspace.boundingBox())!;
      const navBounds = (await sidebar.boundingBox())!;
      expect(workspaceBounds.y + workspaceBounds.height).toBeLessThanOrEqual(navBounds.y);
    }
    await sidebar.getByRole("button", { name: "Analytics", exact: true }).click();
    await expect(sidebar.getByRole("button", { name: "Analytics", exact: true })).toHaveAttribute("aria-pressed", "true");
    if (testInfo.project.name === "mobile") {
      await expect.poll(() => workspace.evaluate((element) => element.scrollTop)).toBe(0);
    }
    const period = client.getByRole("region", { name: "Results for selected period" });
    await expect(period).toContainText("360");
    await client.getByLabel("Date range").selectOption("1");
    await expect(period).toContainText("240");
    await expect(period).toContainText("5%");
    await client.getByRole("group", { name: "Chart metric" }).getByRole("button", { name: "Website sessions" }).click();
    await expect(client.getByRole("list", { name: "Website sessions" })).toContainText("240");
    await sidebar.getByRole("button", { name: "Tasks", exact: true }).click();
    await client.getByText("Respond to draft", { exact: true }).click();
    const approval = client.getByRole("form", { name: "Respond to Review the homepage draft" });
    await approval.getByRole("button", { name: "Approve", exact: true }).click();
    await expect(client.getByRole("region", { name: "Completed", exact: true })).toContainText("Review the homepage draft");
    const admin = await clientContext.request.get(new URL("/api/dashboard/clients", page.url()).href);
    expect(admin.status()).toBe(401);
    const origin = new URL(page.url()).origin;
    const preview = await clientContext.request.post(origin + "/api/clients", {
      data: { action: "preview" }, headers: { origin },
    });
    expect(preview.status()).toBe(401);

    await page.reload();
    await expect(page.getByRole("region", { name: "Recent updates" })).toContainText("Approved: Review the homepage draft");
    expect((await page.request.post(origin + "/api/dashboard/auth", {
      data: { action: "logout" }, headers: { origin },
    })).ok()).toBe(true);
    expect((await page.request.get(origin + "/api/clients")).status()).toBe(401);
    await client.getByRole("button", { name: "Sign out" }).click();
    await expect(client.getByRole("heading", { name: "Client portal", exact: true })).toBeVisible();
  } finally {
    await clientContext.close();
  }
});
