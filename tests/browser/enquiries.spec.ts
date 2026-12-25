import { test, expect, type APIRequestContext, type Page } from "@playwright/test";
import { readFile } from "node:fs/promises";

const fixture = "http://127.0.0.1:4317";
async function state(request: APIRequestContext) { return (await request.get(`${fixture}/__test/state`)).json(); }
test.beforeEach(async ({ page, request }) => {
  await request.post(`${fixture}/__test/reset`);
  // These tests must never reach EmailJS, Calendly, analytics or another real service.
  await page.route("**/*", route => {
    const url = new URL(route.request().url());
    return ["127.0.0.1", "localhost"].includes(url.hostname) ? route.continue() : route.abort();
  });
});

const publicForms = [
  { path: "/services/facebook-lead-generation", form: "Request a free campaign review", website: false, details: "message", success: "Your request is in." },
  { path: "/services/roofing-facebook-ads", form: "Request a free campaign review", website: false, details: "message", success: "Your request is in.", subject: "Free roofing Facebook campaign review" },
  { path: "/contact", form: "Project inquiry", website: false, details: "message", success: "Your message is in." },
  { path: "/contact?intent=quote", form: "Request a free quote", website: false, details: "message", success: "Your quote request is in.", subject: "Free quote request" },
  { path: "/contact?intent=review", form: "Request a website review", website: true, details: "message", success: "Your review request is in." },
  { path: "/websites-for-contractors", form: "Request a free website review", website: true, details: "problem", success: "Your review request is in." },
];
for (const item of publicForms) test(`${item.subject ?? item.form}: required fields, saved enquiry and captured notification`, async ({ page, request }) => {
  await page.goto(item.path + (item.path.includes("?") ? "&" : "?") + "utm_source=browser-test&utm_campaign=workflow");
  const form = page.getByRole("form", { name: item.form, exact: true });
  const submit = form.getByRole("button", { name: /send|get my|request/i });
  await submit.click();
  expect((await state(request)).leads).toHaveLength(0);
  await form.locator('[name="name"]').fill("Synthetic Browser Enquiry");
  await form.locator('[name="email"]').fill("browser@example.com");
  if (item.path === "/contact?intent=quote") {
    await expect(form.getByRole("textbox")).toHaveCount(3);
  }
  if (item.website) await form.locator('[name="website"]').fill("example.com");
  await form.locator(`[name="${item.details}"]`).fill("Synthetic request for a website and advertising review.");
  await submit.click();
  await expect(page.getByRole("heading", { name: item.success, exact: true })).toBeVisible();
  await expect.poll(async () => (await state(request)).jobs.filter((job: { status: string }) => job.status === "sent").length).toBe(1);
  const saved = await state(request);
  expect(saved.leads).toHaveLength(1); expect(saved.emails).toHaveLength(1);
  expect(saved.leads[0].attribution.utm.utm_source).toBe("browser-test");
  if (item.subject) {
    expect(saved.leads[0].subject).toBe(item.subject);
    expect(saved.leads[0].attribution.landingPath).toBe(item.path.split("?")[0]);
  }
  expect(saved.siteEvents.filter((event: { event_name: string }) => event.event_name === "lead_saved")).toHaveLength(1);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
});

test("roofing budget calculator updates spend and goal estimates without submitting an enquiry", async ({ page, request }) => {
  await page.goto("/services/roofing-facebook-ads");
  await page.getByRole("button", { name: "Essential only" }).click();
  await page.getByRole("link", { name: "Calculate your ad budget" }).click();
  await expect(page).toHaveURL(/\/guides\/facebook-ads-budget-calculator#calculator$/);

  const valueFor = (label: string) => page.getByText(label, { exact: true }).locator("..").locator("dd");
  await expect(valueFor("Total campaign budget")).toHaveText("$800");
  await expect(valueFor("Estimated enquiries")).toHaveText("20");
  await page.getByLabel("Monthly ad spend (CAD)", { exact: true }).fill("900");
  await expect(valueFor("Estimated paying customers")).toHaveText("3");
  await expect(valueFor("Cost per acquired customer")).toHaveText("$366.67");

  await page.getByRole("button", { name: "Start with a goal" }).click();
  await page.getByLabel("Enquiry-to-customer rate (%)", { exact: true }).fill("15");
  await expect(valueFor("Enquiries to aim for")).toHaveText("14");
  await expect(valueFor("Required ad spend")).toHaveText("$420");
  await expect(valueFor("Total campaign budget")).toHaveText("$620");

  const cost = page.getByLabel("Estimated cost per lead (CAD)", { exact: true });
  await cost.fill("0");
  await expect(cost).toHaveAttribute("aria-invalid", "true");
  await expect(valueFor("Total campaign budget")).toHaveCount(0);
  await page.getByRole("button", { name: "Reset example numbers" }).click();
  await expect(valueFor("Total campaign budget")).toHaveText("$800");
  expect((await state(request)).leads).toHaveLength(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
});

test("Ottawa website page leads into a self-assessment with editable answers and a tailored action plan", async ({ page, request }) => {
  await page.goto("/ottawa-website-design");
  await page.getByRole("button", { name: "Essential only" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Website design in Ottawa.");
  await page.getByRole("link", { name: "Take the free website audit" }).click();
  await expect(page).toHaveURL(/\/guides\/website-audit-tool#audit$/);

  const next = page.getByRole("button", { name: "Next question" });
  await expect(next).toBeDisabled();
  await page.getByRole("radio", { name: "Yes, I checked this" }).check();
  await next.click();
  await page.getByRole("radio", { name: "Not sure yet" }).check();
  await next.click();
  await page.getByRole("radio", { name: "Needs work" }).check();
  await page.getByRole("button", { name: "Back", exact: true }).click();
  await expect(page.getByRole("radio", { name: "Not sure yet" })).toBeChecked();
  await next.click();
  await expect(page.getByRole("radio", { name: "Needs work" })).toBeChecked();
  await next.click();

  for (const answer of ["Needs work", "Yes, I checked this", "Not sure yet", "Yes, I checked this"]) {
    await page.getByRole("radio", { name: answer }).check();
    await next.click();
  }
  await page.getByRole("radio", { name: "Yes, I checked this" }).check();
  await page.getByRole("button", { name: "See my results" }).click();

  const audit = page.getByRole("region", { name: "Interactive website audit" });
  await expect(audit.getByRole("heading", { name: "Your website audit" })).toBeVisible();
  const count = (label: string) => audit.getByText(label, { exact: true }).locator("..").locator("dd");
  await expect(count("Confirmed")).toHaveText("4");
  await expect(count("Needs work")).toHaveText("2");
  await expect(count("Still to verify")).toHaveText("2");
  await expect(audit.getByRole("region", { name: "Fix first" }).getByRole("listitem").first()).toContainText("Enquiry delivery");
  await expect(audit.getByRole("region", { name: "Verify next" }).getByRole("listitem").first()).toContainText("Mobile experience");
  await expect(audit.getByRole("link", { name: "Get a free website review" })).toHaveAttribute("href", "/contact?service=website-development&intent=review#inquiry-form");
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
  await page.getByRole("button", { name: "Change answers" }).click();
  await page.getByRole("radio", { name: "Not sure yet" }).check();
  await page.getByRole("button", { name: "See my results" }).click();
  await expect(count("Confirmed")).toHaveText("3");
  await page.getByRole("button", { name: "Start again" }).click();
  await expect(next).toBeDisabled();
  await expect(page.getByRole("radio", { name: "Yes, I checked this" })).not.toBeChecked();
  expect((await state(request)).leads).toHaveLength(0);
});

test("public form honeypots are excluded from autofill without blocking a real enquiry", async ({ page, request }) => {
  await page.goto("/contact");
  const form = page.getByRole("form", { name: "Project inquiry", exact: true });
  const honeypot = form.locator('[name="companyFax"]');
  await expect(honeypot).toHaveAttribute("readonly", "");
  await expect(honeypot).toHaveAttribute("autocomplete", "off");
  await expect(honeypot).toHaveAttribute("data-1p-ignore", "true");
  await expect(honeypot).toHaveAttribute("data-lpignore", "true");
  await form.getByLabel("Name", { exact: true }).fill("Synthetic Autofill Enquiry");
  await form.getByLabel("Email", { exact: true }).fill("autofill@example.com");
  await form.locator('[name="message"]').fill("Please help with a website and advertising project.");
  await form.getByRole("button", { name: "Send message" }).click();
  await expect(page.getByRole("heading", { name: "Your message is in.", exact: true })).toBeVisible();
  await expect.poll(async () => (await state(request)).leads.length).toBe(1);
});

test("campaign form: corrected validation and uncertain-response retry never duplicate the lead", async ({ page, request }) => {
  await page.goto("/services/facebook-lead-generation");
  const form = page.getByRole("form", { name: "Request a free campaign review" });
  await form.getByLabel("Name", { exact: true }).fill("Synthetic Retry Enquiry");
  await form.getByLabel("Email", { exact: true }).fill("retry@example.com");
  await form.getByLabel("Website", { exact: false }).fill("not a valid website");
  await form.locator('[name="message"]').fill("Synthetic review request to test safe retries.");
  await form.getByRole("button", { name: "Get my free campaign review" }).click();
  await expect(form.getByRole("alert")).toContainText("valid business website");
  expect((await state(request)).leads).toHaveLength(0);
  await form.getByLabel("Website", { exact: false }).fill("");
  let first = true; const ids: string[] = [];
  await page.route("**/api/leads", async route => {
    ids.push(route.request().postDataJSON().submissionId);
    const response = await route.fetch(); // The real local transaction commits.
    if (first) { first = false; await route.fulfill({ status: 503, json: { error: "Synthetic response interruption. Please retry." } }); }
    else await route.fulfill({ response });
  });
  await form.getByRole("button", { name: "Get my free campaign review" }).click({ clickCount: 2 });
  await expect(form.getByRole("alert")).toContainText("Synthetic response interruption");
  expect(ids).toHaveLength(1);
  await form.getByRole("button", { name: "Get my free campaign review" }).click();
  await expect(page.getByRole("heading", { name: "Your request is in." })).toBeVisible();
  expect(ids).toHaveLength(2); expect(ids[1]).toBe(ids[0]);
  await expect.poll(async () => (await state(request)).emails.length).toBe(1);
  const saved = await state(request);
  expect(saved.leads).toHaveLength(1); expect(saved.jobs).toHaveLength(1);
  expect(saved.siteEvents.filter((event: { event_name: string }) => event.event_name === "lead_saved")).toHaveLength(1);
});

async function signIn(page: Page, request: APIRequestContext) {
  await page.goto("/dashboard/leads");
  await page.getByLabel("Email", { exact: true }).fill("myroslav@kredance.com");
  await page.getByRole("button", { name: "Send sign-in code" }).click();
  await expect(page.getByLabel("Eight-digit code")).toBeVisible();
  const messages = (await state(request)).emails;
  const code = messages[0].payload.template_params.message.match(/code is: (\d{8})/)[1];
  await page.getByLabel("Eight-digit code").fill(code);
  await page.getByRole("button", { name: "Open dashboard", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Follow up with leads" })).toBeVisible();
}

test("contact form points to invalid input, preserves the message, and accepts an empty optional website", async ({ page, request }) => {
  await page.addInitScript(() => localStorage.setItem("kredance:analytics-consent:v1", "granted"));
  await page.goto("/contact?service=design");
  const form = page.getByRole("form", { name: "Project inquiry", exact: true });
  await form.getByLabel("Name", { exact: true }).fill("Synthetic Validation Enquiry");
  await form.getByLabel("Email", { exact: true }).fill("validation@example.com");
  const website = form.locator('[name="website"]');
  const details = form.locator('[name="message"]');
  await website.fill("not a website");
  await details.fill("Please help with a website and advertising project.");
  let submissions = 0;
  page.on("request", request => { if (new URL(request.url()).pathname === "/api/leads") submissions++; });
  await form.getByRole("button", { name: "Send message" }).click();
  await expect(form.getByRole("alert")).toContainText("valid business website");
  await expect(website).toBeFocused();
  await expect(details).toHaveValue("Please help with a website and advertising project.");
  expect(submissions).toBe(0);
  await expect.poll(async () => (await state(request)).siteEvents.filter((event: { error_code: string }) => event.error_code === "validation").length).toBe(1);
  const diagnostic = (await state(request)).siteEvents.find((event: { event_name: string }) => event.event_name === "form_error");
  expect(diagnostic).toMatchObject({ error_code: "validation", error_field: "website", http_status: null });
  await website.fill("     ");
  await form.getByRole("button", { name: "Send message" }).click();
  await expect(page.getByRole("heading", { name: "Your message is in.", exact: true })).toBeVisible();
  await expect.poll(async () => (await state(request)).emails.length).toBe(1);
  expect(submissions).toBe(1);
  expect((await state(request)).leads[0].website).toBe("");
});

test("contact form recovers from a server field error and records only safe diagnostics", async ({ page, request }) => {
  await page.addInitScript(() => localStorage.setItem("kredance:analytics-consent:v1", "granted"));
  await page.goto("/contact");
  const form = page.getByRole("form", { name: "Project inquiry", exact: true });
  await form.getByLabel("Name", { exact: true }).fill("Synthetic Server Validation");
  await form.getByLabel("Email", { exact: true }).fill("server-validation@example.com");
  const details = form.locator('[name="message"]');
  await details.fill("Synthetic project details for a form test.");
  const ids: string[] = [];
  await page.route("**/api/leads", async route => {
    ids.push(route.request().postDataJSON().submissionId);
    if (ids.length === 1) return route.fulfill({ status: 422, json: { error: "Please check your project details.", code: "validation", field: "problem" } });
    return route.continue();
  });
  await form.getByRole("button", { name: "Send message" }).click();
  await expect(details).toBeFocused();
  await expect(form.getByRole("alert")).toContainText("check your project details");
  await expect.poll(async () => (await state(request)).siteEvents.filter((event: { http_status: number }) => event.http_status === 422).length).toBe(1);
  await details.fill("Corrected synthetic project details for a form test.");
  await form.getByRole("button", { name: "Send message" }).click();
  await expect(page.getByRole("heading", { name: "Your message is in.", exact: true })).toBeVisible();
  expect(ids).toHaveLength(2);
  expect(ids[0]).not.toBe(ids[1]);
  expect((await state(request)).leads).toHaveLength(1);
});

test("contact form works without AbortSignal.timeout and preserves identity after a lost response", async ({ page, request }) => {
  await page.addInitScript(() => Object.defineProperty(AbortSignal, "timeout", { value: undefined, configurable: true }));
  await page.goto("/contact");
  const form = page.getByRole("form", { name: "Project inquiry", exact: true });
  await form.getByLabel("Name", { exact: true }).fill("Synthetic Contact Retry");
  await form.getByLabel("Email", { exact: true }).fill("contact-retry@example.com");
  await form.locator('[name="message"]').fill("A synthetic enquiry to verify a lost response.");
  const ids: string[] = [];
  await page.route("**/api/leads", async route => {
    ids.push(route.request().postDataJSON().submissionId);
    const response = await route.fetch();
    if (ids.length === 1) return route.abort("connectionreset");
    return route.fulfill({ response });
  });
  await form.getByRole("button", { name: "Send message" }).click();
  await expect(form.getByRole("alert")).toContainText("Check your connection");
  await expect(form.getByLabel("Name", { exact: true })).toHaveValue("Synthetic Contact Retry");
  await form.getByRole("button", { name: "Send message" }).click();
  await expect(page.getByRole("heading", { name: "Your message is in.", exact: true })).toBeVisible();
  expect(ids).toHaveLength(2); expect(ids[0]).toBe(ids[1]);
  await expect.poll(async () => (await state(request)).emails.length).toBe(1);
  expect((await state(request)).leads).toHaveLength(1);
});

test("owner can record a referral, update it, and download a filtered CSV without sending mail", async ({ page, request }) => {
  await signIn(page, request);
  await page.getByRole("button", { name: "Add enquiry", exact: true }).click();
  const dialog = page.getByRole("dialog", { name: "Add an enquiry" });
  await dialog.getByLabel("Contact name").fill("Synthetic Referral");
  await dialog.getByRole("textbox", { name: "Business (optional)", exact: true }).fill("Café Roofing, Inc.");
  await dialog.getByLabel("What are they interested in?").fill("A synthetic referral asking about a website.");
  await dialog.getByRole("button", { name: "Add enquiry", exact: true }).click();
  await expect(dialog.getByRole("alert")).toContainText("email address or another way");
  await dialog.getByLabel("Other contact details").fill("+1 555 010 2000");
  const manualRequests: string[] = [];
  await page.route("**/api/dashboard", async route => {
    if (route.request().method() !== "POST") return route.continue();
    manualRequests.push(route.request().postData()!);
    const response = await route.fetch();
    if (manualRequests.length === 1) await route.fulfill({ status: 503, json: { error: "Synthetic interruption after save." } });
    else await route.fulfill({ response });
  });
  await dialog.getByRole("button", { name: "Add enquiry", exact: true }).click();
  await expect(dialog.getByRole("alert")).toContainText("Synthetic interruption");
  await expect(dialog.getByLabel("Contact name")).toBeDisabled();
  await dialog.getByRole("button", { name: "Retry save", exact: true }).click();
  await expect(dialog).not.toBeVisible();
  expect(manualRequests).toHaveLength(2); expect(manualRequests[1]).toBe(manualRequests[0]);
  await expect(page.getByRole("status")).toContainText("No message was sent");
  await page.getByLabel("Search leads").fill("Café Roofing");
  await page.getByRole("button", { name: /Synthetic Referral ·/ }).click();
  const editor = page.getByRole("dialog").filter({ has: page.getByRole("heading", { name: "Synthetic Referral", exact: true }) });
  await expect(editor).toHaveAttribute("aria-labelledby", "lead-editor-heading");
  await editor.getByRole("combobox", { name: "Status", exact: true }).selectOption("contacted");
  await editor.getByLabel("Next action", { exact: true }).fill("Prepare a website review");
  await editor.getByRole("button", { name: "Save lead" }).click();
  await expect(editor).not.toBeVisible();
  await page.getByLabel("Filter leads").selectOption("contacted");
  const downloadPromise = page.waitForEvent("download");
  await page.getByRole("button", { name: "Export CSV" }).click();
  const download = await downloadPromise;
  const csv = await readFile((await download.path())!, "utf8");
  expect(csv).toContain('"Café Roofing, Inc."'); expect(csv).toContain('"contacted"');
  expect(csv).toContain('"\'+1 555 010 2000"');
  expect(csv).not.toContain("payload_hash");
  const saved = await state(request);
  expect(saved.leads).toHaveLength(1); expect(saved.jobs).toHaveLength(0);
  expect(saved.emails).toHaveLength(1); // Only the captured owner login code.
  expect(saved.siteEvents).toHaveLength(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
});
