import { strict as assert } from "node:assert";
import { randomUUID } from "node:crypto";
import { test } from "node:test";
import { createLeadDatabase, testConfig } from "./helpers/lead-database";
import { projectTemplates, type OwnerSnapshot, type PortalSnapshot } from "../src/lib/portal/shared";

test("portal projects isolate clients and record approvals, revisions, and access revocation", async () => {
  const { db, rpc } = await createLeadDatabase();
  try {
    const owner = "portal-test-owner";
    await db.query("insert into public.dashboard_sessions (token_hash) values ($1)", [owner]);
    await db.exec("set role service_role");
    const invoke = <T>(name: string, args: Record<string, unknown>) => rpc<T>(testConfig, name, args);
    const create = (email: string, name: string, id: string, ownerSession = owner) => invoke<string | null>("portal_owner_create", {
      p_session_hash: ownerSession, p_project_id: id, p_client_id: null, p_name: name, p_email: email,
      p_lead_id: null, p_title: name + " website", p_kind: "website", p_items: projectTemplates.website,
    });
    const alpha = randomUUID();
    const beta = randomUUID();
    assert.equal(await create("alpha@example.com", "Alpha", alpha, "invalid"), null);
    assert.equal(await create("alpha@example.com", "Alpha", alpha), alpha);
    assert.equal(await create("alpha@example.com", "Alpha", alpha), alpha);
    assert.equal(await create("beta@example.com", "Beta", beta), beta);
    assert.equal(await invoke("portal_start_session", { p_email: "outsider@example.com", p_session_hash: "outsider" }), false);
    assert.equal(await invoke("portal_start_session", { p_email: "alpha@example.com", p_session_hash: "alpha" }), true);

    const client = (project?: string) => invoke<PortalSnapshot | null>("portal_snapshot", {
      p_session_hash: "alpha", p_project_id: project ?? null,
    });
    const managed = (project: string) => invoke<OwnerSnapshot>("portal_owner_snapshot", {
      p_session_hash: owner, p_project_id: project, p_lead_id: null,
    });
    assert.deepEqual((await client())?.projects.map(({ id }) => id), [alpha]);
    assert.equal((await client(beta))?.project, null);
    assert.equal(await invoke("portal_owner_snapshot", { p_session_hash: "alpha", p_project_id: alpha, p_lead_id: null }), null);
    assert.deepEqual((await client())?.project?.reports, []);
    const report = {
      p_session_hash: owner, p_project_id: alpha, p_week_start: "2026-12-07",
      p_traffic: 250, p_leads: 0, p_spend_cents: null, p_source: "Website measurement",
    };
    assert.equal(await invoke("portal_owner_save_results", { ...report, p_session_hash: "alpha" }), false);
    assert.equal(await invoke("portal_owner_save_results", { ...report, p_spend_cents: 15000 }), false);
    assert.equal(await invoke("portal_owner_save_results", report), true);
    assert.equal(await invoke("portal_owner_save_results", { ...report, p_traffic: 275 }), true);
    assert.deepEqual((await client())?.project?.reports, [{
      week_start: "2026-12-07", traffic: 275, leads: 0, spend_cents: null, source: "Website measurement", currency: "CAD", origin: "manual", result_metric: "leads",
    }]);
    const source = {
      p_session_hash: owner, p_project_id: alpha, p_account_id: "342", p_hostname: "alpha.example.com",
      p_campaigns: [], p_event_name: "generate_lead", p_enabled: true,
    };
    assert.equal(await invoke("portal_owner_set_reporting", { ...source, p_session_hash: "alpha" }), false);
    assert.equal(await invoke("portal_owner_set_reporting", source), true);
    assert.equal((await managed(alpha)).reporting?.account_id, "342");
    assert.equal(Object.hasOwn((await client())!, "reporting"), false);
    const auto = {
      p_project_id: alpha, p_revision: 0, p_week_start: "2026-12-07",
      p_traffic: 400, p_leads: 12, p_spend_cents: null, p_currency: "CAD", p_error: null,
    };
    assert.equal(await invoke("portal_finish_reporting", auto), true);
    assert.equal((await client())?.project?.reports?.[0].traffic, 275);
    assert.equal(await invoke("portal_finish_reporting", { ...auto, p_week_start: "2026-12-14" }), true);
    assert.equal((await client())?.project?.reports?.[0].origin, "ga4");
    assert.equal(await invoke("portal_owner_pause_project", { p_session_hash: owner, p_project_id: alpha, p_paused: true }), true);
    assert.deepEqual(await invoke("portal_enabled_reporting", {}), []);
    assert.equal(await invoke("portal_finish_reporting", auto), false);
    assert.equal((await client())?.project?.paused, true);
    assert.equal(await invoke("portal_owner_pause_project", { p_session_hash: owner, p_project_id: alpha, p_paused: false }), true);
    assert.equal(await invoke("portal_owner_save_results", { ...report, p_project_id: beta, p_leads: 47 }), true);
    assert.equal((await client())?.project?.reports?.length, 2);
    assert.equal((await client(beta))?.project, null);
    const outsideItem = (await managed(beta)).project!.items.find((item) => item.kind === "materials")!;
    assert.equal(await invoke("portal_respond", {
      p_session_hash: "alpha", p_item_id: outsideItem.id, p_revision: 0, p_action: "submit", p_note: "Not my project", p_link: null,
    }), false);

    const project = (await managed(alpha)).project!;
    assert.equal(project.items.length, projectTemplates.website.length);
    const approval = project.items.find((item) => item.kind === "review")!;
    assert.equal(await invoke("portal_owner_save_item", {
      p_session_hash: owner, p_project_id: alpha, p_item_id: approval.id, p_revision: 0,
      p_title: approval.title, p_detail: "Ready to review", p_kind: "review", p_stage: "client",
      p_due_on: null, p_link_url: "https://example.com/preview",
    }), true);
    const approve = {
      p_session_hash: "alpha", p_item_id: approval.id, p_revision: 1, p_action: "approve", p_note: "Looks good", p_link: null,
    };
    assert.equal(await invoke("portal_respond", approve), true);
    assert.equal(await invoke("portal_respond", approve), false);
    const revised = (await managed(alpha)).project!;
    assert.equal(revised.items.find(({ id }) => id === approval.id)?.stage, "done");
    assert.ok(revised.updates.some(({ actor, message }) => actor === "client" && message.startsWith("Approved:")));
    assert.equal(await invoke("portal_owner_client_access", {
      p_session_hash: owner, p_client_id: project.client_id, p_enabled: false,
    }), true);
    assert.equal(await client(), null);
    await db.exec("set role authenticated");
    await assert.rejects(db.query("select * from public.portal_clients"), /permission denied/);
    await assert.rejects(db.query("select * from public.portal_weekly_results"), /permission denied/);
    await assert.rejects(db.query("select public.portal_enabled_reporting()"), /permission denied/);
    await assert.rejects(db.query("select public.portal_project_detail($1::uuid)", [alpha]), /permission denied/);
  } finally { await db.close(); }
});

test("a prepared client uses a single workspace and cannot sign in until email and access are set", async () => {
  const { db, rpc } = await createLeadDatabase();
  try {
    const owner = "draft-client-test";
    await db.query("insert into public.dashboard_sessions (token_hash) values ($1)", [owner]);
    await db.exec("set role service_role");
    const invoke = <T>(name: string, body: Record<string, unknown>) => rpc<T>(testConfig, name, body);
    const create = (kind: "website" | "ads") => invoke("portal_owner_create", {
      p_session_hash: owner, p_project_id: randomUUID(), p_client_id: null, p_name: "Draft client", p_email: null,
      p_lead_id: null, p_title: kind, p_kind: kind, p_items: [],
    });
    const ads = await create("ads");
    await create("website");
    const { clients, projects } = await invoke<OwnerSnapshot>("portal_owner_snapshot", {
      p_session_hash: owner, p_project_id: ads, p_lead_id: null,
    });
    assert.equal(clients.length, 1);
    assert.equal(projects.length, 2);
    assert.equal(clients[0].email, null);
    assert.equal(clients[0].enabled, false);
    const identity = { p_session_hash: owner, p_client_id: clients[0].id };
    assert.equal(await invoke("portal_owner_client_access", { ...identity, p_enabled: true }), false);
    const email = "pending@example.com";
    assert.equal(await invoke("portal_owner_set_email", { ...identity, p_email: email }), true);
    assert.equal(await invoke("portal_can_sign_in", { p_email: email }), false);
    assert.equal(await invoke("portal_owner_client_access", { ...identity, p_enabled: true }), true);
    assert.equal(await invoke("portal_can_sign_in", { p_email: email }), true);
    assert.equal(await invoke("portal_owner_set_reporting", {
      p_session_hash: owner, p_project_id: ads, p_account_id: "500",
      p_hostname: null, p_campaigns: ["123"], p_event_name: "onsite_conversion.messaging_conversation_started_7d", p_enabled: true,
    }), true);
    const week = { p_project_id: ads, p_week_start: "2026-12-07", p_traffic: 1200, p_leads: 6, p_spend_cents: 3060, p_currency: "CAD" };
    assert.equal(await invoke("portal_finish_reporting", { ...week, p_revision: 0, p_error: null }), true);
    const snapshot = () => invoke<OwnerSnapshot>("portal_owner_snapshot", {
      p_session_hash: owner, p_project_id: ads, p_lead_id: null,
    });
    assert.equal((await snapshot()).project?.reports?.[0].result_metric, "messaging_conversations");
    assert.equal(await invoke("portal_owner_save_results", {
      ...week, p_session_hash: owner, p_result_metric: "messaging_conversations", p_source: "Ads Manager",
    }), true);
    assert.equal((await snapshot()).project?.reports?.[0].origin, "manual");
    assert.equal((await snapshot()).project?.reports?.[0].result_metric, "messaging_conversations");
  } finally { await db.close(); }
});

test("owner previews can switch clients with separate read-only sessions", async () => {
  const { db, rpc } = await createLeadDatabase();
  try {
    const owner = "manage-clients";
    const viewer = "preview-clients";
    const ownerEmail = "viewer@example.com";
    const alpha = randomUUID();
    const beta = randomUUID();
    await db.query("insert into public.dashboard_sessions (token_hash) values ($1)", [owner]);
    await db.exec("set role service_role");
    const invoke = <T>(name: string, body: Record<string, unknown>) => rpc<T>(testConfig, name, body);
    for (const [name, id, email] of [["Alpha", alpha, "alpha@example.com"], ["Beta", beta, null]]) {
      assert.equal(await invoke("portal_owner_create", {
        p_session_hash: owner, p_project_id: id, p_client_id: null, p_name: name, p_email: email,
        p_lead_id: null, p_title: "Campaign", p_kind: "ads", p_items: projectTemplates.ads,
      }), id);
    }
    assert.equal(await invoke("portal_start_session", { p_email: "alpha@example.com", p_session_hash: "client" }), true);
    await invoke("portal_preview_start_session", { p_email: ownerEmail, p_session_hash: viewer });
    const preview = (parameters: Record<string, unknown> = {}) =>
      invoke<PortalSnapshot | null>("portal_preview_snapshot", {
        p_session_hash: viewer, p_allowed_emails: [ownerEmail], p_client_id: null, p_project_id: null, ...parameters,
      });
    const current = (await preview())!;
    const clients = current.preview!.clients;
    assert.deepEqual(clients.map(({ name }) => name), ["Alpha", "Beta"]);
    assert.equal(Object.hasOwn(clients[0], "email"), false);
    assert.deepEqual(current.projects.map(({ id }) => id), [alpha]);
    const clientSnapshot = await invoke<PortalSnapshot>("portal_snapshot", {
      p_session_hash: "client", p_project_id: null,
    });
    assert.deepEqual(current.project, clientSnapshot.project);
    assert.equal(Object.hasOwn(clientSnapshot, "preview"), false);
    const pending = await preview({ p_client_id: clients[1].id });
    assert.equal(pending?.project?.id, beta);
    assert.deepEqual(pending?.projects.map(({ id }) => id), [beta]);
    assert.equal((await preview({ p_client_id: clients[1].id, p_project_id: alpha }))?.project, null);
    const archived = randomUUID();
    assert.equal(await invoke("portal_owner_create", {
      p_session_hash: owner, p_project_id: archived, p_client_id: clients[0].id,
      p_name: null, p_email: null, p_lead_id: null, p_title: "Paused campaign", p_kind: "ads", p_items: [],
    }), archived);
    assert.equal(await invoke("portal_owner_pause_project", { p_session_hash: owner, p_project_id: archived, p_paused: true }), true);
    const withPaused = (await preview())!;
    assert.equal(withPaused.project?.id, alpha);
    assert.deepEqual(withPaused.projects.map(({ id, paused }) => [id, paused]), [[alpha, false], [archived, true]]);
    assert.equal((await invoke<PortalSnapshot>("portal_snapshot", {
      p_session_hash: "client", p_project_id: null,
    })).project?.id, alpha);
    assert.equal((await preview({ p_project_id: archived }))?.project?.id, archived);
    const ad = {
      p_session_hash: owner, p_project_id: alpha, p_ad_id: "100200300",
      p_ad_name: "Video ad", p_campaign_name: "Campaign", p_week_start: "2026-12-07",
      p_traffic: 200, p_leads: 4, p_spend_cents: 3500, p_source: "Sample ad export",
      p_currency: "CAD", p_result_metric: "leads", p_ad_active: true,
    };
    assert.equal(await invoke("portal_owner_save_ad_results", { ...ad, p_session_hash: viewer }), false);
    assert.equal(await invoke("portal_owner_save_ad_results", ad), true);
    assert.equal(await invoke("portal_owner_save_ad_results", { ...ad, p_leads: 5 }), true);
    assert.equal((await preview())?.project?.ad_reports?.[0].leads, 5);
    assert.equal((await preview())?.project?.ad_reports?.[0].ad_active, true);
    assert.equal(await invoke("portal_owner_save_ad_results", { ...ad, p_week_start: "2026-12-14", p_ad_active: false }), true);
    assert.deepEqual((await preview())?.project?.ad_reports?.map(({ ad_active }) => ad_active), [false, false]);
    assert.deepEqual((await preview({ p_client_id: clients[1].id }))?.project?.ad_reports, []);
    assert.equal(await preview({ p_session_hash: "client" }), null);
    assert.equal(await preview({ p_allowed_emails: [] }), null);
    assert.equal(await invoke("dashboard_session_valid", { p_session_hash: viewer }), false);
    assert.equal(await invoke("portal_snapshot", { p_session_hash: viewer, p_project_id: null }), null);
    const task = current.project!.items.find(({ stage }) => stage === "client")!;
    assert.equal(await invoke("portal_respond", {
      p_session_hash: viewer, p_item_id: task.id, p_revision: task.revision, p_action: "submit",
      p_note: "Read-only preview", p_link: null,
    }), false);
    await invoke("portal_preview_end_session", { p_session_hash: viewer });
    assert.equal(await preview(), null);
    await db.exec("set role authenticated");
    await assert.rejects(db.query("select * from public.portal_preview_sessions"), /permission denied/);
    await assert.rejects(db.query("select * from public.portal_ad_weekly_results"), /permission denied/);
    await assert.rejects(preview(), /permission denied/);
  } finally { await db.close(); }
});
