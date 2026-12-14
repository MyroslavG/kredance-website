import { strict as assert } from "node:assert";
import { generateKeyPairSync } from "node:crypto";
import { test } from "node:test";
import { fetchWeeklyResults, lastClosedWeek } from "../src/lib/portal/reporting";

const source = {
  project_id: "local-fixture", revision: 0, enabled: true, last_sync_at: null, last_error: null,
  account_id: "500", campaigns: ["123", "456"], event_name: "lead", hostname: null, kind: "ads" as const,
};
const period = { start: "2026-12-07", end: "2026-12-13" };

test("report dates use the prior completed Toronto week across midnight UTC", () => {
  assert.deepEqual(lastClosedWeek(new Date("2026-12-14T06:00:00Z")), period);
  assert.deepEqual(lastClosedWeek(new Date("2026-12-14T02:00:00Z")), { start: "2026-11-30", end: "2026-12-06" });
});

test("Meta sums only assigned campaigns and the selected lead action in the account's currency", async () => {
  const env = { PORTAL_META_ACCESS_TOKEN: "test-token", PORTAL_META_GRAPH_VERSION: "v27.0" };
  const request: typeof fetch = async (input, options) => {
    const url = new URL(String(input));
    assert.equal(url.origin, "https://graph.facebook.com");
    assert.equal(new Headers(options?.headers).get("Authorization"), "Bearer test-token");
    assert(!url.searchParams.has("access_token"));
    if (!url.pathname.endsWith("insights")) {
      assert.equal(url.searchParams.get("ids"), "123,456");
      return Response.json({ "123": { id: "123", account_id: "500" }, "456": { id: "456", account_id: "500" } });
    }
    assert.deepEqual(JSON.parse(url.searchParams.get("filtering")!)[0].value, source.campaigns);
    assert.deepEqual(JSON.parse(url.searchParams.get("time_range")!), { since: period.start, until: period.end });
    return Response.json({ data: [
      { account_id: "500", campaign_id: "123", account_currency: "USD", impressions: "2400", spend: "13.03", actions: [{ action_type: "lead", value: "4" }, { action_type: "other", value: "100" }] },
      { account_id: "500", campaign_id: "456", account_currency: "USD", impressions: "600", spend: "5.12" },
    ] });
  };
  assert.deepEqual(await fetchWeeklyResults(source, period, env, request), { traffic: 3000, leads: 4, spend: 1815, currency: "USD" });
  await assert.rejects(fetchWeeklyResults(source, period, env, async () => Response.json({
    "123": { id: "123", account_id: "999" }, "456": { id: "456", account_id: "500" },
  })), /does not belong/);
});

test("GA4 counts sessions independently of the exact hostname and enquiry event filters", async () => {
  const { privateKey } = generateKeyPairSync("rsa", { modulusLength: 2048 });
  const env = {
    PORTAL_GOOGLE_CLIENT_EMAIL: "reports@example.com",
    PORTAL_GOOGLE_PRIVATE_KEY: privateKey.export({ type: "pkcs8", format: "pem" }).toString(),
  };
  const request: typeof fetch = async (input, options) => {
    const url = new URL(String(input));
    if (url.hostname === "oauth2.googleapis.com") {
      const assertion = new URLSearchParams(String(options?.body)).get("assertion")!;
      const payload = JSON.parse(Buffer.from(assertion.split(".")[1], "base64url").toString());
      assert.equal(payload.scope, "https://www.googleapis.com/auth/analytics.readonly");
      return Response.json({ access_token: "test-token" });
    }
    assert.equal(url.href, "https://analyticsdata.googleapis.com/v1beta/properties/500:batchRunReports");
    const [sessions, leads] = JSON.parse(String(options?.body)).requests;
    assert.equal(sessions.metrics[0].name, "sessions");
    assert.equal(sessions.dimensionFilter.filter.stringFilter.value, "client.example.com");
    assert.deepEqual(leads.dimensionFilter.andGroup.expressions.map((item: { filter: { fieldName: string } }) => item.filter.fieldName), ["hostName", "eventName"]);
    return Response.json({ reports: [
      { rowCount: 1, rows: [{ metricValues: [{ value: "120" }] }] },
      { rowCount: 1, rows: [{ metricValues: [{ value: "7" }] }] },
    ] });
  };
  assert.deepEqual(await fetchWeeklyResults({
    ...source, kind: "website", hostname: "client.example.com", campaigns: [], event_name: "generate_lead",
  }, period, env, request), { traffic: 120, leads: 7, spend: null, currency: "CAD" });
});
