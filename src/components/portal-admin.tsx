"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { portalErrorMessage, portalFetch, PortalApiError } from "@/lib/portal/api";
import { itemKinds, itemLabels, metaConversationEvent, projectLabels, reportingCurrencies, resultLabels, resultMetrics, stages, stageLabels, type OwnerSnapshot, type PortalItem, type Project, type ResultMetric } from "@/lib/portal/shared";
import { ItemLinks, PortalError, ProjectPicker, ProjectTimeline } from "./portal-content";
import { ReportingSetup } from "./portal-reporting-admin";
import styles from "./client-portal.module.css";

const endpoint = "/api/dashboard/clients";
const outline = "studio-button studio-button--outline";

function workspaceUrl(leadId?: string, project?: string) {
  const query = new URLSearchParams();
  if (leadId) query.set("lead", leadId);
  if (project) query.set("project", project);
  return query.size ? endpoint + "?" + query : endpoint;
}

export function PortalAdmin({ leadId }: { leadId?: string }) {
  const router = useRouter();
  const [data, setData] = useState<OwnerSnapshot | null>(null);
  const [busy, setBusy] = useState(false);
  const [unauthorized, setUnauthorized] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const profile = data?.clients.find((client) => client.id === data.project?.client_id);

  useEffect(() => {
    const request = new AbortController();
    portalFetch<OwnerSnapshot>(workspaceUrl(leadId), undefined, request.signal).then(setData).catch((error: unknown) => {
      if (request.signal.aborted) return;
      setUnauthorized(error instanceof PortalApiError && error.status === 401);
      setError(portalErrorMessage(error));
    });
    return () => request.abort();
  }, [leadId]);

  async function load(project?: string) {
    setData(await portalFetch<OwnerSnapshot>(workspaceUrl(undefined, project)));
  }

  async function run(action: () => Promise<void>) {
    setError(""); setNotice(""); setBusy(true);
    try { await action(); }
    catch (error) {
      if (error instanceof PortalApiError && error.status === 401) {
        setUnauthorized(true);
        setData(null);
      }
      setError(portalErrorMessage(error));
    } finally { setBusy(false); }
  }

  function submitItem(event: FormEvent<HTMLFormElement>, item?: PortalItem) {
    event.preventDefault();
    const target = event.currentTarget;
    const form = new FormData(target);
    const details = target.closest("details");
    const project = data?.project?.id;
    void run(async () => {
      await portalFetch(endpoint, {
        action: "save_item", project, item: item?.id, revision: item?.revision,
        title: form.get("title"), detail: form.get("detail"), kind: form.get("kind"),
        stage: form.get("stage"), due: form.get("due"), link: form.get("link"),
      });
      await load(project);
      if (details) details.open = false;
      if (!item) target.reset();
      setNotice("Task saved.");
    });
  }

  return (
    <section className={styles.page} data-clarity-mask="true">
      <div className="studio-container">
        <header className={styles.intro}>
          <div>
            <Link href="/dashboard/leads" className={styles.link}>← Leads and enquiries</Link>
            <h1 className={styles.heading}>Clients</h1>
            <p className={styles.muted}>Set up projects, request approvals, and keep clients up to date.</p>
          </div>
          {data ? (
            <button type="button" className={outline} disabled={busy} onClick={() => void run(async () => {
              await portalFetch("/api/clients", { action: "preview" });
              router.push("/dashboard");
            })}>Preview client dashboards</button>
          ) : <Link href="/dashboard" className={outline}>Open client sign-in</Link>}
        </header>
        <PortalError error={error} />
        {notice && <p className={styles.notice} role="status">{notice}</p>}
        {unauthorized && <Link className="studio-button" href="/dashboard/leads">Sign in as owner</Link>}
        {!data && !error && <p role="status" className={styles.muted}>Loading projects…</p>}
        {data && (
          <div className={styles.ownerGrid}>
            <NewProject key={data.lead?.id ?? "new"} data={data} busy={busy} save={(form, id) => void run(async () => {
              const created = await portalFetch<{ id: string }>(endpoint, {
                action: "create_project", project: id, client: form.get("client"), name: form.get("business"),
                email: form.get("email"), title: form.get("title"), kind: form.get("kind"), lead: data.lead?.id,
              });
              await load(created.id);
              if (leadId) window.history.replaceState(null, "", "/dashboard/clients");
              setNotice("Project created.");
            })} />

            <div className={styles.panelStack}>
              {data.project ? (
                <>
                  <section className={`studio-glass ${styles.card}`} aria-label="Manage project">
                    <div className={styles.intro}>
                      <div>
                        <p className={styles.muted}>{data.project.client_name} · {projectLabels[data.project.kind]}</p>
                        <h2 className={styles.projectTitle}>{data.project.title}</h2>
                        {data.project.paused && <p className={styles.statusTag}>Project paused</p>}
                      </div>
                      <ProjectPicker {...data} busy={busy} select={(id) => void run(() => load(id))} />
                    </div>
                    {profile && (
                      <div className="mb-5">
                        <p className={styles.muted}>{profile.email ? `${profile.email} · ${profile.enabled ? "Client access enabled" : "Client access off"}` : "Sign-in email needed · Client access off"}</p>
                        {!profile.email && (
                          <form className={`${styles.form} mt-2`} aria-label="Set client sign-in email" onSubmit={(event) => {
                            event.preventDefault();
                            const form = new FormData(event.currentTarget);
                            void run(async () => {
                              await portalFetch(endpoint, { action: "set_email", client: profile.id, email: form.get("email") });
                              await load(data.project?.id);
                              setNotice("Email saved. Client access is off.");
                            });
                          }}>
                            <label>Sign-in email <input name="email" className={styles.field} type="email" maxLength={254} required /></label>
                            <button className={outline} disabled={busy}>Save sign-in email</button>
                          </form>
                        )}
                        <div className={`${styles.actions} mt-2`}>
                          <button type="button" className="studio-button" disabled={busy || !profile.enabled} onClick={() => void run(async () => {
                            await portalFetch(endpoint, { action: "send_invite", client: profile.id });
                            setNotice("Sign-in email requested.");
                          })}>Send sign-in email</button>
                          <button type="button" className={outline} disabled={busy || !profile.enabled} onClick={() => void run(async () => {
                            await navigator.clipboard.writeText(`Hi, your Kredance project is ready to view. Open ${window.location.origin}/dashboard and request a sign-in code using ${profile.email}.`);
                            setNotice("Client sign-in instructions copied.");
                          })}>Copy sign-in instructions</button>
                          <button type="button" className={styles.link} disabled={busy || !profile.email} onClick={() => void run(async () => {
                            await portalFetch(endpoint, { action: "client_access", client: profile.id, enabled: !profile.enabled });
                            await load(data.project?.id);
                            setNotice(profile.enabled ? "Client access paused." : "Client access enabled.");
                          })}>{profile.enabled ? "Pause access" : "Enable access"}</button>
                        </div>
                      </div>
                    )}
                    <button type="button" className={`${styles.link} mb-4`} disabled={busy} onClick={() => {
                      const project = data.project!;
                      void run(async () => {
                        await portalFetch(endpoint, { action: "pause_project", project: project.id, paused: !project.paused });
                        await load(project.id);
                        setNotice(project.paused ? "Project resumed." : "Project paused.");
                      });
                    }}>{data.project.paused ? "Resume project" : "Pause project"}</button>
                    <h3 className={styles.sectionTitle}>Project checklist</h3>
                    {data.project.items.map((item) => (
                      <details className={styles.editor} key={`${item.id}:${item.revision}`}>
                        <summary>{item.title}</summary>
                        <p className={styles.statusTag}>{stageLabels[item.stage]}</p>
                        <ItemLinks item={item} />
                        <ItemForm item={item} busy={busy} submit={(event) => submitItem(event, item)} />
                      </details>
                    ))}
                    <details className={styles.editor}>
                      <summary>Add a task or milestone</summary>
                      <ItemForm busy={busy} submit={submitItem} />
                    </details>
                  </section>
                  <ReportingSetup key={`reporting:${data.project.id}`} project={data.project} source={data.reporting} busy={busy} save={(form) => {
                    const project = data.project!;
                    void run(async () => {
                      await portalFetch(endpoint, {
                        action: "set_reporting", project: project.id, kind: project.kind, account: form.get("account"),
                        hostname: form.get("hostname"), campaigns: form.get("campaigns"), event: form.get("event"), enabled: form.has("enabled"),
                      });
                      await load(project.id);
                      setNotice("Reporting settings saved.");
                    });
                  }} sync={() => {
                    const project = data.project!.id;
                    void run(async () => {
                      try { await portalFetch(endpoint, { action: "sync_results", project }); }
                      finally { await load(project); }
                      setNotice("Last week’s reporting sync completed.");
                    });
                  }} />
                  <WeeklyResultsForm key={`weekly:${data.project.id}`} project={data.project} busy={busy}
                    defaultMetric={data.project.reports?.[0]?.result_metric ?? (data.reporting?.event_name === metaConversationEvent ? "messaging_conversations" : "leads")} save={(form) => {
                    const project = data.project!.id;
                    void run(async () => {
                      await portalFetch(endpoint, {
                        action: "save_results", project, week_start: form.get("week_start"),
                        traffic: form.get("traffic"), leads: form.get("leads"), spend: form.get("spend"), source: form.get("source"),
                        currency: form.get("currency") ?? "CAD",
                        result_metric: form.get("result_metric") ?? "leads",
                        ad_id: form.get("ad_id"), ad_name: form.get("ad_name"), campaign_name: form.get("campaign_name"),
                        ad_active: form.has("ad_active"),
                      });
                      await load(project);
                      setNotice("Weekly results published.");
                    });
                  }} />
                  <section className={`studio-glass ${styles.card}`} aria-labelledby="post-project-update">
                    <h2 id="post-project-update" className={styles.sectionTitle}>Post a client update</h2>
                    <form className={`${styles.form} mt-3`} onSubmit={(event) => {
                      event.preventDefault();
                      const target = event.currentTarget;
                      const form = new FormData(target);
                      const project = data.project?.id;
                      void run(async () => {
                        await portalFetch(endpoint, { action: "post_update", project, message: form.get("message") });
                        await load(project);
                        target.reset();
                        setNotice("Update posted.");
                      });
                    }}>
                      <label>Update <textarea name="message" className={styles.field} maxLength={1600} required /></label>
                      <button className="studio-button justify-self-start" disabled={busy}>Post update</button>
                    </form>
                  </section>
                  <ProjectTimeline project={data.project} />
                </>
              ) : <p className={styles.muted}>Create your first project to start sharing updates.</p>}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

function WeeklyResultsForm({ project, busy, defaultMetric, save }: {
  project: Project; busy: boolean; defaultMetric: ResultMetric; save: (form: FormData) => void;
}) {
  const [week, setWeek] = useState(project.reports?.[0]?.week_start ?? "");
  const [ad, setAd] = useState("");
  const ads = new Map<string, NonNullable<Project["ad_reports"]>[number]>();
  for (const row of project.ad_reports ?? []) {
    if (!ads.has(row.ad_id)) ads.set(row.ad_id, row);
  }
  const currentAd = ads.get(ad);
  const report = ad
    ? project.ad_reports?.find(({ ad_id, week_start }) => ad_id === ad && week_start === week)
    : project.reports?.find(({ week_start }) => week_start === week);
  const labels = resultLabels(project.kind);
  return (
    <section className={`studio-glass ${styles.card}`} aria-labelledby="publish-results">
      <h2 id="publish-results" className={styles.sectionTitle}>Weekly results</h2>
      <p className={styles.muted}>Enter verified numbers for a Monday–Sunday period. Leave any unavailable metrics blank.</p>
      <form className={`${styles.form} mt-3`} aria-label="Publish weekly results" onSubmit={(event) => {
        event.preventDefault();
        save(new FormData(event.currentTarget));
      }}>
        {project.kind === "ads" && <label>Report for
          <select className={styles.field} value={ad} onChange={(event) => setAd(event.target.value)}>
            <option value="">Project totals</option>
            <option value="new">Add an ad</option>
            {[...ads.values()].map((entry) => <option key={entry.ad_id} value={entry.ad_id}>{entry.ad_name}{entry.campaign_name ? ` · ${entry.campaign_name}` : ""}</option>)}
          </select>
        </label>}
        {ad && <div className={styles.form} key={ad}>
          {ad === "new"
            ? <label>Ad ID <input className={styles.field} name="ad_id" inputMode="numeric" pattern="[0-9]{1,30}" maxLength={30} required /></label>
            : <input type="hidden" name="ad_id" value={ad} />}
          <label>Ad name <input className={styles.field} name="ad_name" maxLength={200} required defaultValue={currentAd?.ad_name} /></label>
          <label>Campaign <input className={styles.field} name="campaign_name" maxLength={200} defaultValue={currentAd?.campaign_name ?? ""} /></label>
          <label className={styles.checkLabel}><input name="ad_active" type="checkbox" defaultChecked={currentAd?.ad_active} /> Active in Ads Manager</label>
        </div>}
        <label>Week starting (Monday)
          <input name="week_start" className={styles.field} type="date" value={week} required onChange={(event) => setWeek(event.target.value)} />
        </label>
        <div key={`results-${ad}-${week}`} className={styles.form}>
          <div className={styles.pair}>
            <label>{labels.traffic}
              <input name="traffic" className={styles.field} type="number" min="0" step="1" defaultValue={report?.traffic ?? ""} />
            </label>
            <label>{project.kind === "ads" ? "Result count" : labels.leads}
              <input name="leads" className={styles.field} type="number" min="0" step="1" defaultValue={report?.leads ?? ""} />
            </label>
          </div>
          {project.kind === "ads" && <label>Result type
            <select name="result_metric" className={styles.field} defaultValue={report?.result_metric ?? defaultMetric}>
              {resultMetrics.map((metric) => <option key={metric} value={metric}>{resultLabels("ads", metric).leads}</option>)}
            </select>
          </label>}
          {project.kind === "ads" && <div className={styles.pair}>
            <label>Ad spend<input name="spend" className={styles.field} type="number" min="0" step="0.01" defaultValue={report?.spend_cents == null ? "" : (report.spend_cents / 100).toFixed(2)} /></label>
            <label>Currency<select name="currency" className={styles.field} defaultValue={report?.currency ?? "CAD"}>
              {reportingCurrencies.map((currency) => <option key={currency}>{currency}</option>)}
            </select></label>
          </div>}
          <label>Source or context <input name="source" className={styles.field} maxLength={200} defaultValue={report?.source ?? ""} placeholder="e.g. Meta Ads Manager" /></label>
        </div>
        {report?.origin && report.origin !== "manual" && <p className={styles.fine}>A manual correction takes precedence over later syncs for this week.</p>}
        <button className="studio-button justify-self-start" disabled={busy}>{report ? "Update weekly results" : "Publish weekly results"}</button>
      </form>
    </section>
  );
}

function NewProject({ data, busy, save }: {
  data: OwnerSnapshot; busy: boolean; save: (form: FormData, id: string) => void;
}) {
  const lead = data.lead;
  const [client, setClient] = useState(data.clients.find((entry) => lead?.email && entry.email === lead.email.toLowerCase())?.id ?? "");
  const [draftId, setDraftId] = useState("");
  const defaultKind = /ads|advertise|facebook|lead-generation/.test(lead?.service ?? "") ? "ads" : "website";
  return (
    <section className={`studio-glass ${styles.card}`} aria-labelledby="new-project-title">
      <h2 className={styles.sectionTitle} id="new-project-title">New project</h2>
      {lead && <p className={styles.muted}>From enquiry by {lead.business_name || lead.name}</p>}
      <form className={`${styles.form} mt-3`} onSubmit={(event) => {
        event.preventDefault();
        const id = draftId && !data.projects.some((project) => project.id === draftId) ? draftId : crypto.randomUUID();
        setDraftId(id);
        save(new FormData(event.currentTarget), id);
      }}>
        {data.clients.length > 0 && (
          <label>Client
            <select name="client" className={styles.field} value={client} onChange={(event) => setClient(event.target.value)}>
              <option value="">Add a new client</option>
              {data.clients.map((entry) => <option key={entry.id} value={entry.id}>{entry.name} · {entry.email ?? "Sign-in email needed"}</option>)}
            </select>
          </label>
        )}
        {!client && (
          <>
            <label>Business name <input name="business" className={styles.field} defaultValue={lead?.business_name || lead?.name} maxLength={150} required /></label>
            <label>Client email <input name="email" type="email" className={styles.field} defaultValue={lead?.email} maxLength={254} />
              <span className={styles.fine}>Leave blank to prepare the workspace with client access off.</span>
            </label>
          </>
        )}
        <label>Project name <input name="title" className={styles.field} defaultValue={lead ? projectLabels[defaultKind] : ""} maxLength={150} required /></label>
        <label>Project template
          <select name="kind" className={styles.field} defaultValue={defaultKind}><option value="website">Website</option><option value="ads">Advertising</option></select>
        </label>
        <button className="studio-button" disabled={busy}>Create project</button>
      </form>
    </section>
  );
}

function ItemForm({ item, busy, submit }: {
  item?: PortalItem; busy: boolean; submit: (event: FormEvent<HTMLFormElement>) => void;
}) {
  return (
    <form className={`${styles.form} mt-3`} onSubmit={submit} aria-label={item ? `Edit ${item.title}` : "Add a task"}>
      <label>Task name <input name="title" className={styles.field} defaultValue={item?.title} maxLength={150} required /></label>
      <label>Details <textarea name="detail" className={styles.field} defaultValue={item?.detail} maxLength={1600} /></label>
      <div className={styles.pair}>
        <label>Type <select name="kind" className={styles.field} defaultValue={item?.kind ?? "milestone"}>
          {itemKinds.map((kind) => <option key={kind} value={kind}>{itemLabels[kind]}</option>)}
        </select></label>
        <label>Status <select name="stage" className={styles.field} defaultValue={item?.stage ?? "kredance"}>
          {stages.map((stage) => <option key={stage} value={stage}>{stageLabels[stage]}</option>)}
        </select></label>
      </div>
      <div className={styles.pair}>
        <label>Due date <input name="due" type="date" className={styles.field} defaultValue={item?.due_on ?? ""} /></label>
        <label>Preview or deliverable link <input name="link" type="url" className={styles.field} defaultValue={item?.link_url ?? ""} maxLength={2048} /></label>
      </div>
      <button className="studio-button justify-self-start" disabled={busy}>Save task</button>
    </form>
  );
}
