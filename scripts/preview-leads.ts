// Local-only preview: real PostgreSQL migration, synthetic lead data, captured emails.
// No production services, credentials, or customer mailboxes are used.
import { createServer } from "node:http";
import { spawn } from "node:child_process";
import { randomUUID } from "node:crypto";
import { readFile } from "node:fs/promises";
import { createLeadDatabase, testConfig } from "../tests/helpers/lead-database";
import { projectTemplates, type AdWeeklyResult, type ProjectKind, type ReportingSource, type WeeklyResult } from "../src/lib/portal/shared";

const fixturePort = Number(process.env.TEST_FIXTURE_PORT ?? "4317");
const previewPort = Number(process.env.TEST_PREVIEW_PORT ?? "3000");
const voidRpcs = new Set([
  "dashboard_logout",
  "portal_end_session",
  "portal_preview_start_session",
  "portal_preview_end_session",
]);

async function main() {
  const fixture = await createLeadDatabase();
  const emails = new Map<string, { id: string; payload: unknown }>();
  const portalCodes = new Set<string>();
  const demo = process.env.PORTAL_PREVIEW_DEMO === "1";
  if (demo) {
    const session = "portal-preview-setup";
    await fixture.db.query("insert into public.dashboard_sessions (token_hash) values ($1)", [session]);
    const setupFile = process.env.PORTAL_PREVIEW_CLIENTS_FILE;
    if (setupFile) {
      const clients = JSON.parse(await readFile(setupFile, "utf8")) as {
        name: string; projects: {
          title: string; kind: ProjectKind; paused?: boolean;
          reporting?: Pick<ReportingSource, "account_id" | "campaigns" | "event_name" | "hostname">;
          reports?: WeeklyResult[];
          ad_reports?: AdWeeklyResult[];
        }[];
      }[];
      for (const { name, projects: planned } of clients) {
        for (const { title, kind, paused, reporting, reports, ad_reports } of planned) {
          const id = randomUUID();
          const hasAdReports = kind === "ads" && Boolean(reports?.length);
          await fixture.rpc(testConfig, "portal_owner_create", {
            p_session_hash: session, p_project_id: id, p_client_id: null, p_name: name, p_email: null,
            p_lead_id: null, p_title: title, p_kind: kind, p_items: [{
              title: kind === "ads" ? "Confirm campaign reporting" : "Review website and SEO scope",
              detail: kind === "website" ? "Website, SEO and maintenance are on hold."
                : reporting ? "Campaign IDs and the result metric have been verified in Ads Manager."
                  : hasAdReports ? "Historical weekly results have been verified in Ads Manager."
                    : "Waiting for the campaign and lead event details.",
              kind: "milestone", stage: reporting || hasAdReports ? "done" : "kredance",
            }],
          });
          if (paused) await fixture.rpc(testConfig, "portal_owner_pause_project", {
            p_session_hash: session, p_project_id: id, p_paused: true,
          });
          if (reporting) await fixture.rpc(testConfig, "portal_owner_set_reporting", {
            p_session_hash: session, p_project_id: id, p_account_id: reporting.account_id,
            p_hostname: reporting.hostname, p_campaigns: reporting.campaigns,
            p_event_name: reporting.event_name, p_enabled: false,
          });
          for (const report of reports ?? []) {
            await fixture.rpc(testConfig, "portal_owner_save_results", {
              p_session_hash: session, p_project_id: id, p_week_start: report.week_start,
              p_traffic: report.traffic, p_leads: report.leads, p_spend_cents: report.spend_cents,
              p_source: report.source, p_currency: report.currency ?? "CAD", p_result_metric: report.result_metric ?? "leads",
            });
          }
          for (const report of ad_reports ?? []) {
            await fixture.rpc(testConfig, "portal_owner_save_ad_results", {
              p_session_hash: session, p_project_id: id, p_week_start: report.week_start,
              p_ad_id: report.ad_id, p_ad_name: report.ad_name, p_campaign_name: report.campaign_name,
              p_ad_active: report.ad_active,
              p_traffic: report.traffic, p_leads: report.leads, p_spend_cents: report.spend_cents,
              p_source: report.source, p_currency: report.currency ?? "CAD", p_result_metric: report.result_metric ?? "leads",
            });
          }
        }
      }
    }
    const projects = [
      { kind: "ads", title: "Lead generation campaign", id: randomUUID(), weeks: [[2540, 9, 14200], [2980, 12, 16700], [2780, 10, 15800], [3350, 15, 18100], [3970, 18, 21200], [4420, 22, 23800]] },
      { kind: "website", title: "Studio website", id: randomUUID(), weeks: [[201, 4, null], [272, 6, null], [248, 5, null], [327, 7, null], [362, 9, null], [415, 12, null]] },
    ] as const;
    const lastMonday = new Date();
    lastMonday.setUTCDate(lastMonday.getUTCDate() - (lastMonday.getUTCDay() + 6) % 7 - 7);
    for (const { kind, title, id, weeks } of projects) {
      await fixture.rpc(testConfig, "portal_owner_create", {
        p_session_hash: session, p_project_id: id, p_client_id: null,
        p_name: "Juniper Studio", p_email: "client@example.com", p_lead_id: null,
        p_title: title, p_kind: kind, p_items: projectTemplates[kind],
      });
      for (const [index, [traffic, leads, spend]] of weeks.entries()) {
        const monday = new Date(lastMonday);
        monday.setUTCDate(monday.getUTCDate() - (weeks.length - index - 1) * 7);
        await fixture.rpc(testConfig, "portal_owner_save_results", {
          p_session_hash: session, p_project_id: id, p_week_start: monday.toISOString().slice(0, 10),
          p_traffic: traffic, p_leads: leads, p_spend_cents: spend, p_source: "Sample data for the local demo",
        });
      }
    }
    await fixture.rpc(testConfig, "portal_owner_save_item", {
      p_session_hash: session, p_project_id: projects[1].id, p_item_id: null, p_revision: null,
      p_title: "Website brief approved", p_detail: "The services, audience, and site structure are agreed.",
      p_kind: "milestone", p_stage: "done", p_due_on: null, p_link_url: null,
    });
    await fixture.db.query("delete from public.dashboard_sessions where token_hash = $1", [session]);
  }
  const server = createServer(async (request, response) => {
    response.setHeader("Content-Type", "application/json");
    try {
      if (request.url === "/__test/reset" && request.method === "POST") {
        // Fixed cleanup in this local ephemeral fixture only; never mounted in Next.js.
        await fixture.db.exec("truncate public.lead_email_jobs,public.lead_funnel_events,public.site_events,public.website_leads,public.dashboard_challenges,public.dashboard_sessions,public.portal_clients,public.portal_sessions,public.portal_preview_sessions cascade");
        emails.clear();
        portalCodes.clear();
        response.end(JSON.stringify({ ok: true }));
        return;
      }
      if (request.url === "/__test/state" && request.method === "GET") {
        response.end(
          JSON.stringify({
            leads: (
              await fixture.db.query("select * from public.website_leads")
            ).rows,
            jobs: (
              await fixture.db.query(
                "select id, kind, status, attempts from public.lead_email_jobs",
              )
            ).rows,
            emails: [...emails.values()],
            events: (
              await fixture.db.query(
                "select event_name, location from public.lead_funnel_events order by created_at",
              )
            ).rows,
            siteEvents: (await fixture.db.query("select event_name,error_code,error_field,http_status from public.site_events order by created_at")).rows,
          }),
        );
        return;
      }
      let body = "";
      for await (const chunk of request) {
        body += chunk;
        if (body.length > 32_768) throw new Error("Too large");
      }
      const parsed = JSON.parse(body);
      if (request.url === "/auth/v1/otp" && request.headers.apikey === "portal-preview-key") {
        portalCodes.add(parsed.email);
        response.end("{}");
        return;
      }
      if (request.url === "/auth/v1/verify" && request.headers.apikey === "portal-preview-key") {
        if (parsed.token !== "123456" || !portalCodes.delete(parsed.email)) {
          response.statusCode = 401;
          response.end("{}");
        } else {
          response.end(JSON.stringify({ access_token: "local-fixture-token", user: { email: parsed.email } }));
        }
        return;
      }
      if (request.url === "/emails" && request.method === "POST") {
        const key = randomUUID();
        const safePayload = {
          service_id: parsed.service_id,
          template_id: parsed.template_id,
          template_params: parsed.template_params,
        };
        const email = { id: key, payload: safePayload };
        emails.set(key, email);
        response.setHeader("Content-Type", "text/plain");
        response.end("OK");
        return;
      }
      if (
        !request.url?.startsWith("/rest/v1/rpc/") ||
        request.headers.apikey !== "local-test-key"
      ) {
        response.statusCode = 403;
        response.end("{}");
        return;
      }
      const name = request.url.slice("/rest/v1/rpc/".length);
      const result = await fixture.rpc(testConfig, name, parsed);
      if (voidRpcs.has(name)) {
        response.removeHeader("Content-Type");
        response.writeHead(204).end();
        return;
      }
      response.end(JSON.stringify(result));
    } catch (error) {
      response.statusCode = 400;
      response.end(
        JSON.stringify({
          message: error instanceof Error ? error.message : "fixture_error",
        }),
      );
    }
  });
  server.listen(fixturePort, "127.0.0.1", () => {
    console.log(
      "LOCAL TEST MODE: inquiries use an ephemeral database; emails are captured, never sent.",
    );
    console.log(
      `Preview: http://127.0.0.1:${previewPort}/websites-for-contractors?utm_source=preview&utm_campaign=contractor-test`,
    );
    if (demo) console.log(`Client preview: http://127.0.0.1:${previewPort}/dashboard · client@example.com · local code 123456`);
  });
  const child = spawn(
    process.execPath,
    [
      "node_modules/next/dist/bin/next",
      "dev",
      "--port",
      String(previewPort),
      "--hostname",
      "127.0.0.1",
    ],
    {
      stdio: "inherit",
      env: {
        ...process.env,
        SUPABASE_URL: `http://127.0.0.1:${fixturePort}`,
        SUPABASE_SECRET_KEY: testConfig.supabaseKey,
        SUPABASE_PUBLISHABLE_KEY: "portal-preview-key",
        NEXT_PUBLIC_EMAILJS_SERVICE_ID: testConfig.emailjsServiceId,
        NEXT_PUBLIC_EMAILJS_PUBLIC_KEY: testConfig.emailjsPublicKey,
        NEXT_PUBLIC_EMAILJS_TEMPLATE_ID: testConfig.emailjsOwnerTemplateId,
        EMAILJS_PRIVATE_KEY: testConfig.emailjsPrivateKey,
        EMAILJS_LEAD_OWNER_TEMPLATE_ID: testConfig.emailjsOwnerTemplateId,
        LEAD_HASH_SECRET: testConfig.hashSecret,
        LEAD_DEV_MAIL_URL: `http://127.0.0.1:${fixturePort}/emails`,
        CRON_SECRET: "local-preview-only-cron-secret-32-chars",
        PORTAL_META_ACCESS_TOKEN: "",
        PORTAL_GOOGLE_CLIENT_EMAIL: "",
        PORTAL_GOOGLE_PRIVATE_KEY: "",
      },
    },
  );
  child.on("exit", async (code) => {
    server.close();
    await fixture.db.close();
    process.exit(code ?? 0);
  });
  process.on("SIGINT", () => child.kill("SIGINT"));
  process.on("SIGTERM", () => child.kill("SIGTERM"));
}

void main();
