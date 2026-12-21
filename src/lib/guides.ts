// Keep the public guide catalog small: analytics imports its known route list.
export const guides = [
  {
    slug: "website-enquiry-checklist",
    path: "/guides/website-enquiry-checklist",
    title: "Plan a website that turns visitors into enquiries",
    description: "A practical website planning guide: clarify your offer, choose useful proof, simplify the enquiry form, and test the journey before launch.",
    category: "Websites",
    summary: "Turn a loose website brief into a clear offer, useful proof, and a next step your visitors can actually take.",
    outcome: "Leave with a one-page website brief.",
    published: "2026-10-21",
  },
  {
    slug: "facebook-lead-handoff-checklist",
    path: "/guides/facebook-lead-handoff-checklist",
    title: "From Facebook ad to enquiry: a handoff checklist",
    description: "Plan the journey from Facebook creative to a useful enquiry and a clear team handoff, with a checklist based on our roofing lead-generation project.",
    category: "Advertising",
    summary: "Connect the promise in your ad to the questions in your form and the person who will follow up.",
    outcome: "Leave with a campaign handoff checklist.",
    published: "2026-10-21",
  },
  {
    slug: "contractor-website-checklist",
    path: "/guides/contractor-website-checklist",
    title: "Contractor website design: an Ontario business checklist",
    description: "Plan a contractor website with clear service areas, project photos, mobile quote requests, search visibility and enquiry tracking. Examples from Toronto and Ottawa projects.",
    category: "Websites",
    summary: "A practical checklist for plumbers, roofers, HVAC teams and construction businesses planning a website that attracts the right enquiries.",
    outcome: "Leave with a checklist for your next website.",
    published: "2026-12-21",
  },
] as const;

export type Guide = (typeof guides)[number];
