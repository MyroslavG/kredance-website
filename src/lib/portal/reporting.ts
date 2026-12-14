import { sign } from "node:crypto";
import { reportingCurrencies, type ProjectKind, type ReportingCurrency, type ReportingSource } from "./shared";

type Source = ReportingSource & { kind: ProjectKind };
type Metrics = { traffic: number; leads: number; spend: number | null; currency: ReportingCurrency };
type Period = { start: string; end: string };
type Env = Readonly<Record<string, string | undefined>>;

export class ReportingError extends Error {}

export function lastClosedWeek(now = new Date()): Period {
  const today = new Date(now.toLocaleDateString("sv-SE", { timeZone: "America/Toronto" }) + "T00:00:00Z");
  today.setUTCDate(today.getUTCDate() - (today.getUTCDay() + 6) % 7 - 7);
  const start = today.toISOString().slice(0, 10);
  today.setUTCDate(today.getUTCDate() + 6);
  return { start, end: today.toISOString().slice(0, 10) };
}

function quantity(value: unknown, cents = false) {
  const pattern = cents ? /^\d+(?:\.\d{1,2})?$/ : /^\d+$/;
  const parsed = typeof value === "string" && pattern.test(value) ? Math.round(Number(value) * (cents ? 100 : 1)) : NaN;
  if (!Number.isSafeInteger(parsed) || parsed > 2_147_483_647) throw new ReportingError("The provider returned a number this report cannot use.");
  return parsed;
}

async function readJson<T>(fetcher: typeof fetch, url: string | URL, init: RequestInit) {
  const response = await fetcher(url, { ...init, redirect: "error", cache: "no-store", signal: AbortSignal.timeout(8000) });
  if (response.status === 401 || response.status === 403) throw new ReportingError("Check reporting credentials and account access.");
  if (!response.ok) throw new ReportingError("The provider declined the report. Check the account and reporting settings.");
  return await response.json() as T;
}

const tokenUrl = "https://oauth2.googleapis.com/token";
async function googleToken(env: Env, fetcher: typeof fetch) {
  if (!env.PORTAL_GOOGLE_CLIENT_EMAIL || !env.PORTAL_GOOGLE_PRIVATE_KEY) throw new ReportingError("Google Analytics credentials are missing.");
  const now = Math.floor(Date.now() / 1000);
  const encode = (value: unknown) => Buffer.from(JSON.stringify(value)).toString("base64url");
  const payload = encode({
    iss: env.PORTAL_GOOGLE_CLIENT_EMAIL,
    scope: "https://www.googleapis.com/auth/analytics.readonly",
    aud: tokenUrl,
    iat: now,
    exp: now + 3600,
  });
  const unsigned = encode({ alg: "RS256", typ: "JWT" }) + "." + payload;
  const signature = sign("RSA-SHA256", Buffer.from(unsigned), env.PORTAL_GOOGLE_PRIVATE_KEY.replaceAll("\\n", "\n")).toString("base64url");
  const token = await readJson<{ access_token?: string }>(fetcher, tokenUrl, {
    method: "POST", body: new URLSearchParams({ grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer", assertion: unsigned + "." + signature }),
  });
  if (!token.access_token) throw new ReportingError("Google Analytics did not issue an access token.");
  return token.access_token;
}

type GoogleReport = {
  rowCount?: number;
  rows?: { metricValues?: { value?: string }[] }[];
  metadata?: { subjectToThresholding?: boolean; dataLossFromOtherRow?: boolean; samplingMetadatas?: unknown[] };
};
function googleTotal(report: GoogleReport) {
  const metadata = report.metadata;
  if (metadata?.subjectToThresholding || metadata?.dataLossFromOtherRow || metadata?.samplingMetadatas?.length) {
    throw new ReportingError("Google Analytics returned a limited report. Review this week in Google Analytics.");
  }
  if (!report.rows?.length && (report.rowCount ?? 0) === 0) return 0;
  if (report.rows?.length !== 1 || report.rowCount !== 1) throw new ReportingError("Google Analytics returned an incomplete report.");
  return quantity(report.rows[0].metricValues?.[0]?.value);
}

async function googleResults(source: Source, period: Period, env: Env, fetcher: typeof fetch): Promise<Metrics> {
  if (!source.hostname) throw new ReportingError("Set the client’s website hostname.");
  const token = await googleToken(env, fetcher);
  const exact = (fieldName: string, value: string) => ({ filter: { fieldName, stringFilter: { matchType: "EXACT", value, caseSensitive: true } } });
  const host = exact("hostName", source.hostname);
  const dateRanges = [{ startDate: period.start, endDate: period.end }];
  const data = await readJson<{ reports?: GoogleReport[] }>(fetcher, `https://analyticsdata.googleapis.com/v1beta/properties/${source.account_id}:batchRunReports`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      requests: [
        { dateRanges, metrics: [{ name: "sessions" }], dimensionFilter: host },
        { dateRanges, metrics: [{ name: "eventCount" }], dimensionFilter: { andGroup: { expressions: [host, exact("eventName", source.event_name)] } } },
      ],
    }),
  });
  if (data.reports?.length !== 2) throw new ReportingError("Google Analytics returned an incomplete report.");
  return { traffic: googleTotal(data.reports[0]), leads: googleTotal(data.reports[1]), spend: null, currency: "CAD" };
}

type MetaRow = {
  account_id?: string;
  campaign_id?: string;
  account_currency?: string;
  impressions?: string;
  spend?: string;
  actions?: { action_type?: string; value?: string }[];
};

async function metaResults(source: Source, period: Period, env: Env, fetcher: typeof fetch): Promise<Metrics> {
  const token = env.PORTAL_META_ACCESS_TOKEN?.trim();
  const version = env.PORTAL_META_GRAPH_VERSION?.trim();
  if (!token || !version || !/^v\d+\.\d+$/.test(version)) throw new ReportingError("Meta Ads reporting credentials or API version are missing.");
  if (!source.campaigns.length || source.campaigns.some((id) => !/^\d{1,24}$/.test(id))) {
    throw new ReportingError("Assign campaigns before syncing Meta Ads.");
  }
  const root = `https://graph.facebook.com/${version}/`;
  const request = { headers: { Authorization: `Bearer ${token}` } };
  const campaignUrl = new URL(root);
  campaignUrl.search = new URLSearchParams({ ids: source.campaigns.join(","), fields: "id,account_id" }).toString();
  const campaigns = await readJson<Record<string, { id?: string; account_id?: string }>>(fetcher, campaignUrl, request);
  if (source.campaigns.some((id) => campaigns[id]?.id !== id || campaigns[id]?.account_id !== source.account_id)) {
    throw new ReportingError("A selected campaign does not belong to the configured ad account.");
  }

  const url = new URL(`act_${source.account_id}/insights`, root);
  url.search = new URLSearchParams({
    level: "campaign",
    limit: "100",
    time_range: JSON.stringify({ since: period.start, until: period.end }),
    filtering: JSON.stringify([{ field: "campaign.id", operator: "IN", value: source.campaigns }]),
    use_unified_attribution_setting: "true",
    fields: "account_id,campaign_id,account_currency,impressions,spend,actions",
  }).toString();
  const result = await readJson<{ data?: MetaRow[]; paging?: { next?: string } }>(fetcher, url, request);
  if (!Array.isArray(result.data) || result.paging?.next) throw new ReportingError("Meta Ads returned an incomplete report.");
  if (!result.data.length) throw new ReportingError("Meta Ads returned no campaign rows for this week.");
  const currency = result.data[0].account_currency as ReportingCurrency;
  if (!reportingCurrencies.includes(currency) || result.data.some((row) => row.account_currency !== currency)) {
    throw new ReportingError("These Meta Ads reports require a CAD or USD ad account.");
  }
  const tracked = new Set<string>();
  let traffic = 0;
  let leads = 0;
  let spend = 0;
  for (const row of result.data) {
    if (!row.campaign_id || !source.campaigns.includes(row.campaign_id) || tracked.has(row.campaign_id) || row.account_id !== source.account_id) {
      throw new ReportingError("Meta Ads returned unexpected campaign data.");
    }
    tracked.add(row.campaign_id);
    traffic += quantity(row.impressions);
    spend += quantity(row.spend, true);
    const actions = row.actions?.filter((item) => item.action_type === source.event_name) ?? [];
    if (actions.length > 1) throw new ReportingError("Meta Ads returned more than one result for the configured action.");
    if (actions.length) leads += quantity(actions[0].value);
  }
  return { traffic: quantity(String(traffic)), leads: quantity(String(leads)), spend: quantity(String(spend)), currency };
}

export function fetchWeeklyResults(source: Source, period: Period, env: Env = process.env, fetcher = fetch) {
  if (!/^\d{1,24}$/.test(source.account_id)) throw new ReportingError("Set a valid reporting account ID.");
  return source.kind === "ads" ? metaResults(source, period, env, fetcher) : googleResults(source, period, env, fetcher);
}
