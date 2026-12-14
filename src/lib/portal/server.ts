import { randomBytes } from "node:crypto";
import { UUID } from "@/lib/engagement/shared";
import { privateHeaders, requireOwner } from "@/lib/engagement/dashboard";
import { databaseRpc, hashValue, leadConfig } from "@/lib/leads/server";
import { InputError, readJson } from "@/lib/leads/validation";

const production = process.env.NODE_ENV === "production";
const cookieName = production ? "__Host-kredance-client" : "kredance-client";
export const dashboardPreviewIdentity = "dashboard-owner";

export function portalResponse(data: unknown, status = 200, cookie?: string) {
  return Response.json(data, {
    status,
    headers: { ...privateHeaders, ...(cookie ? { "Set-Cookie": cookie } : {}) },
  });
}
export function portalFailure(error: unknown) {
  return error instanceof InputError
    ? portalResponse({ error: error.message }, error.status)
    : portalResponse({ error: "The portal is temporarily unavailable. Please try again." }, 503);
}
export async function portalBody(request: Request) {
  const body = await readJson(request);
  if (!body || typeof body !== "object" || Array.isArray(body))
    throw new InputError("Invalid request.");
  return body as Record<string, unknown>;
}
export function portalUuid(value: unknown, field: string): string {
  if (typeof value !== "string" || !UUID.test(value)) throw new InputError(`Invalid ${field}.`);
  return value;
}
export function optionalUuid(value: unknown, field: string) {
  return value === null || value === undefined || value === "" ? null : portalUuid(value, field);
}
export function portalText(value: unknown, field: string, max: number, required = false) {
  if (typeof value !== "string" || value.trim().length > max || (required && !value.trim()))
    throw new InputError(`Enter a valid ${field}.`);
  return value.trim();
}
export function portalChoice<const T extends readonly string[]>(value: unknown, choices: T, field: string): T[number] {
  if (typeof value !== "string" || !choices.includes(value)) throw new InputError(`Invalid ${field}.`);
  return value;
}
export function portalLink(value: unknown) {
  const link = portalText(value ?? "", "link", 2048);
  if (!link) return null;
  try {
    const url = new URL(link);
    if (url.protocol === "https:" && !url.username && !url.password && url.href.length <= 2048)
      return url.href;
  } catch {
    // Give the same message for malformed or unsupported links.
  }
  throw new InputError("Enter a full HTTPS link.");
}
export function portalDate(value: unknown) {
  if (value === null || value === undefined || value === "") return null;
  if (typeof value === "string" && /^[1-9]\d{3}-\d{2}-\d{2}$/.test(value)) {
    const date = new Date(value + "T00:00:00Z");
    if (Number.isFinite(date.valueOf()) && date.toISOString().startsWith(value + "T")) return value;
  }
  throw new InputError("Enter a valid due date.");
}
export function portalRevision(value: unknown) {
  if (typeof value !== "number" || !Number.isInteger(value) || value < 0 || value >= 2147483647)
    throw new InputError("Refresh the project and try again.");
  return value;
}
export function portalEmail(value: unknown) {
  const email = portalText(value, "email address", 254, true).toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new InputError("Enter a valid email address.");
  return email;
}
export function portalRpc<T>(name: string, parameters: Record<string, unknown>) {
  return databaseRpc<T>(leadConfig(), name, parameters);
}
export function portalPreviewEmails() {
  return (process.env.PORTAL_OWNER_EMAILS ?? "").split(",").map((email) => email.trim().toLowerCase()).filter(Boolean);
}
function sessionDigest(token: string, preview = false) {
  const purpose = preview ? "client-portal-preview" : "client-portal-session";
  return hashValue(`${purpose}:${token}`, leadConfig().hashSecret);
}
function dashboardPreviewDigest(ownerHash: string, token: string) {
  return hashValue(`client-portal-dashboard-preview:${ownerHash}:${token}`, leadConfig().hashSecret);
}

export async function startDashboardPreview(request: Request) {
  const ownerHash = await requireOwner(request);
  const token = randomBytes(32).toString("base64url");
  await portalRpc("portal_preview_start_session", {
    p_session_hash: dashboardPreviewDigest(ownerHash, token),
    p_email: dashboardPreviewIdentity,
  });
  return portalSessionCookie(`owner.${token}`);
}

export async function portalSession(request: Request) {
  const token = request.headers.get("cookie")?.split(";").map((part) => part.trim())
    .find((part) => part.startsWith(cookieName + "="))?.slice(cookieName.length + 1);
  const match = /^(?:(preview|owner)\.)?([a-zA-Z0-9_-]{43})$/.exec(token ?? "");
  if (!match) throw new InputError("Please sign in.", 401);
  if (match[1] === "owner") {
    const ownerHash = await requireOwner(request);
    return { hash: dashboardPreviewDigest(ownerHash, match[2]), preview: true, dashboardPreview: true };
  }
  const preview = Boolean(match[1]);
  return { hash: sessionDigest(match[2], preview), preview, dashboardPreview: false };
}
export function portalSessionCookie(token = "") {
  return `${cookieName}=${token}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${token ? 8 * 3600 : 0}${production ? "; Secure" : ""}`;
}

async function authRequest(path: "otp" | "verify", body: Record<string, unknown>) {
  const key = process.env.SUPABASE_PUBLISHABLE_KEY?.trim();
  if (!key) throw new InputError("Client sign-in is not configured yet.", 503);
  return fetch(`${leadConfig().supabaseUrl}/auth/v1/${path}`, {
    method: "POST",
    headers: {
      apikey: key,
      "Content-Type": "application/json",
      ...(!key.startsWith("sb_publishable_") ? { Authorization: `Bearer ${key}` } : {}),
    },
    cache: "no-store",
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(8000),
  });
}

export async function requestPortalCode(email: string, ownerRequested = false) {
  // Keep public delivery responses uniform. The owner can see errors when inviting a client.
  if (!process.env.SUPABASE_PUBLISHABLE_KEY?.trim())
    throw new InputError("Client sign-in is not configured yet.", 503);
  const preview = !ownerRequested && portalPreviewEmails().includes(email);
  if (!preview && !(await portalRpc<boolean>("portal_can_sign_in", { p_email: email }))) return;
  const result = await authRequest("otp", { email, create_user: true }).catch((error: unknown) => {
    if (ownerRequested) throw error;
    return null;
  });
  if (!ownerRequested || !result) return;
  if (result.status === 429)
    throw new InputError("A code was requested recently. Please wait before trying again.", 429);
  if (!result.ok)
    throw new InputError("Sign-in emails are temporarily unavailable. Please try again later.", 503);
}

export async function verifyPortalCode(email: string, code: unknown) {
  const invalid = () => new InputError("That code is invalid or expired. Check the email address or request a new code.", 401);
  if (typeof code !== "string" || !/^\d{6,10}$/.test(code.trim())) throw invalid();
  const preview = portalPreviewEmails().includes(email);
  if (!preview && !(await portalRpc<boolean>("portal_can_sign_in", { p_email: email }))) throw invalid();
  const response = await authRequest("verify", { email, token: code.trim(), type: "email" });
  if (response.status >= 500) throw new InputError("Client sign-in is temporarily unavailable.", 503);
  if (!response.ok) throw invalid();
  const data = await response.json();
  if (typeof data.access_token !== "string" || typeof data.user?.email !== "string" || data.user.email.toLowerCase() !== email)
    throw invalid();

  const token = randomBytes(32).toString("base64url");
  if (preview) {
    await portalRpc("portal_preview_start_session", { p_session_hash: sessionDigest(token, true), p_email: email });
    return portalSessionCookie(`preview.${token}`);
  }
  const allowed = await portalRpc<boolean>("portal_start_session", {
    p_session_hash: sessionDigest(token), p_email: email,
  });
  if (!allowed) throw invalid();
  return portalSessionCookie(token);
}
