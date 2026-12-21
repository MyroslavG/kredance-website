import Link from "next/link";
import { guides } from "@/lib/guides";
import { createGuideMetadata, GuideArticle } from "../_components/guide-article";
import styles from "../guides.module.css";

const guide = guides[3];
export const metadata = createGuideMetadata(guide);

const contents = [
  { id: "website-design-cost", title: "Website design costs in CAD" },
  { id: "scope", title: "What changes the price?" },
  { id: "maintenance", title: "Hosting and ongoing maintenance" },
  { id: "first-year", title: "First-year budget example" },
  { id: "compare-quotes", title: "What to ask before signing" },
  { id: "redesign", title: "Should you rebuild your website?" },
] as const;

export default function WebsiteCostCanadaPage() {
  return (
    <GuideArticle
      guide={guide}
      intro="If you own a small business in Canada, you can spend a few hundred dollars on a simple website or several thousand on a custom build. Here’s what to budget for design, development, hosting and the work that keeps your website useful after launch."
      takeaway="For an initial budget, allow roughly $500–$1,500 CAD for a simple one-page or template-based site, $1,500–$5,000 for a professional small-business website, and $5,000 or more for a complex build. These are illustrative planning ranges before tax, based on selected Canadian providers’ published prices. Kredance quotes each project individually."
      contents={contents}
      cta={{
        title: "Let’s work out what your website needs.",
        description: "Tell us about your business, current website and how you want customers to get in touch. We can review the scope and prepare an estimate for the work.",
        href: "/contact?service=website-development#inquiry-form",
        label: "Request a website quote",
        serviceHref: "/services/website-development",
        serviceLabel: "Explore website design",
      }}
    >
      <section id="website-design-cost" className={styles.section}>
        <h2>Website design costs for a small business in Canada</h2>
        <p>Use these one-time build budgets to start comparing quotes. Pages, content, functionality and support vary between providers, so check exactly what each proposal includes.</p>
        <div className={styles.brief}><dl>
          <dt>$500–$1,500</dt><dd><strong>Simple website.</strong> A one-page site or a small template-based site, with your existing brand, content, contact details and a basic enquiry form.</dd>
          <dt>$1,500–$5,000</dt><dd><strong>Professional business website.</strong> A tailored design with home, about, service and contact pages, mobile layouts, a quote request form and basic on-page search setup.</dd>
          <dt>$5,000+</dt><dd><strong>Custom or more complex website.</strong> Online stores, large service catalogues, multilingual content, custom booking, client accounts or integrations with existing business systems.</dd>
        </dl></div>
        <p>For context, one Canadian studio publishes bundles that include one-page and five-page websites starting at $549 and $999 CAD, respectively. Another agency estimates small-business builds at $1,000–$5,000. These examples come from individual providers, and prices vary with the scope. <a href="https://unikframe.com/blog/website-cost-canada/">Unikframe pricing example</a>, <a href="https://www.aretesoftware.ca/website-design-cost-canada-price-guide/">Arete Software cost guide</a> and <a href="https://clariodesign.com/blog/small-business-website-cost-2026">ClarioDesign cost guide</a> (reviewed December 2026).</p>
        <p>Building the site yourself can reduce initial spend if you have time to write the content, configure the domain and test the website. Check the platform’s renewal price, especially when the subscription is billed in US dollars.</p>
        <p>Looking for a quote for your business? <Link href="/contact?service=website-development#inquiry-form">Tell us about the website you need.</Link></p>
      </section>

      <section id="scope" className={styles.section}>
        <h2>What affects the cost of a business website?</h2>
        <ul>
          <li><strong>Pages and content.</strong> Some businesses need a homepage, three service pages and a contact page. Others need separate pages for locations, products or projects, with writing and photography for each.</li>
          <li><strong>Design.</strong> A ready-made layout takes less design time than developing a visual identity and tailored layouts for your business.</li>
          <li><strong>Functionality.</strong> Booking calendars, quote calculators, customer accounts, online payments and integrations require extra setup and testing.</li>
          <li><strong>Search and tracking.</strong> Agree on page titles, search-friendly structure, sitemap setup and completed-enquiry tracking. Ongoing SEO research and content can be a separate scope.</li>
        </ul>
        <div className={styles.example}>
          <h3>Example scope for a service business</h3>
          <p>A Toronto plumber might need individual pages for plumbing repairs, renovations and other services, a gallery of completed work, service-area information and a mobile quote form. Our <Link href="/portfolio/skyline-flow">Skyline Flow website project</Link> illustrates how these components can be organised. See the <Link href="/guides/contractor-website-checklist">contractor website checklist</Link> before deciding what to include.</p>
        </div>
      </section>

      <section id="maintenance" className={styles.section}>
        <h2>How much does a website cost per year?</h2>
        <p>Ask whether your quote includes the first year of hosting and the cost of renewing it. Your domain is the address people visit, and hosting keeps the website available. An all-in-one platform may bundle hosting, editing tools and some maintenance.</p>
        <ul>
          <li><strong>Domain renewal.</strong> Allow a recurring annual fee. Check the price after any introductory discount and whether you control the domain registration.</li>
          <li><strong>Hosting or platform plan.</strong> Check the monthly or annual charge, included bandwidth, backups and support.</li>
          <li><strong>Website maintenance.</strong> Decide who handles security updates, fixes, form tests and small content changes. A site with bookings or payments may need more frequent checks.</li>
          <li><strong>Optional services.</strong> Budget separately for business email, paid plugins, new content, SEO, advertising management and advertising spend where required.</li>
        </ul>
      </section>

      <section id="first-year" className={styles.section}>
        <h2>A sample first-year website budget</h2>
        <p>Here is an illustrative estimate for a service business that commissions a five-page website, hosts it separately and wants ongoing help with minor updates. Each amount is a budgeting assumption in Canadian dollars.</p>
        <div className={styles.brief}><dl>
          <dt>Design and build</dt><dd>$2,000 one time</dd>
          <dt>Domain</dt><dd>$40 per year</dd>
          <dt>Hosting</dt><dd>$20 per month × 12 = $240</dd>
          <dt>Maintenance</dt><dd>$75 per month × 12 = $900</dd>
          <dt>First year</dt><dd><strong>$3,180 CAD before applicable tax</strong></dd>
          <dt>Later years</dt><dd>$1,180 per year if the recurring costs stay the same, plus any additional work.</dd>
        </dl></div>
        <p>Confirm the proposed fees, currency and taxes with your provider. Ask which changes are included in maintenance and how extra pages or features are priced.</p>
      </section>

      <section id="compare-quotes" className={styles.section}>
        <h2>Questions to ask when comparing website quotes</h2>
        <ul className={styles.checklist}>
          <li>Which pages, revisions, content and integrations are included?</li>
          <li>Who owns the domain, website files, content and analytics accounts?</li>
          <li>Can I edit the site myself, and will I receive instructions?</li>
          <li>Will the agency test mobile layouts, quote requests and the delivery of enquiries before launch?</li>
          <li>What will renew next year? Who handles updates, recovery and support, and at what price?</li>
        </ul>
        <p>A clear proposal makes it easier to compare the whole project and plan for the next year. Our <Link href="/guides/website-enquiry-checklist">website enquiry checklist</Link> can help you put together the brief for those conversations.</p>
      </section>

      <section id="redesign" className={styles.section}>
        <h2>Should you rebuild an existing website?</h2>
        <p>Sometimes a few changes to service pages, project photos or an enquiry form are enough to make an existing website more useful. Review your mobile experience and Google Search Console data first, then prioritise the issues that affect customers. If your website is difficult to update, slow to load or missing important features, a rebuild may make more sense.</p>
        <p>Once customers can easily see what you offer and contact your team, work out how to attract more of them. If you also plan to run Facebook or Instagram campaigns, our <Link href="/guides/facebook-ads-cost-canada">Facebook Ads cost guide</Link> explains how to budget for advertising separately.</p>
      </section>
    </GuideArticle>
  );
}
