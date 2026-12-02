import { PGlite } from "@electric-sql/pglite";
import { readFile, readdir } from "node:fs/promises";
import { StorageError, type LeadConfig } from "../../src/lib/leads/server";

export async function createLeadDatabase() {
  const db = await PGlite.create();
  await db.exec(
    "create role anon; create role authenticated; create role service_role bypassrls; grant usage on schema public to service_role, anon, authenticated;",
  );
  const migrations = new URL("../../supabase/migrations/", import.meta.url);
  const files = (await readdir(migrations))
    .filter((name) => name.endsWith(".sql"))
    .sort();
  for (const file of files) {
    await db.exec(await readFile(new URL(file, migrations), "utf8"));
  }
  async function rpc<T>(
    _config: LeadConfig,
    name: string,
    raw: unknown,
  ): Promise<T> {
    const body = raw as Record<string, unknown>;
    try {
      // Fixed SQL only: this helper never interpolates incoming RPC names/arguments.
      const statements: Record<string, [string, unknown[]]> = {
        record_site_event: [
          "select public.record_site_event($1::jsonb,$2) as result",
          [JSON.stringify(body.p_event), body.p_ip_hash],
        ],
        dashboard_issue_code: [
          "select public.dashboard_issue_code($1::uuid,$2,$3) as result",
          [body.p_id, body.p_code_hash, body.p_ip_hash],
        ],
        dashboard_verify_code: [
          "select public.dashboard_verify_code($1::uuid,$2,$3) as result",
          [body.p_id, body.p_code_hash, body.p_session_hash],
        ],
        dashboard_session_valid: [
          "select public.dashboard_session_valid($1) as result",
          [body.p_session_hash],
        ],
        dashboard_logout: [
          "select public.dashboard_logout($1) as result",
          [body.p_session_hash],
        ],
        dashboard_report: [
          "select public.dashboard_report($1,$2::integer) as result",
          [body.p_session_hash, body.p_days],
        ],
        dashboard_form_error_summary: [
          "select public.dashboard_form_error_summary($1,$2::integer) as result",
          [body.p_session_hash, body.p_days],
        ],
        dashboard_update_lead: [
          "select public.dashboard_update_lead($1,$2::uuid,$3::jsonb) as result",
          [body.p_session_hash, body.p_id, JSON.stringify(body.p_changes)],
        ],
        dashboard_create_lead: [
          "select public.dashboard_create_lead($1,$2::uuid,$3,$4::jsonb) as result",
          [body.p_session_hash, body.p_submission_id, body.p_payload_hash, JSON.stringify(body.p_lead)],
        ],
        dashboard_export_leads: [
          "select public.dashboard_export_leads($1,$2::integer,$3,$4) as result",
          [body.p_session_hash, body.p_days, body.p_view, body.p_query],
        ],
      };
      if (Object.hasOwn(statements, name)) {
        const [sql, values] = statements[name];
        return (await db.query<{ result: T }>(sql, values)).rows[0].result;
      }
      if (name === "accept_website_lead") {
        const result = await db.query<{ result: T }>(
          "select public.accept_website_lead($1::uuid, $2, $3, $4::jsonb, $5::jsonb) as result",
          [
            body.p_submission_id,
            body.p_payload_hash,
            body.p_ip_hash,
            JSON.stringify(body.p_lead),
            JSON.stringify(body.p_emails),
          ],
        );
        return result.rows[0].result;
      }
      if (name === "claim_lead_emails") {
        const result = await db.query(
          "select * from public.claim_lead_emails($1::uuid, $2::integer)",
          [body.p_lead_id, body.p_limit],
        );
        return result.rows as T;
      }
      if (name === "finish_lead_email") {
        const result = await db.query<{ result: T }>(
          "select public.finish_lead_email($1::uuid, $2::uuid, $3, $4) as result",
          [body.p_id, body.p_lease_token, body.p_provider_id, body.p_error],
        );
        return result.rows[0].result;
      }
      if (name === "record_funnel_event") {
        const result = await db.query<{ result: T }>(
          "select public.record_funnel_event($1::uuid, $2, $3, $4) as result",
          [body.p_id, body.p_event_name, body.p_location, body.p_ip_hash],
        );
        return result.rows[0].result;
      }
      throw new Error("Unknown test RPC");
    } catch (error) {
      if (
        error instanceof Error &&
        ["request_blocked", "rate_limited", "submission_conflict"].includes(error.message)
      )
        throw new StorageError(error.message, 400);
      throw error;
    }
  }
  return { db, rpc };
}

export const testConfig: LeadConfig = {
  supabaseUrl: "http://127.0.0.1:4317",
  supabaseKey: "local-test-key",
  emailjsServiceId: "service_local_test",
  emailjsPublicKey: "public-local-test-key",
  emailjsPrivateKey: "private-local-test-key",
  emailjsOwnerTemplateId: "template_owner_test",
  hashSecret: "test-only-secret-32-characters-minimum",
};
