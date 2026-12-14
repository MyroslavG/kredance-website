import { fetchWeeklyResults, lastClosedWeek, ReportingError } from "./reporting";
import { portalRpc } from "./server";
import type { ProjectKind, ReportingSource } from "./shared";

export async function syncPortalReports(project?: string) {
  const sources = await portalRpc<(ReportingSource & { kind: ProjectKind })[]>("portal_enabled_reporting", {});
  const selected = project ? sources.filter((source) => source.project_id === project) : sources;
  const period = lastClosedWeek();
  const results = await Promise.all(selected.map(async (source) => {
    const key = { p_project_id: source.project_id, p_revision: source.revision, p_week_start: period.start };
    let metrics;
    try {
      metrics = await fetchWeeklyResults(source, period);
    } catch (error) {
      const message = error instanceof ReportingError ? error.message : "The provider did not return a usable report. Check its credentials and try again.";
      await portalRpc("portal_finish_reporting", {
        ...key, p_traffic: null, p_leads: null, p_spend_cents: null, p_currency: "CAD", p_error: message,
      });
      return { ok: false, message };
    }
    const ok = await portalRpc<boolean>("portal_finish_reporting", {
      ...key, p_traffic: metrics.traffic, p_leads: metrics.leads,
      p_spend_cents: metrics.spend, p_currency: metrics.currency, p_error: null,
    });
    return { ok, message: ok ? null : "The reporting settings changed. Run the sync again." };
  }));
  return results;
}
