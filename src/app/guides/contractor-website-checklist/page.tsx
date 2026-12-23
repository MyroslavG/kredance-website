import Link from "next/link";
import { guides } from "@/lib/guides";
import { createGuideMetadata, GuideArticle } from "../_components/guide-article";
import styles from "../guides.module.css";

const guide = guides[2];
export const metadata = createGuideMetadata(guide);

const contents = [
  { id: "services", title: "Services and service areas" },
  { id: "project-proof", title: "Project photos and proof" },
  { id: "quote-request", title: "Quote requests that work" },
  { id: "search", title: "Search visibility" },
  { id: "tracking", title: "How to measure enquiries" },
] as const;

export default function ContractorWebsiteChecklistPage() {
  return (
    <GuideArticle
      guide={guide}
      intro="A contractor's website helps homeowners decide whether you can take on their job and how to get a quote. Before you commission a redesign, check these five parts of the customer journey."
      takeaway="Start with a clear list of jobs, the areas you actually serve, and a quote request you can answer. Design, search visibility and advertising should support that journey."
      contents={contents}
      cta={{
        title: "Find out where your website could improve.",
        description: "We review your website's mobile experience, service information and quote request, then suggest three practical improvements.",
        href: "/websites-for-contractors#website-review",
        label: "Get a free website review",
        serviceHref: "/websites-for-contractors",
        serviceLabel: "Explore contractor websites",
      }}
    >
      <section id="services" className={styles.section}>
        <h2>1. Make your services and service area easy to find.</h2>
        <p>A homeowner in Toronto searching for bathroom plumbing has different needs from someone in Ottawa looking for emergency restoration. Give each visitor a clear service description, the towns you cover and a way to request the job. Keep emergency availability and service hours accurate.</p>
        <ul className={styles.checklist}>
          <li>List the specific jobs you accept, such as roof replacements, leaking pipes or kitchen renovations.</li>
          <li>Describe the places you actually serve, with any limits that affect travel or scheduling.</li>
          <li>Give visitors an idea of the first step, whether it is an estimate, inspection or call.</li>
        </ul>
        <div className={styles.example}><p className={styles.eyebrow}>Project example</p><p>Our <Link href="/portfolio/skyline-flow">Skyline Flow website project</Link> introduces residential and renovation plumbing services in Toronto and the GTA. The service information and request form help visitors describe what they need.</p></div>
      </section>

      <section id="project-proof" className={styles.section}>
        <h2>2. Show the work you want more of.</h2>
        <p>Choose recent projects relevant to the jobs you want to receive. Use photos you have permission to publish and describe the type of work, what the customer needed and the work you completed. Include relevant qualifications or testimonials where you can substantiate them.</p>
        <p>The <Link href="/portfolio/fidan-construction">Fidan Construction website</Link> is an example of organising services, projects and contact information for an Ottawa demolition and restoration business. The pages give a visitor a starting point for assessing whether its work fits their needs.</p>
      </section>

      <section id="quote-request" className={styles.section}>
        <h2>3. Make requesting a quote easy on a phone.</h2>
        <p>Open the website on a phone and try to contact the business. A useful request usually needs a name, a reliable way to reply, the type of job and the location. Allow optional details or a photo where that will help, and explain when the team will respond.</p>
        <ul className={styles.checklist}>
          <li>The main contact button is easy to find from a service page.</li>
          <li>Phone and email links work, and the form shows clear errors and confirmation.</li>
          <li>Someone receives and owns the request, and there is a way to find it again if a notification is missed.</li>
        </ul>
      </section>

      <section id="search" className={styles.section}>
        <h2>4. Help customers find the right service page.</h2>
        <p>Give important services their own descriptive titles and useful content. Link them from the homepage, relevant project pages and other services. Use your actual service areas in the copy where that information helps the customer decide if you can help.</p>
        <p>After launch, check Google Search Console for indexed pages, impressions, clicks and the terms customers use. A useful page answers a specific need. For example, a bathroom renovation page can explain the work you take on, photos from appropriate projects and how to arrange an estimate.</p>
      </section>

      <section id="tracking" className={styles.section}>
        <h2>5. Measure enquiries as well as traffic.</h2>
        <p>Track completed quote requests and keep a record of the enquiries that fit your services and location. If the team runs <Link href="/services/facebook-lead-generation">Facebook lead generation campaigns</Link> alongside the website, compare the source and quality of the enquiries so you can decide what to improve.</p>
        <p>Review the data with the person who answers requests. A relevant enquiry, a booked consultation and a paying customer are separate milestones. Each helps you understand where the next improvement belongs.</p>
        <p>For a more detailed launch plan, see our <Link href="/guides/website-enquiry-checklist">website enquiry checklist</Link> and <Link href="/guides/facebook-lead-handoff-checklist">Facebook campaign handoff checklist</Link>.</p>
        <p>Budgeting for the project? Our <Link href="/guides/website-cost-canada">Canadian website cost guide</Link> covers the build and ongoing expenses. Our <Link href="/guides/facebook-ads-cost-canada">Facebook Ads budget guide</Link> explains how to plan and measure advertising for a contracting business.</p>
        <p>See how other businesses approach enquiries in our <Link href="/guides/ontario-contractor-website-study">study of 40 Ontario contractor websites</Link>.</p>
        <p>Start with our <Link href="/guides/website-audit-tool">free interactive website audit</Link> to check your own website and identify which features need attention.</p>
      </section>
    </GuideArticle>
  );
}
