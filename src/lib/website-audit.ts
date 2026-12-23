export const websiteAuditChecks = [
  {
    id: "offer",
    label: "Clear offer",
    question: "Can someone tell what your business does in the first few seconds?",
    help: "Open your homepage. Look for the services or products you offer, who you help, and where you operate if location matters.",
    fix: "Rewrite the opening headline and service information so a new customer can quickly understand what you offer and who you can help.",
    verify: "Ask someone unfamiliar with your business to look at the homepage and explain what you offer in their own words.",
    priority: 4,
  },
  {
    id: "mobile",
    label: "Mobile experience",
    question: "Is your website easy to use on a phone?",
    help: "Try your menu, service pages and main contact action on a phone. Check that text is readable and buttons are easy to tap.",
    fix: "Improve the mobile layout, menu and button spacing. Test the complete customer journey on a small screen.",
    verify: "Open the site on a phone and try navigating from a service page to the main contact or booking action.",
    priority: 3,
  },
  {
    id: "action",
    label: "Clear next step",
    question: "Is there an obvious next step for someone who wants your service?",
    help: "Check whether people can easily find a quote request, booking, order or phone link on your homepage and important service pages.",
    fix: "Put a clear call to action on your homepage and relevant service pages. Choose wording that tells the customer what happens next.",
    verify: "Open your homepage and a service page as a new visitor. Check whether you can find the correct action without searching through the menu.",
    priority: 2,
  },
  {
    id: "delivery",
    label: "Enquiry delivery",
    question: "Have you tested that your main enquiry or booking process works?",
    help: "Complete a test on your own website. Confirm that the request arrives at the right person or system and that the customer sees a confirmation.",
    fix: "Repair broken quote forms, booking links or delivery failures first. Send a test request and confirm who receives it and follows up.",
    verify: "Submit a test request through your own website and check the confirmation, team notification and follow-up process.",
    priority: 1,
  },
  {
    id: "proof",
    label: "Trust and proof",
    question: "Can potential customers see credible examples of your work?",
    help: "Look for recent project examples, relevant genuine reviews, service details or other information that helps a customer make a decision.",
    fix: "Add relevant projects or genuine customer feedback that you have permission to publish. Explain what those examples demonstrate.",
    verify: "Review your most important service pages and check that each has proof relevant to the service a customer is considering.",
    priority: 6,
  },
  {
    id: "speed",
    label: "Page speed",
    question: "Do your important pages load comfortably on a mobile connection?",
    help: "Try several pages using mobile data and check for large images, slow-loading content or an interface that is unusable while loading.",
    fix: "Identify large images, unnecessary scripts or other loading bottlenecks. Optimise the important pages and retest them.",
    verify: "Test your homepage and main service pages on mobile data and use Google PageSpeed Insights to identify areas to investigate.",
    priority: 5,
  },
  {
    id: "search",
    label: "Search visibility",
    question: "Have you checked that Google can find your important pages?",
    help: "Use Google Search Console to check indexing for your homepage and service pages, and review whether their titles describe what you offer.",
    fix: "Set up Search Console, review page titles and indexing, and resolve issues affecting the discovery of important pages.",
    verify: "Inspect your homepage and main service URLs in Google Search Console and review their current indexing status.",
    priority: 7,
  },
  {
    id: "tracking",
    label: "Enquiry tracking",
    question: "Can you tell which website visits or campaigns generate enquiries?",
    help: "Check whether you record completed requests and their sources so you can connect your website and advertising efforts to actual enquiries.",
    fix: "Set up consent-aware conversion tracking for completed enquiries and keep a simple record of which requests become customers.",
    verify: "Review your analytics and enquiry records, then confirm with a controlled test that a completed request is counted correctly.",
    priority: 8,
  },
] as const;

type AuditCheck = (typeof websiteAuditChecks)[number];
export type AuditAnswer = "yes" | "needs-work" | "unsure";
export type WebsiteAuditAnswers = Partial<Record<AuditCheck["id"], AuditAnswer>>;

export function summarizeWebsiteAudit(answers: WebsiteAuditAnswers) {
  const ordered = [...websiteAuditChecks].sort((a, b) => a.priority - b.priority);
  const confirmed = ordered.filter((check) => answers[check.id] === "yes").length;
  const needsWork = ordered.filter((check) => answers[check.id] === "needs-work");
  const unsure = ordered.filter((check) => answers[check.id] === "unsure");

  return {
    total: ordered.length,
    confirmed,
    answered: confirmed + needsWork.length + unsure.length,
    needsWork,
    unsure,
  };
}
