import { requireOwner } from "@/lib/engagement/dashboard";
import { InputError, requireSameOrigin } from "@/lib/leads/validation";
import { itemKinds, projectKinds, projectTemplates, reportingCurrencies, resultMetrics, stages, type OwnerSnapshot } from "@/lib/portal/shared";
import { syncPortalReports } from "@/lib/portal/reporting-sync";
import {
  optionalUuid, portalBody, portalChoice, portalDate, portalEmail, portalFailure, portalLink,
  portalResponse, portalRevision, portalRpc, portalText, portalUuid, requestPortalCode,
} from "@/lib/portal/server";

export const runtime = "nodejs";

function reportNumber(value: unknown, field: string, dollars = false) {
  if (value == null || value === "") return null;
  const pattern = dollars ? /^\d+(?:\.\d{1,2})?$/ : /^\d+$/;
  if (typeof value !== "string" || !pattern.test(value)) {
    throw new InputError(dollars ? "Enter ad spend as dollars and cents." : `Enter a whole number for ${field}.`);
  }
  const amount = Math.round(Number(value) * (dollars ? 100 : 1));
  if (!Number.isSafeInteger(amount) || amount > 2_147_483_647) throw new InputError(`The value for ${field} is too large.`);
  return amount;
}

export async function GET(request: Request) {
  try {
    const session = await requireOwner(request);
    const query = new URL(request.url).searchParams;
    const data = await portalRpc<OwnerSnapshot | null>("portal_owner_snapshot", {
      p_session_hash: session, p_project_id: optionalUuid(query.get("project"), "project"),
      p_lead_id: optionalUuid(query.get("lead"), "enquiry"),
    });
    if (!data) throw new InputError("Please sign in.", 401);
    if (query.has("lead") && !data.lead) throw new InputError("Enquiry not found.", 404);
    return portalResponse(data);
  } catch (error) { return portalFailure(error); }
}

export async function POST(request: Request) {
  try {
    requireSameOrigin(request);
    const session = await requireOwner(request);
    const body = await portalBody(request);
    switch (body.action) {
      case "create_project": {
        const client = optionalUuid(body.client, "client");
        const kind = portalChoice(body.kind, projectKinds, "service");
        const id = await portalRpc<string | null>("portal_owner_create", {
          p_session_hash: session, p_project_id: portalUuid(body.project, "project"),
          p_client_id: client, p_name: client ? null : portalText(body.name, "business name", 150, true),
          p_email: client || body.email == null || body.email === "" ? null : portalEmail(body.email),
          p_lead_id: optionalUuid(body.lead, "enquiry"),
          p_title: portalText(body.title, "project name", 150, true), p_kind: kind, p_items: projectTemplates[kind],
        });
        if (!id) throw new InputError("The project could not be created. Refresh and try again.", 409);
        return portalResponse({ id }, 201);
      }
      case "save_item": {
        const item = optionalUuid(body.item, "task");
        const kind = portalChoice(body.kind, itemKinds, "task type");
        const stage = portalChoice(body.stage, stages, "status");
        const link = portalLink(body.link);
        if (stage === "client" && kind === "milestone") throw new InputError("Choose materials request or approval for a client task.");
        if (stage === "client" && kind === "review" && !link) throw new InputError("Add a preview link before asking for approval.");
        const saved = await portalRpc<boolean>("portal_owner_save_item", {
          p_session_hash: session, p_project_id: portalUuid(body.project, "project"),
          p_item_id: item, p_revision: item ? portalRevision(body.revision) : null,
          p_title: portalText(body.title, "task name", 150, true),
          p_detail: portalText(body.detail ?? "", "task details", 1600),
          p_kind: kind, p_stage: stage, p_due_on: portalDate(body.due), p_link_url: link,
        });
        if (!saved) throw new InputError("This task changed. Refresh the project before editing it.", 409);
        return portalResponse({ ok: true });
      }
      case "post_update":
        if (!(await portalRpc<boolean>("portal_owner_add_update", {
          p_session_hash: session, p_project_id: portalUuid(body.project, "project"),
          p_message: portalText(body.message, "update", 1600, true),
        }))) throw new InputError("The update could not be saved. Sign in and try again.", 409);
        return portalResponse({ ok: true });
      case "save_results": {
        const weekStart = portalDate(body.week_start);
        if (!weekStart || new Date(weekStart + "T00:00:00Z").getUTCDay() !== 1) {
          throw new InputError("Choose the Monday that begins the reporting week.");
        }
        const traffic = reportNumber(body.traffic, "traffic");
        const leads = reportNumber(body.leads, "result count");
        const spend = reportNumber(body.spend, "ad spend", true);
        if (traffic === null && leads === null && spend === null) throw new InputError("Enter at least one result for this week.");
        const values = {
          p_session_hash: session, p_project_id: portalUuid(body.project, "project"), p_week_start: weekStart,
          p_traffic: traffic, p_leads: leads, p_spend_cents: spend,
          p_source: portalText(body.source ?? "", "source", 200),
          p_currency: portalChoice(body.currency ?? "CAD", reportingCurrencies, "currency"),
          p_result_metric: portalChoice(body.result_metric ?? "leads", resultMetrics, "result metric"),
        };
        const adId = portalText(body.ad_id ?? "", "ad ID", 30);
        if (adId && !/^\d{1,30}$/.test(adId)) throw new InputError("Enter the numeric ad ID from Ads Manager.");
        if (adId && body.ad_active != null && typeof body.ad_active !== "boolean") throw new InputError("Choose whether the ad is active.");
        const saved = adId
          ? await portalRpc<boolean>("portal_owner_save_ad_results", {
            ...values, p_ad_id: adId, p_ad_name: portalText(body.ad_name, "ad name", 200, true),
            p_campaign_name: portalText(body.campaign_name ?? "", "campaign name", 200),
            p_ad_active: body.ad_active ?? null,
          })
          : await portalRpc<boolean>("portal_owner_save_results", values);
        if (!saved) throw new InputError("Results could not be saved for this project.", 409);
        return portalResponse({ ok: true });
      }
      case "set_email": {
        if (!(await portalRpc<boolean>("portal_owner_set_email", {
          p_session_hash: session, p_client_id: portalUuid(body.client, "client"), p_email: portalEmail(body.email),
        }))) throw new InputError("This client already has an address or that email is assigned elsewhere.", 409);
        return portalResponse({ ok: true });
      }
      case "pause_project": {
        if (typeof body.paused !== "boolean") throw new InputError("Invalid project status.");
        if (!(await portalRpc<boolean>("portal_owner_pause_project", {
          p_session_hash: session, p_project_id: portalUuid(body.project, "project"), p_paused: body.paused,
        }))) throw new InputError("The project status could not be saved.", 409);
        return portalResponse({ ok: true });
      }
      case "set_reporting": {
        const kind = portalChoice(body.kind, projectKinds, "project type");
        const account = portalText(body.account, "reporting account ID", 28, true).replace(/^act_/, "");
        const event = portalText(body.event, "result event", 100, true);
        const hostname = kind === "website" ? portalText(body.hostname, "website hostname", 253, true).toLowerCase() : null;
        const campaigns = kind === "ads"
          ? [...new Set(portalText(body.campaigns, "campaign IDs", 600, true).split(/[\s,]+/).filter(Boolean))]
          : [];
        if (!/^\d{1,24}$/.test(account)) throw new InputError("Enter the numeric ad account or GA4 property ID.");
        if (hostname && (!hostname.includes(".") || !/^[a-z0-9][a-z0-9.-]*[a-z0-9]$/.test(hostname) || hostname.includes(".."))) {
          throw new InputError("Enter a website hostname without a protocol or path.");
        }
        if (campaigns.length > 20 || campaigns.some((id) => !/^\d{1,24}$/.test(id))) throw new InputError("Enter up to 20 numeric campaign IDs.");
        if (!(kind === "website" ? /^[a-zA-Z][a-zA-Z0-9_]{0,39}$/ : /^[a-zA-Z0-9_.-]+$/).test(event)) throw new InputError("Enter the exact reporting event name.");
        if (!(await portalRpc<boolean>("portal_owner_set_reporting", {
          p_session_hash: session, p_project_id: portalUuid(body.project, "project"),
          p_account_id: account, p_hostname: hostname, p_campaigns: campaigns,
          p_event_name: event, p_enabled: body.enabled === true,
        }))) throw new InputError("Reporting settings could not be saved for this project.", 409);
        return portalResponse({ ok: true });
      }
      case "sync_results": {
        const [result] = await syncPortalReports(portalUuid(body.project, "project"));
        if (!result) throw new InputError("Enable reporting for an active project before syncing.", 409);
        if (!result.ok) throw new InputError(result.message ?? "The report could not be synced.", 502);
        return portalResponse({ ok: true });
      }
      case "client_access":
        if (typeof body.enabled !== "boolean") throw new InputError("Invalid access setting.");
        if (!(await portalRpc<boolean>("portal_owner_client_access", {
          p_session_hash: session, p_client_id: portalUuid(body.client, "client"), p_enabled: body.enabled,
        }))) throw new InputError("The client’s access could not be updated.", 409);
        return portalResponse({ ok: true });
      case "send_invite": {
        const email = await portalRpc<string | null>("portal_owner_invite_email", {
          p_session_hash: session, p_client_id: portalUuid(body.client, "client"),
        });
        if (!email) throw new InputError("Enable the client’s access before sending an invitation.", 409);
        await requestPortalCode(email, true);
        return portalResponse({ ok: true });
      }
      default: throw new InputError("Invalid request.");
    }
  } catch (error) { return portalFailure(error); }
}
