"use client";

import { useState } from "react";
import { ArrowUpRight, CalendarDays, ChartNoAxesColumn, MessagesSquare, MousePointer2, Percent, Target, Wallet } from "lucide-react";
import { resultLabels, type Project, type ReportingCurrency, type WeeklyResult } from "@/lib/portal/shared";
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

function periodLabel(weekStart: string) {
  const start = weekDate(weekStart);
  const end = new Date(start);
  end.setUTCDate(end.getUTCDate() + 6);
  return reportDate.formatRange(start, end);
}

function valueLabel(value: number | null, formatter = wholeNumber) {
  return value === null ? "—" : formatter.format(value);
}

export function ResultsSnapshot({ project, onAnalytics }: { project: Project; onAnalytics?: () => void }) {
  const report = project.reports?.[0];
  const labels = resultLabels(project.kind, report?.result_metric);
  const isAds = project.kind === "ads";
  const rate = report?.traffic && report.leads !== null ? report.leads / report.traffic : null;
  const cost = report?.leads && report.spend_cents !== null ? report.spend_cents / 100 / report.leads : null;
  const metrics = report ? [
    { label: labels.traffic, value: valueLabel(report.traffic), icon: MousePointer2 },
    { label: labels.leads, value: valueLabel(report.leads), icon: MessagesSquare },
    ...(isAds ? [
      { label: "Ad spend", value: currencyLabel(report.spend_cents === null ? null : report.spend_cents / 100, report.currency), icon: Wallet },
      { label: labels.cost, value: currencyLabel(cost, report.currency), icon: Target },
    ] : [
      { label: "Enquiry rate", value: valueLabel(rate, percent), icon: Percent },
    ]),
  ] : [];
  return (
    <section aria-labelledby="results-snapshot">
      <div className={styles.sectionHead}>
        <div>
          <h2 id="results-snapshot">{onAnalytics ? "Results snapshot" : "Latest weekly results"}</h2>
          {report && <p className={styles.dateLine}><CalendarDays size={14} aria-hidden="true" />{periodLabel(report.week_start)}</p>}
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
          {report.source && <p className={styles.source}>{report.source}</p>}
        </>
      ) : (
        <div className={styles.emptyResults}>
          <ChartNoAxesColumn size={23} aria-hidden="true" />
          <p><strong>No results published yet.</strong> Weekly numbers will appear here once Kredance reports them.</p>
        </div>
      )}
    </section>
  );
}

export function ProjectAnalytics({ project }: { project: Project }) {
  const reports = project.reports ?? [];
  const currentMetric = reports[0]?.result_metric ?? "leads";
  const labels = resultLabels(project.kind, currentMetric);
  const mixedMetrics = project.kind === "ads" && reports.some((report) => (report.result_metric ?? "leads") !== currentMetric);
  return (
    <>
      <ResultsSnapshot project={project} />
      {reports.length > 0 && (
        <>
          <ResultsChart project={project} reports={reports} />
          <section className={styles.panel} aria-labelledby="weekly-history">
            <h2 id="weekly-history">Reporting history</h2>
            <table className={styles.resultsTable}>
              <thead>
                <tr>
                  <th scope="col">Week of</th>
                  <th scope="col">{labels.traffic}</th>
                  <th scope="col">{mixedMetrics ? "Ad results" : labels.leads}</th>
                  {project.kind === "ads" && <th scope="col">Ad spend</th>}
                </tr>
              </thead>
              <tbody>
                {reports.map((report) => (
                  <tr key={report.week_start}>
                    <th scope="row"><time dateTime={report.week_start}>{reportDate.format(weekDate(report.week_start))}</time></th>
                    <td>{valueLabel(report.traffic)}</td>
                    <td>{valueLabel(report.leads)}{mixedMetrics && <small className="block">{resultLabels(project.kind, report.result_metric).leads}</small>}</td>
                    {project.kind === "ads" && <td>{currencyLabel(report.spend_cents === null ? null : report.spend_cents / 100, report.currency)}</td>}
                  </tr>
                ))}
              </tbody>
            </table>
            <p className={styles.source}>A dash means a metric was unavailable for that week.</p>
          </section>
        </>
      )}
    </>
  );
}

export function ResultsChart({ project, reports }: { project: Project; reports: WeeklyResult[] }) {
  const [metric, setMetric] = useState<"leads" | "traffic">("leads");
  const currentMetric = reports[0]?.result_metric ?? "leads";
  const labels = resultLabels(project.kind, currentMetric);
  const comparable = metric === "leads" && project.kind === "ads"
    ? reports.filter((report) => (report.result_metric ?? "leads") === currentMetric)
    : reports;
  const recent = comparable.slice(0, 6).reverse();
  const max = Math.max(1, ...recent.map((report) => report[metric] ?? 0));
  return (
    <section className={styles.panel} aria-labelledby="results-trend">
      <div className={styles.sectionHead}>
        <div>
          <h2 id="results-trend">Weekly trends</h2>
          <p>Most recent reported weeks</p>
        </div>
        <div className={styles.metricPicker} role="group" aria-label="Chart metric">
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
