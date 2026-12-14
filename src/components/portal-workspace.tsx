"use client";

import { useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { Activity, ArrowRight, ChartNoAxesColumn, Check, ChevronRight, CircleHelp, Clock3, Inbox, LayoutDashboard, ListChecks, LogOut } from "lucide-react";
import { itemLabels, projectLabels, stages, stageLabels, type PortalItem, type PortalSnapshot, type Project } from "@/lib/portal/shared";
import { formatDate, ItemLinks, PortalError, ProjectPicker, ProjectTimeline } from "./portal-content";
import { ProjectAnalytics, ResultsChart, ResultsSnapshot } from "./portal-results";
import formStyles from "./client-portal.module.css";
import styles from "./portal-workspace.module.css";

const views = [
  { key: "overview", title: "Overview", icon: LayoutDashboard },
  { key: "tasks", title: "Tasks", icon: ListChecks },
  { key: "analytics", title: "Analytics", icon: ChartNoAxesColumn },
  { key: "activity", title: "Activity", icon: Activity },
] as const;
type View = typeof views[number]["key"];
type Respond = (item: PortalItem, event: FormEvent<HTMLFormElement>) => void;

export function PortalWorkspace({ snapshot, busy, error, notice, select, selectClient, signOut, respond }: {
  snapshot: PortalSnapshot; busy: boolean; error: string; notice: string;
  select: (id: string) => void; selectClient?: (id: string) => void; signOut: () => void; respond?: Respond;
}) {
  const [view, setView] = useState<View>("overview");
  const [showClientView, setShowClientView] = useState(false);
  const [taskId, setTaskId] = useState<string>();
  const content = useRef<HTMLDivElement>(null);
  const project = snapshot.project;
  const pending = project && !project.paused ? project.items.filter(({ stage }) => stage === "client") : [];

  function navigate(next: View, task?: string) {
    setView(next);
    setTaskId(task);
    content.current?.focus({ preventScroll: true });
    window.scrollTo({ top: 0, behavior: "instant" });
  }

  function selectProject(id: string) {
    setTaskId(undefined);
    select(id);
  }

  return (
    <div className={styles.workspace}>
      <aside className={styles.sidebar}>
        <div className={styles.identity}>
          <span aria-hidden="true"><LayoutDashboard size={20} /></span>
          <div><strong>Client workspace</strong><small>Kredance</small></div>
        </div>
        <nav className={styles.navigation} aria-label="Client dashboard">
          {views.map(({ key, title, icon: Icon }) => (
            <button type="button" key={key} aria-pressed={view === key} disabled={!project && key !== "overview"} onClick={() => navigate(key)}>
              <Icon size={18} aria-hidden="true" />
              <span>{title}</span>
              {key === "tasks" && pending.length > 0 && <span aria-hidden="true" className={styles.navCount}>{pending.length}</span>}
            </button>
          ))}
        </nav>
        <div className={styles.sidebarActions}>
          <Link href="/contact"><CircleHelp size={17} aria-hidden="true" /> <span>Contact Kredance</span></Link>
          <button type="button" disabled={busy} onClick={signOut}><LogOut size={17} aria-hidden="true" /> <span>Sign out</span></button>
        </div>
      </aside>
      <div className={styles.content} ref={content} tabIndex={-1} role="region" aria-label="Project workspace">
        {snapshot.preview && (showClientView ? (
          <div className={styles.exitPreview}>
            <button type="button" className={styles.textButton} onClick={() => setShowClientView(false)}>Back to owner preview</button>
          </div>
        ) : (
          <div className={styles.previewBar}>
            <div>
              <strong>Owner preview</strong>
              <p>Client dashboards open in read-only mode.</p>
              {project && <button type="button" className={styles.textButton} onClick={() => setShowClientView(true)}>View as client</button>}
            </div>
            {snapshot.preview.clients.length > 0 && (
              <label className={formStyles.label}>
                Client
                <select className={formStyles.field} value={snapshot.preview.clientId ?? ""} disabled={busy}
                  onChange={(event) => {
                    setTaskId(undefined);
                    selectClient?.(event.target.value);
                  }}>
                  {snapshot.preview.clients.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}
                </select>
              </label>
            )}
          </div>
        ))}
        <header className={styles.heading}>
          <div>
            {project && <p className={styles.projectKind}>{projectLabels[project.kind]} project{project.paused ? " · Paused" : ""}</p>}
            <h1>{project?.client_name ?? "Your projects"}</h1>
            {project && <p>{project.title}</p>}
          </div>
          <ProjectPicker {...snapshot} preview={showClientView ? undefined : snapshot.preview} busy={busy} select={selectProject} />
        </header>
        <PortalError error={error} />
        {notice && <p className={formStyles.notice} role="status">{notice}</p>}
        {project?.paused && <p className={formStyles.notice}>This project is paused. Tasks and automatic reporting will resume when Kredance reactivates it.</p>}
        {project ? (
          <div className={styles.view} key={view + project.id}>
            {view === "overview" && (
              <>
                <div className={styles.overviewGrid}>
                  <ProjectProgress project={project} />
                  <NextActions pending={pending} openTasks={(item) => navigate("tasks", item)} />
                </div>
                <ResultsSnapshot project={project} onAnalytics={() => navigate("analytics")} />
                {project.reports?.length ? (
                  <div className={styles.overviewDetails}>
                    <ResultsChart project={project} reports={project.reports} />
                    <ProjectTimeline project={project} limit={3} />
                  </div>
                ) : <ProjectTimeline project={project} limit={3} />}
              </>
            )}
            {view === "tasks" && <TaskBoard project={project} busy={busy} taskId={taskId} respond={respond} />}
            {view === "analytics" && <ProjectAnalytics project={project} />}
            {view === "activity" && <ProjectTimeline project={project} />}
          </div>
        ) : <p className={styles.noProject}>Your project will appear here once Kredance adds it.</p>}
      </div>
    </div>
  );
}

function ProjectProgress({ project }: { project: Project }) {
  const total = project.items.length;
  const complete = project.items.filter(({ stage }) => stage === "done").length;
  const inProgress = project.items.filter(({ stage }) => stage === "kredance").length;
  const waiting = total - complete - inProgress;
  const progress = total > 0 ? Math.round((complete / total) * 100) : 0;
  return (
    <section className={styles.progressCard} aria-labelledby="project-progress">
      <h2 id="project-progress"><ListChecks size={19} aria-hidden="true" /> Project progress</h2>
      <p className={styles.progressSummary}><strong>{progress}%</strong><span>{complete} of {total} tasks complete</span></p>
      <div className={styles.progressTrack} role="progressbar" aria-label="Tasks completed" aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100}>
        {complete > 0 && <span style={{ flexGrow: complete }} data-stage="done" />}
        {inProgress > 0 && <span style={{ flexGrow: inProgress }} data-stage="kredance" />}
        {waiting > 0 && <span style={{ flexGrow: waiting }} data-stage="client" />}
      </div>
      <div className={styles.progressLegend}>
        <span data-stage="done">{complete} complete</span>
        <span data-stage="kredance">{inProgress} in progress</span>
        <span data-stage="client">{waiting} awaiting you</span>
      </div>
    </section>
  );
}

function NextActions({ pending, openTasks }: { pending: PortalItem[]; openTasks: (item?: string) => void }) {
  return (
    <section className={styles.panel} aria-labelledby="next-actions">
      <div className={styles.sectionHead}>
        <h2 id="next-actions">Needs your input</h2>
        <button type="button" className={styles.textButton} onClick={() => openTasks()}>View tasks <ArrowRight size={14} aria-hidden="true" /></button>
      </div>
      {pending.length ? (
        <ul className={styles.nextActions}>
          {pending.slice(0, 2).map((item) => (
            <li key={item.id}>
              <button type="button" onClick={() => openTasks(item.id)}>
                <span className={styles.nextIcon}><Inbox size={17} aria-hidden="true" /></span>
                <span><strong>{item.title}</strong><small>{item.due_on ? `Due ${formatDate(item.due_on)}` : itemLabels[item.kind]}</small></span>
                <ChevronRight size={15} aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
      ) : <p className={styles.caughtUp}><Check size={18} aria-hidden="true" /> You’re all caught up.</p>}
    </section>
  );
}

const stagesIcons = { client: Inbox, kredance: Clock3, done: Check };

function TaskBoard({ project, busy, taskId, respond }: { project: Project; busy: boolean; taskId?: string; respond?: Respond }) {
  return (
    <div className={styles.taskBoard}>
      {stages.map((stage) => {
        const items = project.items.filter((item) => item.stage === stage);
        const Icon = stagesIcons[stage];
        return (
          <section key={stage} data-stage={stage} aria-label={stageLabels[stage]} className={styles.taskLane}>
            <h2><span className={styles.stageIcon}><Icon size={16} aria-hidden="true" /></span> {stageLabels[stage]} <span className={styles.taskCount}>{items.length}</span></h2>
            {items.length === 0 && <p className={styles.caughtUp}>{stage === "client" ? "You’re all caught up." : "Nothing to show yet."}</p>}
            {items.map((item) => (
              <article key={item.id} className={styles.task}>
                <h3>{item.title}</h3>
                {item.detail && <p>{item.detail}</p>}
                <ItemLinks item={item} />
                {stage === "client" && !project.paused && (
                  <details className={styles.taskDetails} open={item.id === taskId || undefined}>
                    <summary>{item.kind === "review" ? "Respond to draft" : "Share materials"}</summary>
                    <form className={formStyles.form} aria-label={`Respond to ${item.title}`} onSubmit={(event) => {
                      event.preventDefault();
                      respond?.(item, event);
                    }}>
                      {item.kind === "materials" && <label>Shared file or folder link <input type="url" name="link" placeholder="https://" className={formStyles.field} maxLength={2048} disabled={!respond} /></label>}
                      <label>{item.kind === "review" ? "Feedback" : "Note"} <textarea name="note" className={formStyles.field} maxLength={1600} disabled={!respond} /></label>
                      <div className={formStyles.actions}>
                        {item.kind === "review" ? (
                          <>
                            <button className="studio-button" name="response" value="approve" disabled={busy || !respond}>Approve</button>
                            <button className="studio-button studio-button--outline" name="response" value="request_changes" disabled={busy || !respond}>Request changes</button>
                          </>
                        ) : <button className="studio-button" name="response" value="submit" disabled={busy || !respond}>Send materials</button>}
                      </div>
                    </form>
                  </details>
                )}
              </article>
            ))}
          </section>
        );
      })}
    </div>
  );
}
