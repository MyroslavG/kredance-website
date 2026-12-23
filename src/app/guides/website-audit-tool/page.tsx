import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { BreadcrumbJsonLd } from "@/components/breadcrumb-json-ld";
import { WebsiteAudit } from "@/components/website-audit";
import { guides } from "@/lib/guides";
import { siteConfig } from "@/lib/site";
import { createGuideMetadata } from "../_components/guide-article";
import styles from "../guides.module.css";
import toolStyles from "./page.module.css";

const guide = guides.find(({ slug }) => slug === "website-audit-tool")!;
export const metadata = createGuideMetadata(guide);

export default function WebsiteAuditToolPage() {
  const schema = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: guide.title,
    url: `${siteConfig.url}${guide.path}`,
    description: guide.description,
    applicationCategory: "BusinessApplication",
    operatingSystem: "Any",
    offers: { "@type": "Offer", price: 0, priceCurrency: "CAD" },
    publisher: { "@id": `${siteConfig.url}/#organization` },
  };

  return (
    <article className={styles.page}>
      <BreadcrumbJsonLd sectionName="Guides" sectionPath="/guides" currentName={guide.title} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }} />
      <header className={styles.articleHero}>
        <div className={styles.container}>
          <Link href="/guides" className={styles.backLink}><ArrowLeft size={15} aria-hidden="true" /> All guides</Link>
          <h1>{guide.title}</h1>
          <p className={styles.articleIntro}>How easy is it for a new customer to use your website and get in touch? Check eight practical features and leave with an action plan for your business.</p>
          <p className={toolStyles.headerNote}>Free self-assessment · About 3 minutes · No sign-up</p>
        </div>
      </header>
      <section id="audit" className={`${styles.container} ${toolStyles.auditSection}`} aria-label="Interactive website audit">
        <WebsiteAudit />
      </section>
      <div className={`${styles.container} ${toolStyles.details}`}>
        <section className={styles.section}>
          <h2>How this audit works</h2>
          <p>Open your own website in another tab or on your phone, and answer each question after checking the relevant feature. The tool is a guided self-assessment. Your answers determine the results, which stay in the browser unless you choose to share them.</p>
          <p>Prioritise issues that prevent a customer from finding a service, using the site on a phone or completing an enquiry. For items you are unsure about, the tool suggests how to verify them. Your results are a planning checklist, and do not measure technical performance, rankings or conversion rates automatically.</p>
        </section>
        <section className={styles.section}>
          <h2>Why check the enquiry journey?</h2>
          <p>In our <Link href="/guides/ontario-contractor-website-study">December 2026 study of 40 Ontario contractor websites</Link>, just 19 homepages had both a detectable telephone link and an explicit quote or booking action. Our sample measured features in returned HTML. Checking your own site directly can help you understand what a real visitor experiences.</p>
          <p>Explore the <Link href="/guides/website-enquiry-checklist">website enquiry planning guide</Link> for further detail on your content, forms and customer journey, or see our <Link href="/ottawa-website-design">website design services in Ottawa</Link>.</p>
        </section>
        <div className={styles.articleCta}>
          <h2>Get a personal review from Kredance.</h2>
          <p>Share your website and tell us what you would like to improve. We’ll check the experience and send three practical recommendations within one business day.</p>
          <div className={styles.actions}>
            <Link href="/contact?service=website-development&intent=review#inquiry-form" className={styles.primaryButton} data-placement="cta">Get a free website review <ArrowRight size={17} aria-hidden="true" /></Link>
            <Link href="/guides/website-cost-canada" className={styles.textLink}>Explore website costs in Canada <ArrowRight size={15} aria-hidden="true" /></Link>
          </div>
        </div>
      </div>
    </article>
  );
}
