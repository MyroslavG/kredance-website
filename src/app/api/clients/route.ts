import { InputError, requireSameOrigin } from "@/lib/leads/validation";
import { responses, type PortalSnapshot } from "@/lib/portal/shared";
import {
  dashboardPreviewIdentity, optionalUuid, portalBody, portalChoice, portalEmail, portalFailure, portalLink, portalPreviewEmails,
  portalResponse, portalRevision, portalRpc, portalSession, portalSessionCookie, portalText,
  portalUuid, requestPortalCode, startDashboardPreview, verifyPortalCode,
} from "@/lib/portal/server";

export const runtime = "nodejs";

export async function GET(request: Request) {
  try {
    const { hash, preview, dashboardPreview } = await portalSession(request);
    const query = new URL(request.url).searchParams;
    const project = optionalUuid(query.get("project"), "project");
    const client = optionalUuid(query.get("client"), "client");
    if (client && !preview) throw new InputError("Project not found.", 404);
    const data = preview
      ? await portalRpc<PortalSnapshot | null>("portal_preview_snapshot", {
        p_session_hash: hash, p_allowed_emails: dashboardPreview ? [dashboardPreviewIdentity] : portalPreviewEmails(),
        p_client_id: client, p_project_id: project,
      })
      : await portalRpc<PortalSnapshot | null>("portal_snapshot", { p_session_hash: hash, p_project_id: project });
    if (!data) throw new InputError("Please sign in.", 401);
    if (client && !data.preview?.clientId) throw new InputError("Client not found.", 404);
    if (project && !data.project) throw new InputError("Project not found.", 404);
    if (data.project?.ad_reports) {
      data.project.ad_reports = data.project.paused ? [] : data.project.ad_reports.filter((report) => report.ad_active);
    }
    return portalResponse(data);
  } catch (error) { return portalFailure(error); }
}

export async function POST(request: Request) {
  try {
    requireSameOrigin(request);
    const body = await portalBody(request);
    switch (body.action) {
      case "request_code":
        await requestPortalCode(portalEmail(body.email));
        return portalResponse({ ok: true });
      case "verify_code":
        return portalResponse({ ok: true }, 200, await verifyPortalCode(portalEmail(body.email), body.code));
      case "preview":
        return portalResponse({ ok: true }, 200, await startDashboardPreview(request));
      case "logout":
        try {
          const { hash, preview } = await portalSession(request);
          await portalRpc(preview ? "portal_preview_end_session" : "portal_end_session", { p_session_hash: hash });
        } catch (error) {
          if (!(error instanceof InputError && error.status === 401)) throw error;
        }
        return portalResponse({ ok: true }, 200, portalSessionCookie());
      case "respond": {
        const { hash, preview } = await portalSession(request);
        if (preview) throw new InputError("Owner preview is read-only.", 403);
        const response = portalChoice(body.response, responses, "response");
        const note = portalText(body.note ?? "", "note", 1600);
        const link = portalLink(body.link);
        if (response === "request_changes" && !note) throw new InputError("Describe what you’d like changed.");
        if (response === "submit" && !note && !link) throw new InputError("Add a note or share a link to your materials.");
        const saved = await portalRpc<boolean>("portal_respond", {
          p_session_hash: hash, p_item_id: portalUuid(body.item, "task"),
          p_revision: portalRevision(body.revision), p_action: response, p_note: note, p_link: link,
        });
        if (!saved) throw new InputError("This task is no longer available. Refresh the project and try again.", 409);
        return portalResponse({ ok: true });
      }
      default: throw new InputError("Invalid request.");
    }
  } catch (error) { return portalFailure(error); }
}
