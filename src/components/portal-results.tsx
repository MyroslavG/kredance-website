"use client";

import { useSelectionTrack } from "./use-selection-track";
import { useState } from "react";
import { ArrowUpRight, CalendarDays, ChartNoAxesColumn, MessagesSquare, MousePointer2, Percent, Target, Wallet } from "lucide-react";
import { resultLabels, type Project, type ReportingCurrency, type WeeklyResult } from "@/lib/portal/shared";
import formStyles from "./client-portal.module.css";
import styles from "./portal-workspace.module.css";

const wholeNumber = new Intl.NumberFormat("en-CA");
const percent = new Intl.NumberFormat("en-CA", { style: "percent", maximumFractionDigits: 1 });
function currencyLabel(value: number | null, currency: ReportingCurrency = "CAD") {
  return valueLabel(value, new Intl.NumberFormat("en-CA", { style: "currency", currency, currencyDisplay: "code" }));
}
const compactDate = new Intl.DateTimeFormat("en-CA", { month: "short", day: "numeric", timeZone: "UTC" });
const reportDate = new Intl.DateTimeFormat("en-CA", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });

function weekDate(value: string) {
  return new Date(value + "T00:00:00Z");
}

function periodLabel(weekStart: string, throughWeek = weekStart) {
  const start = weekDate(weekStart);
  const end = weekDate(throughWeek);
  end.setUTCDate(end.getUTCDate() + 6);
  return reportDate.formatRange(start, end);
}

function valueLabel(value: number | null, formatter = wholeNumber) {
  return value === null ? "—" : formatter.format(value);
}

function sumReported(reports: WeeklyResult[], key: "traffic" | "leads" | "spend_cents") {
  return reports.every((report) => report[key] !== null)
    ? reports.reduce((total, report) => total + (report[key] ?? 0), 0)
    : null;
}

export function ResultsSnapshot({ project, onAnalytics, periodReports }: {
  project: Project; onAnalytics?: () => void; periodReports?: WeeklyResult[];
}) {
  const reports = periodReports ?? project.reports?.slice(0, 1) ?? [];
  const report = reports[0];
  const isAds = project.kind === "ads";
  const labels = resultLabels(project.kind, report?.result_metric);
  const sameMetric = !isAds || reports.every((row) => (row.result_metric ?? "leads") === (report?.result_metric ?? "leads"));
  const sameCurrency = reports.every((row) => (row.currency ?? "CAD") === (report?.currency ?? "CAD"));
  const traffic = sumReported(reports, "traffic");
  const leads = sameMetric ? sumReported(reports, "leads") : null;
  const spend = sameCurrency ? sumReported(reports, "spend_cents") : null;
  const rate = traffic && leads !== null ? leads / traffic : null;
  const cost = leads && spend !== null ? spend / 100 / leads : null;
  const metrics = report ? [
    { label: labels.traffic, value: valueLabel(traffic), icon: MousePointer2 },
    { label: sameMetric ? labels.leads : "Ad results", value: valueLabel(leads), icon: MessagesSquare },
    ...(isAds ? [
      { label: "Ad spend", value: currencyLabel(spend === null ? null : spend / 100, report.currency), icon: Wallet },
      { label: sameMetric ? labels.cost : "Cost per result", value: currencyLabel(cost, report.currency), icon: Target },
    ] : [
      { label: "Enquiry rate", value: valueLabel(rate, percent), icon: Percent },
    ]),
  ] : [];
  return (
    <section aria-labelledby="results-snapshot">
      <div className={styles.sectionHead}>
        <div>
          <h2 id="results-snapshot">{onAnalytics ? "Results snapshot" : "Results for selected period"}</h2>
          {report && <p className={styles.dateLine}><CalendarDays size={14} aria-hidden="true" />{periodLabel(reports.at(-1)?.week_start ?? report.week_start, report.week_start)}</p>}
        </div>
        {onAnalytics && <button type="button" className={styles.textButton} onClick={onAnalytics}>View analytics <ArrowUpRight size={15} aria-hidden="true" /></button>}
      </div>
      {report ? (
        <>
          <dl className={styles.metrics} data-count={metrics.length}>
            {metrics.map(({ label, value, icon: Icon }) => (
              <div key={label} className={styles.metric}>
                <Icon size={18} aria-hidden="true" />
                <dt>{label}</dt>
                <dd aria-label={value === "—" ? "Not reported" : undefined}>{value}</dd>
              </div>
            ))}
          </dl>
          {reports.length === 1 && report.source && <p className={styles.source}>{report.source}</p>}
          {(!sameMetric || !sameCurrency) && <p className={styles.source}>Weeks with different result types or currencies are shown separately in the table.</p>}
        </>
      ) : (
        <div className={styles.emptyResults}>
          <ChartNoAxesColumn size={23} aria-hidden="true" />
          <p>{periodReports && (project.reports?.length || project.ad_reports?.length)
            ? "No weekly results for this selection."
            : "Weekly results will appear here once Kredance reports them."}</p>
        </div>
      )}
    </section>
  );
}

export function ProjectAnalytics({ project }: { project: Project }) {
  const [adId, setAdId] = useState("");
  const [period, setPeriod] = useState("all");
  const [from, setFrom] = useState("");
  const [through, setThrough] = useState("");
  const projectReports = project.reports ?? [];
  const adReports = (project.ad_reports ?? []).filter((report) => report.ad_active);
  const ads = new Map<string, typeof adReports[number]>();
  for (const row of adReports) {
    if (!ads.has(row.ad_id)) ads.set(row.ad_id, row);
  }
  const weeks = [...new Set([...projectReports, ...adReports].map(({ week_start }) => week_start))].sort();
  const latest = weeks.at(-1) ?? "";
  const fromWeek = from || weeks[0] || "";
  const throughWeek = through || latest;
  const start = weekDate(latest);
  if (period !== "all" && period !== "custom") start.setUTCDate(start.getUTCDate() - (Number(period) - 1) * 7);
  const selected = adId ? adReports.filter((row) => row.ad_id === adId) : projectReports;
  const reports = selected.filter(({ week_start }) => {
    if (period === "all") return true;
    if (period === "custom") return week_start >= fromWeek && week_start <= throughWeek;
    return weekDate(week_start) >= start;
  });
  const currentMetric = reports[0]?.result_metric ?? "leads";
  const labels = resultLabels(project.kind, currentMetric);
  const mixedMetrics = project.kind === "ads" && reports.some((report) => (report.result_metric ?? "leads") !== currentMetric);
  return (
    <>
      {weeks.length > 0 && (
        <div className={styles.analyticsFilters} aria-label="Reporting filters" role="group">
          <label className={formStyles.label}>Date range
            <select className={formStyles.field} value={period} onChange={(event) => setPeriod(event.target.value)}>
              <option value="all">All reported weeks</option>
              <option value="1">Latest reported week</option>
              <option value="4">Last 4 weeks</option>
              <option value="12">Last 12 weeks</option>
              <option value="custom">Choose weeks</option>
            </select>
          </label>
          {period === "custom" && (
            <>
              <label className={formStyles.label}>From week of
                <select className={formStyles.field} value={fromWeek} onChange={(event) => setFrom(event.target.value)}>
                  {weeks.map((week) => <option key={week} value={week} disabled={week > throughWeek}>{reportDate.format(weekDate(week))}</option>)}
                </select>
              </label>
              <label className={formStyles.label}>Through week of
                <select className={formStyles.field} value={throughWeek} onChange={(event) => setThrough(event.target.value)}>
                  {weeks.map((week) => <option key={week} value={week} disabled={week < fromWeek}>{reportDate.format(weekDate(week))}</option>)}
                </select>
              </label>
            </>
          )}
          {ads.size > 0 && (
            <label className={formStyles.label}>Ad
              <select className={formStyles.field} value={adId} onChange={(event) => setAdId(event.target.value)}>
                <option value="">Project totals</option>
                {[...ads.values()].sort((a, b) => a.ad_name.localeCompare(b.ad_name)).map((row) => (
                  <option key={row.ad_id} value={row.ad_id}>{row.ad_name}{row.campaign_name ? ` · ${row.campaign_name}` : ""}</option>
                ))}
              </select>
            </label>
          )}
        </div>
      )}
      <ResultsSnapshot project={project} periodReports={reports} />
      {reports.length > 0 && (
        <>
          <ResultsChart project={project} reports={reports} inAnalytics />
          <section className={styles.panel} aria-labelledby="weekly-history">
            <h2 id="weekly-history">Reporting history</h2>
            <div className={styles.reportTableWrap}>
            <table className={styles.resultsTable}>
              <thead>
                <tr>
                  <th scope="col">Week of</th>
                  <th scope="col">{labels.traffic}</th>
                  <th scope="col">{mixedMetrics ? "Ad results" : labels.leads}</th>
                  {project.kind === "ads" && <><th scope="col">Ad spend</th><th scope="col">{mixedMetrics ? "Cost per result" : labels.cost}</th></>}
                </tr>
              </thead>
              <tbody>
                {reports.map((report) => (
                  <tr key={report.week_start}>
                    <th scope="row"><time dateTime={report.week_start}>{reportDate.format(weekDate(report.week_start))}</time></th>
                    <td>{valueLabel(report.traffic)}</td>
                    <td>{valueLabel(report.leads)}{mixedMetrics && <small className="block">{resultLabels(project.kind, report.result_metric).leads}</small>}</td>
                    {project.kind === "ads" && <>
                      <td>{currencyLabel(report.spend_cents === null ? null : report.spend_cents / 100, report.currency)}</td>
                      <td>{currencyLabel(report.spend_cents !== null && report.leads ? report.spend_cents / 100 / report.leads : null, report.currency)}</td>
                    </>}
                  </tr>
                ))}
              </tbody>
            </table>
            </div>
            <p className={styles.source}>A dash means a metric was unavailable for that week.</p>
          </section>
        </>
      )}
    </>
  );
}

export function ResultsChart({ project, reports, inAnalytics = false }: { project: Project; reports: WeeklyResult[]; inAnalytics?: boolean }) {
  const [metric, setMetric] = useState<"leads" | "traffic">("leads");
  const selectionRef = useSelectionTrack<HTMLDivElement>(metric);
  const currentMetric = reports[0]?.result_metric ?? "leads";
  const labels = resultLabels(project.kind, currentMetric);
  const comparable = metric === "leads" && project.kind === "ads"
    ? reports.filter((report) => (report.result_metric ?? "leads") === currentMetric)
    : reports;
  const recent = comparable.slice(0, inAnalytics ? 12 : 6).reverse();
  const max = Math.max(1, ...recent.map((report) => report[metric] ?? 0));
  return (
    <section className={styles.panel} aria-labelledby="results-trend">
      <div className={styles.sectionHead}>
        <div>
          <h2 id="results-trend">Weekly trends</h2>
          <p>{inAnalytics ? "Up to 12 weeks in the selected period" : "Most recent reported weeks"}</p>
        </div>
        <div ref={selectionRef} data-track-selection="chart" className={styles.metricPicker} role="group" aria-label="Chart metric">
          {(["leads", "traffic"] as const).map((key) => (
            <button key={key} type="button" aria-pressed={key === metric} onClick={() => setMetric(key)}>{labels[key]}</button>
          ))}
        </div>
      </div>
      <ol className={styles.chart} aria-label={labels[metric]} data-metric={metric}>
        {recent.map((report) => {
          const value = report[metric];
          return (
            <li key={report.week_start} className={styles.chartColumn}>
              <div className={styles.chartTrack}>
                <span className={styles.chartBar} data-missing={value === null || undefined} style={{ height: `${(value ?? 0) / max * 100}%` }} aria-hidden="true" />
              </div>
              <time dateTime={report.week_start}>{compactDate.format(weekDate(report.week_start))}</time>
              <strong>{value === null ? <><span aria-hidden="true">—</span><span className="sr-only">Not reported</span></> : wholeNumber.format(value)}</strong>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
