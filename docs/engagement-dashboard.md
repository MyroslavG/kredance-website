# Kredance engagement and lead workspace

Open https://www.kredance.com/dashboard/leads and sign in as **myroslav@kredance.com**.
The eight-digit code goes to the existing EmailJS Contact template's fixed notification inbox.
Codes expire in ten minutes, allow five attempts, and work once. Login emails are limited
to one per minute and five per hour. Sessions expire after eight hours; signing out revokes them.
The dashboard is excluded from search, visitor analytics, and Clarity.

## Daily use

1. Open overdue follow-ups. This queue includes all dates, regardless of reporting period.
2. Open each inquiry, reply using the email link, and set its status and next action.
3. Mark qualified inquiries and enter a deal value in CAD. Mark won/lost when decided.
4. Check notifications awaiting delivery/review. A saved inquiry remains available even when email fails.
   The existing manual email recovery process remains in `docs/lead-funnel.md`;
   no new retry schedule or booking verification was enabled.

Use **Add enquiry** for a referral, email, social message, phone call, or conversation
that expressed interest. Enter an email address or another contact method; no placeholder
email is needed. Choose when the enquiry arrived and the next action. Manual entries
appear in the same follow-up queue and outcome reports, labelled with their source.
Saving one does not send a message or create a website visit/conversion.

New enquiries receive a follow-up on the next Monday–Friday at the same Toronto local
time, including across daylight-saving changes. Holidays are not skipped automatically;
adjust the due date in the lead editor. Existing dates are preserved. The form and editor
display times in your browser's time zone.

**Export CSV** uses the selected report period, status, and search. Overdue exports use
all dates. It includes matching records beyond the 500-row screen limit, up to 10,000;
larger results ask you to narrow the filters instead of silently dropping records.
Dates in the file are UTC and deal values are estimates, not received payments. UTF-8
and quoted cells preserve names, commas, and multiline notes. Formula-like text gains
a leading apostrophe for spreadsheet viewing, so the export is not a raw database backup.
Treat downloaded files as private contact data. Spreadsheet applications can change
escaping when re-saving; import contact/detail columns as text when editing the CSV.

## Weekly review

- Compare campaign results by qualified inquiries and won value, not just page views.
- Look for form errors and service pages with interest but few inquiries.
- Review Clarity recordings/heatmaps for confusing interactions.
- Use Google Search Console for search queries, impressions, clicks, and indexing.
- Use the link builder for LinkedIn, email, or advertising campaigns. Labels must not contain personal data.

Reports show rolling 7/30/90-day periods. Visits are consenting browser-tab sessions with a
30-minute inactivity timeout, **not identified people**. Declined consent, blockers, and best-effort
network delivery reduce engagement counts. Saved leads include all successfully stored inquiries.
The event table contains independent action counts, not an ordered funnel. Traffic-source/service
event reports start at this deployment; the lead/campaign reports also include older saved leads.
Qualified/won/value totals use the inquiry's creation date and current status, not the closing date.
Lead lists cap at 500; summary totals cover the full selected period. Overdue lists show the oldest 500.
Test submissions tagged `utm_source=setup-test` are excluded. Reporting filters do not delete data.

## Configuration

- Existing Supabase and EmailJS server secrets are reused. No new secret is needed.
- `DASHBOARD_OWNER_EMAIL` optionally overrides the approved default owner. The Contact template's
  fixed recipient must belong to that owner. Changing this variable does not change EmailJS recipients.
- Clarity project `yz8ppr5607` is public configuration. `NEXT_PUBLIC_CLARITY_PROJECT_ID` can override it;
  an explicitly empty value disables Clarity. It loads only on kredance.com/www.kredance.com after consent.
- Clarity project settings use Strict masking. Inquiry forms also carry `data-clarity-mask`.
  No form values or private lead details are submitted as analytics properties.
- Vercel analytics/performance measurements and first-party visit events require analytics consent.
  Submission storage, abuse prevention, and inquiry source attribution remain operational without consent.
- Search Console verification is a public Google verification tag in the root metadata. Keep it in place.

## Deployment and security

Migration `20261017172347_engagement_dashboard.sql` is additive and compatible with the previous
contractor form. It adds private analytics/auth tables, lead-management fields, and restricted RPCs.
All tables have RLS enabled and deny `anon`/`authenticated` access. Only the server service role can
call the RPCs; dashboard reads and edits additionally require an unexpired hashed owner session.
Requests are bounded, mutations enforce same origin, cookies are HttpOnly/Secure/SameSite=Strict
in production, and private API responses use no-store. Codes and session tokens are stored as HMACs.

The migration tool returned an expired request-state error, so the tested SQL was applied through
the project's SQL editor in one transaction and recorded in `supabase_migrations.schema_migrations`.
No customer records were deleted. The paused database was restored before deployment.

For local verification, run `npm run preview:leads`. This uses an ephemeral PGlite database and
captures EmailJS messages locally, including sign-in codes; it never sends those emails. Run
`npm test`, `npm run build`, and `npm run check:seo` before deployment.

Migration `20261024185056_dashboard_manual_leads.sql` adds the manual-entry fields,
contact-method constraint, weekday default, and owner-protected create/export RPCs.
It does not rewrite existing leads or queue notifications. All new functions are invokers
with an empty search path; browser database roles cannot execute them.
The file version matches the migration recorded by Supabase on October 24. Production
transaction checks passed for manual entry, idempotent retries, filtered export, outcome
separation, and Toronto weekend/DST dates; the synthetic transaction was rolled back.
Security advisors reported no warnings/errors (the six intentional RLS-without-policy
informational notices continue to deny direct browser access).

For automated desktop/mobile checks, install Chromium with `npx playwright install chromium`
and run `npm run test:browser`. The suite starts the isolated preview itself; stop any
preview already using ports 3000/4317 first. Its fixed reset endpoint exists only in the
ephemeral fixture, never in the production app. CI runs the browser suite and retains
failure screenshots/traces for seven days. Tests use synthetic contacts and capture mail
locally; they cover all four public forms, retries, manual entry, editing, and CSV download.

## Client projects

Open **Clients** in the owner dashboard, or use **Start a client project** from
an enquiry. Choose a website or advertising template, add the client’s sign-in
email, and publish tasks and progress updates. Draft previews and customer
materials use HTTPS links. An approval request needs a preview link. Pausing a
client’s access takes effect on their next request.

Clients use /dashboard to request an email code or enter one you sent from the
owner dashboard. Add the client before sending access. Private pages and APIs
are excluded from visitor analytics and indexing. A sign-in session expires
after eight hours.

The dashboard opens an active project first. In **Analytics**, clients can
choose a range of complete reporting weeks and view the totals and trend.
When individual ad results have been published, the **Ad** selector shows
weekly figures for ads marked active. Project totals include historical
delivery. In **Weekly results** in the owner workspace,
use **Report for** to enter project totals or publish a separate ad report
using its Meta Ads Manager ID.

Under **Weekly results** in the owner workspace, publish verified figures for a
Monday–Sunday period. Website projects show sessions and enquiries. Advertising
projects show impressions, the selected result count (leads or messaging
conversations started), and CAD or USD spend. The portal calculates the enquiry
rate or cost per result when the required figures are available. Enter only
the numbers you can verify and add their source for context. Select the same
Monday to correct a report. Clients see published figures in **Overview** and
**Analytics**. Manual corrections take precedence over automated reports for the
same week.

### Automatic reporting

In **Clients**, select a project and open **Reporting settings**. An advertising
project needs its Meta ad account ID, the campaign IDs assigned to that client,
and the exact result action type to report. A website project needs its GA4
property ID, its exact site hostname, and the event that records an enquiry.
Save the mapping with weekly reporting off until the scope has been verified.
Once reporting is enabled, **Sync last week** runs an import for the most
recent completed Monday–Sunday period and shows any provider error in the
owner workspace.

Set `PORTAL_META_ACCESS_TOKEN` for a Meta system user whose app has `ads_read`
and whose ad accounts are assigned for reporting. Set
`PORTAL_META_GRAPH_VERSION` to the supported Marketing API version in use. For
GA4, enable the Analytics Data API, give the service account Viewer access to
the assigned properties, and set `PORTAL_GOOGLE_CLIENT_EMAIL` and
`PORTAL_GOOGLE_PRIVATE_KEY` as server-only environment variables. Use the
hosting environment to store these secrets.

Reports can be imported manually from the owner workspace. Failed imports
preserve published results. Pausing a website project also pauses its client
task submissions and reporting imports. Verify the first import against the
source dashboard before sharing the portal with clients.

Before activating the portal on production, apply the client portal migrations
and add the server environment variable `SUPABASE_PUBLISHABLE_KEY`. Configure
Supabase Auth with an SMTP provider that can deliver to client addresses. In
the **Confirm sign up** and **Magic Link** templates, include `{{ .Token }}` as
the sign-in code and link to https://www.kredance.com/dashboard for code entry.
Email sign-in, account creation, and email confirmation must be enabled in
Supabase Auth for first-time login by an owner-added email. Portal access is
checked against the client records independently of Supabase Auth.

To see a client dashboard with the existing owner sign-in, open **Clients**
from **/dashboard/leads** and choose **Preview client dashboards**. Choose a
client from the picker and select **View as client**. This preview uses your
active owner session and works before client email delivery is configured.

For optional owner email-code access directly at **/dashboard**, set the server-only
`PORTAL_OWNER_EMAILS` variable to the comma-separated owner email addresses.
Each address uses the same Supabase Auth email-code form as clients. Verified
owners can select any client and project without assigning their email to a
client record. **View as client** hides the owner controls and keeps client
actions read-only. Removing an address from the allowlist blocks its next
preview request. This is separate from the EmailJS sign-in for **/dashboard/leads**.

For a synthetic demo, run
`PORTAL_PREVIEW_DEMO=1 TEST_PREVIEW_PORT=3001 npm run preview:leads`. At
http://127.0.0.1:3001/dashboard, request a code for `client@example.com` and
enter `123456`. This fixture uses a temporary database, simulates email, and
seeds two projects with labeled sample results.

For a private local account-preparation preview, set
`PORTAL_PREVIEW_CLIENTS_FILE` to a workspace JSON file with the client names
and project titles, kinds, and pause statuses. Prepared profiles start with
client access off. An owner can add the confirmed email later and enable access
separately.
