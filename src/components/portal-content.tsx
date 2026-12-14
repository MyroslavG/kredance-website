import type { Project, PortalSnapshot, PortalItem } from "@/lib/portal/shared";
import styles from "./client-portal.module.css";

export function PortalError({ error }: { error: string }) {
  return error ? <p className={styles.notice} role="alert">{error}</p> : null;
}

export function ProjectPicker({ projects, project, preview, busy, select }: PortalSnapshot & {
  busy: boolean;
  select: (id: string) => void;
}) {
  if (projects.length < 2) return null;
  return (
    <label className={`${styles.label} ${styles.projectPicker}`}>
      Project
      <select className={styles.field} value={project?.id ?? ""} disabled={busy} onChange={(event) => select(event.target.value)}>
        {projects.map((entry) => <option key={entry.id} value={entry.id}>{preview ? entry.title : `${entry.client_name} · ${entry.title}`}</option>)}
      </select>
    </label>
  );
}

export function ProjectTimeline({ project, limit }: { project: Project; limit?: number }) {
  return (
    <section className={`studio-glass ${styles.card} ${styles.timeline}`} aria-labelledby="project-timeline">
      <h2 id="project-timeline">Recent updates</h2>
      {project.updates.length ? (
        <ul className={styles.updates}>
          {(limit ? project.updates.slice(0, limit) : project.updates).map((update) => (
            <li key={update.id}>
              <p>{update.message}</p>
              <time dateTime={update.created_at}>{formatDate(update.created_at)} · {update.actor === "client" ? project.client_name : "Kredance"}</time>
            </li>
          ))}
        </ul>
      ) : <p className={styles.empty}>Updates will appear here as the project moves forward.</p>}
    </section>
  );
}
export function formatDate(value: string) {
  return new Intl.DateTimeFormat("en-CA", { dateStyle: "medium", timeZone: value.length === 10 ? "UTC" : "America/Toronto" })
    .format(new Date(value));
}
export function ItemLinks({ item }: { item: PortalItem }) {
  return (
    <>
      {item.due_on && <time dateTime={item.due_on}>Due {formatDate(item.due_on)}</time>}
      {item.link_url && <a className={styles.link} href={item.link_url} target="_blank" rel="noreferrer">{item.kind === "review" ? "Open preview" : "Open deliverable"}</a>}
      {(item.client_note || item.client_link) && (
        <div className={styles.response}>
          {item.client_note && <p>{item.client_note}</p>}
          {item.client_link && <a className={styles.link} href={item.client_link} target="_blank" rel="noreferrer">Open shared materials</a>}
        </div>
      )}
    </>
  );
}
