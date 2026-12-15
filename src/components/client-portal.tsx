"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import type { PortalItem, PortalSnapshot } from "@/lib/portal/shared";
import { portalFetch, portalErrorMessage, PortalApiError } from "@/lib/portal/api";
import { PortalError } from "./portal-content";
import { PortalWorkspace } from "./portal-workspace";
import styles from "./client-portal.module.css";

const endpoint = "/api/clients";

export function ClientPortal() {
  const [snapshot, setSnapshot] = useState<PortalSnapshot | null>(null);
  const [auth, setAuth] = useState<"loading" | "email" | "code" | "ready">("loading");
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const project = snapshot?.project;

  useEffect(() => {
    const request = new AbortController();
    portalFetch<PortalSnapshot>(endpoint, undefined, request.signal)
      .then((data) => { setSnapshot(data); setAuth("ready"); })
      .catch((error: unknown) => {
        if (request.signal.aborted) return;
        if (!(error instanceof PortalApiError && error.status === 401)) setError(portalErrorMessage(error));
        setAuth("email");
      });
    return () => request.abort();
  }, []);

  async function run(action: () => Promise<void>) {
    setBusy(true);
    setError("");
    setNotice("");
    try { await action(); }
    catch (error) {
      if (auth === "ready" && error instanceof PortalApiError && error.status === 401) {
        setSnapshot(null);
        setAuth("email");
      }
      setError(portalErrorMessage(error));
    } finally { setBusy(false); }
  }
  async function refresh(selection?: { project: string } | { client: string }) {
    const url = selection ? endpoint + "?" + new URLSearchParams(selection) : endpoint;
    setSnapshot(await portalFetch<PortalSnapshot>(url));
    setAuth("ready");
  }
  function signIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    void run(async () => {
      if (auth === "code") {
        await portalFetch(endpoint, { action: "verify_code", email, code: form.get("code") });
        await refresh();
        window.scrollTo({ top: 0, behavior: "instant" });
      } else {
        await portalFetch(endpoint, { action: "request_code", email });
        setAuth("code");
        setNotice("If this email has portal access, you’ll receive a sign-in code by email.");
      }
    });
  }
  function respond(item: PortalItem, event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const submitter = (event.nativeEvent as SubmitEvent).submitter;
    const form = new FormData(event.currentTarget, submitter);
    void run(async () => {
      await portalFetch(endpoint, {
        action: "respond", item: item.id, revision: item.revision,
        response: form.get("response") ?? (item.kind === "review" ? "request_changes" : "submit"),
        note: form.get("note"), link: form.get("link"),
      });
      await refresh(project ? { project: project.id } : undefined);
      setNotice("Your response was saved.");
    });
  }

  return (
    <section className={styles.page} data-workspace={auth === "ready" && snapshot ? "" : undefined} data-clarity-mask="true">
      <div className="studio-container">
        {auth !== "ready" ? (
          <div className={styles.signIn}>
            <div className={`studio-glass ${styles.card}`}>
              <h1>Client portal</h1>
              <p className={styles.muted}>See what’s moving, what’s ready, and what we need from you.</p>
              <PortalError error={error} />
              {notice && <p className={styles.notice} role="status">{notice}</p>}
              {auth === "loading" ? <p className={styles.empty} role="status">Checking your session…</p> : (
                <form className={styles.form} onSubmit={signIn}>
                  <label>
                    {auth === "code" ? "Email address" : "Your invited email"}
                    <input type="email" value={email} onChange={(event) => setEmail(event.target.value)} className={styles.field} required autoComplete="email" maxLength={254} />
                  </label>
                  {auth === "code" && (
                    <label>
                      Sign-in code
                      <input name="code" className={styles.field} required inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6,10}" maxLength={10} />
                    </label>
                  )}
                  <button className="studio-button" disabled={busy}>{auth === "code" ? "Sign in" : "Send sign-in code"}</button>
                  {auth === "code" && <button type="button" disabled={busy} className={styles.link} onClick={() => { setAuth("email"); setNotice(""); setError(""); }}>Use a different email or request a new code</button>}
                  {auth === "email" && <button type="button" disabled={busy} className={styles.link} onClick={() => { setAuth("code"); setNotice(""); setError(""); }}>I already have a code</button>}
                </form>
              )}
              <p className="mt-5 text-sm">Need access? <Link className={styles.link} href="/contact">Contact Kredance</Link>.</p>
            </div>
          </div>
        ) : snapshot && (
          <PortalWorkspace
            snapshot={snapshot}
            busy={busy}
            error={error}
            notice={notice}
            select={(id) => void run(() => refresh({ project: id }))}
            selectClient={snapshot.preview ? (id) => void run(() => refresh({ client: id })) : undefined}
            signOut={() => void run(async () => {
              await portalFetch(endpoint, { action: "logout" });
              setSnapshot(null);
              setAuth("email");
              setEmail("");
            })}
            respond={snapshot.preview ? undefined : respond}
          />
        )}
      </div>
    </section>
  );
}
