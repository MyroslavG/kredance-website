import type { Project, ReportingSource } from "@/lib/portal/shared";
import { formatDate } from "./portal-content";
import styles from "./client-portal.module.css";

export function ReportingSetup({ project, source, busy, save, sync }: {
  project: Project; source: ReportingSource | null | undefined; busy: boolean;
  save: (form: FormData) => void; sync: () => void;
}) {
  const ads = project.kind === "ads";
  return (
    <section className={`studio-glass ${styles.card}`} aria-labelledby="reporting-setup">
      <h2 id="reporting-setup" className={styles.sectionTitle}>{ads ? "Meta Ads reporting" : "Google Analytics reporting"}</h2>
      <p className={styles.muted}>{project.paused ? "Project paused. Scheduled reporting is on hold." : !source ? "Awaiting source details." : source.enabled ? "Weekly sync enabled." : "Source saved. Weekly sync is off."}</p>
      {source?.last_sync_at && <p className={styles.fine}>Last successful sync {formatDate(source.last_sync_at)}</p>}
      {source?.last_error && <p className={styles.notice} role="status">{source.last_error}</p>}
      <details className={`${styles.editor} mt-4`}>
        <summary>Reporting settings</summary>
        <form key={source?.revision ?? "new"} className={styles.form} aria-label="Reporting settings" onSubmit={(event) => {
          event.preventDefault();
          save(new FormData(event.currentTarget));
        }}>
          <label>{ads ? "Meta ad account ID" : "GA4 property ID"}<input name="account" className={styles.field} required maxLength={28} defaultValue={source?.account_id} /></label>
          {ads ? (
            <label>Campaign IDs <textarea name="campaigns" className={styles.field} required maxLength={600} defaultValue={source?.campaigns.join("\n")} />
              <span className={styles.fine}>Enter only the campaigns that belong in this client’s report, one per line.</span>
            </label>
          ) : <label>Website hostname <input name="hostname" className={styles.field} required maxLength={253} defaultValue={source?.hostname ?? ""} placeholder="www.example.com" /></label>}
          <label>{ads ? "Result action type" : "Enquiry event name"}<input name="event" className={styles.field} required maxLength={100} defaultValue={source?.event_name} /></label>
          <label className="!flex items-center gap-2"><input type="checkbox" name="enabled" defaultChecked={source?.enabled} /> Enable weekly reporting</label>
          <button className="studio-button justify-self-start" disabled={busy}>Save reporting settings</button>
        </form>
      </details>
      {source?.enabled && !project.paused && <button type="button" className="studio-button studio-button--outline mt-3" disabled={busy} onClick={sync}>Sync last week</button>}
    </section>
  );
}
