import { Select } from "@base-ui/react/select";
import { Check, ChevronDown } from "lucide-react";
import type { Project, PortalSnapshot, PortalItem } from "@/lib/portal/shared";
import styles from "./client-portal.module.css";
import workspaceStyles from "./portal-workspace.module.css";

export function PortalError({ error }: { error: string }) {
  return error ? <p className={styles.notice} role="alert">{error}</p> : null;
}

export function ProjectPicker({ projects, project, busy, select, withinClient = false }: PortalSnapshot & {
  busy: boolean;
  select: (id: string) => void;
  withinClient?: boolean;
}) {
  if (withinClient && project) {
    const status = (paused?: boolean) => <span className={workspaceStyles.projectStatus} data-paused={paused || undefined}>{paused ? "Paused" : "Active"}</span>;
    if (projects.length < 2) {
      return <div className={workspaceStyles.singleProject}><span>{project.title}</span>{status(project.paused)}</div>;
    }
    return (
      <div className={workspaceStyles.projectPicker}>
        <Select.Root value={project.id} disabled={busy} onValueChange={(id) => { if (id) select(id); }}>
          <Select.Label className="sr-only">Project</Select.Label>
          <Select.Trigger className={workspaceStyles.projectTrigger}>
            <span className={workspaceStyles.projectTitle}>{project.title}</span>
            {status(project.paused)}
            <Select.Icon className={workspaceStyles.projectArrow}><ChevronDown size={16} /></Select.Icon>
          </Select.Trigger>
          <Select.Portal>
            <Select.Positioner align="end" alignItemWithTrigger={false} sideOffset={6} className={workspaceStyles.projectPositioner}>
              <Select.Popup className={workspaceStyles.projectPopup}>
                <Select.List>
                  {projects.map((entry) => (
                    <Select.Item className={workspaceStyles.projectOption} key={entry.id} value={entry.id}>
                      <Select.ItemIndicator className={workspaceStyles.projectIndicator} keepMounted><Check size={15} /></Select.ItemIndicator>
                      <Select.ItemText>{entry.title}</Select.ItemText>
                      {status(entry.paused)}
                    </Select.Item>
                  ))}
                </Select.List>
              </Select.Popup>
            </Select.Positioner>
          </Select.Portal>
        </Select.Root>
      </div>
    );
  }
  if (projects.length < 2) return null;
  return (
    <label className={`${styles.label} ${styles.projectPicker}`}>
      Project
      <select className={styles.field} value={project?.id ?? ""} disabled={busy} onChange={(event) => select(event.target.value)}>
        {projects.map((entry) => <option key={entry.id} value={entry.id}>{entry.client_name} · {entry.title}</option>)}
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
