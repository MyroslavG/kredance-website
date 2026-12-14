export const projectKinds = ["website", "ads"] as const;
export const itemKinds = ["materials", "review", "milestone"] as const;
export const stages = ["client", "kredance", "done"] as const;
export const responses = ["submit", "approve", "request_changes"] as const;
export const projectLabels = { website: "Website", ads: "Advertising" };
export const stageLabels = {
  client: "Needs your input",
  kredance: "Kredance is working on",
  done: "Completed",
} as const;
export const itemLabels = { materials: "Materials request", review: "Approval", milestone: "Milestone" };

export type ProjectKind = typeof projectKinds[number];
export type ItemKind = typeof itemKinds[number];
export type Stage = typeof stages[number];
export type PortalItem = {
  id: string;
  title: string;
  detail: string;
  kind: ItemKind;
  stage: Stage;
  due_on: string | null;
  link_url: string | null;
  client_note: string | null;
  client_link: string | null;
  revision: number;
};
type ProjectSummary = { id: string; title: string; kind: ProjectKind; client_name: string; paused?: boolean };
export type Project = ProjectSummary & {
  client_id: string;
  items: PortalItem[];
  updates: { id: string; message: string; actor: "client" | "kredance"; created_at: string }[];
  reports?: WeeklyResult[];
  ad_reports?: AdWeeklyResult[];
};
export type WeeklyResult = {
  week_start: string;
  traffic: number | null;
  leads: number | null;
  spend_cents: number | null;
  source: string | null;
  currency?: ReportingCurrency;
  origin?: "manual" | "ga4" | "meta";
  result_metric?: ResultMetric;
};
export const resultMetrics = ["leads", "messaging_conversations"] as const;
export type ResultMetric = typeof resultMetrics[number];
export type AdWeeklyResult = WeeklyResult & {
  ad_id: string;
  ad_name: string;
  campaign_name: string | null;
  ad_active: boolean;
};
export const metaConversationEvent = "onsite_conversion.messaging_conversation_started_7d";
export const reportingCurrencies = ["CAD", "USD"] as const;
export type ReportingCurrency = typeof reportingCurrencies[number];

export type ReportingSource = {
  project_id: string;
  account_id: string;
  hostname: string | null;
  campaigns: string[];
  event_name: string;
  enabled: boolean;
  revision: number;
  last_sync_at: string | null;
  last_error: string | null;
};

export function resultLabels(kind: ProjectKind, metric: ResultMetric = "leads") {
  if (kind === "website") return { traffic: "Website sessions", leads: "Website enquiries", cost: "" };
  return metric === "messaging_conversations"
    ? { traffic: "Ad impressions", leads: "Messaging conversations started", cost: "Cost per conversation" }
    : { traffic: "Ad impressions", leads: "Ad leads", cost: "Cost per lead" };
}
export type PortalSnapshot = {
  projects: ProjectSummary[];
  project: Project | null;
  preview?: { clientId: string | null; clients: { id: string; name: string }[] };
};
export type OwnerSnapshot = PortalSnapshot & {
  clients: { id: string; name: string; email: string | null; enabled: boolean }[];
  reporting?: ReportingSource | null;
  lead: { id: string; name: string; business_name: string; email: string; service: string } | null;
};

type TemplateItem = { title: string; detail: string; kind: ItemKind; stage: Stage };
export const projectTemplates: Record<ProjectKind, TemplateItem[]> = {
  website: [
    { title: "Share your logo and photos", detail: "Add a shared folder link for your logo, project photos, and any existing brand assets.", kind: "materials", stage: "client" },
    { title: "Confirm your services and contact details", detail: "Share the services, service areas, and contact details you want on the site.", kind: "materials", stage: "client" },
    { title: "Review the homepage draft", detail: "Kredance will add a preview link here when the draft is ready.", kind: "review", stage: "kredance" },
    { title: "Launch the website", detail: "Kredance will add the live link after launch and form testing.", kind: "milestone", stage: "kredance" },
  ],
  ads: [
    { title: "Share business and advertising access", detail: "Invite Kredance through your advertising platform and confirm access here. Keep your password private.", kind: "materials", stage: "client" },
    { title: "Confirm the services and locations to promote", detail: "Share the services, target areas, and any project photos you want to use.", kind: "materials", stage: "client" },
    { title: "Review the ads and budget", detail: "Kredance will add campaign details here when they’re ready for approval.", kind: "review", stage: "kredance" },
    { title: "Launch the campaign", detail: "Kredance will post a launch update after testing where enquiries arrive.", kind: "milestone", stage: "kredance" },
  ],
};

export function isPrivateWorkspacePath(path: string) {
  return path === "/dashboard" || path.startsWith("/dashboard/")
    || path === "/clients" || path.startsWith("/clients/");
}
