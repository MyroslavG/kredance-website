import Link from "next/link";
import { ArrowRight, ArrowUpRight, Check, MousePointer2, Search, Smartphone } from "lucide-react";
import { BreadcrumbJsonLd } from "@/components/breadcrumb-json-ld";
import { createPageMetadata } from "@/lib/metadata";
import { siteConfig } from "@/lib/site";
import styles from "./page.module.css";

const pagePath = "/ottawa-website-design";
const reviewHref = "/contact?service=website-development&intent=review#inquiry-form";
const projectHref = "/contact?service=website-development#inquiry-form";

export const metadata = createPageMetadata({
  path: pagePath,
  title: "Ottawa Website Design & Development | Kredance",
  description: "Website design in Ottawa for businesses that want to attract customers and receive enquiries. Explore local work, website costs and a free website audit.",
});

const features = [
  { icon: Smartphone, title: "Design that works on any screen", description: "We create a clear, responsive experience so visitors can browse services, see your work and make a decision on a phone or a computer." },
  { icon: MousePointer2, title: "An easier way to enquire", description: "Quote requests, appointment bookings and contact options make it simple for interested customers to reach your team." },
  { icon: Search, title: "A foundation for search", description: "Descriptive pages, search-friendly structure and tracking help you understand how people discover your business and what happens next." },
];

const projects = [
  { name: "Fidan Construction", industry: "Ottawa · Construction", description: "A website with organised services, project information and contact options, supported by SEO and Google Ads.", href: "/portfolio/fidan-construction" },
  { name: "Beauty salon", industry: "Ottawa · Beauty & wellness", description: "A redesigned salon website with online booking, plus SEO and Meta ads that let people message the salon.", href: "/portfolio/ottawa-beauty-salon" },
];

const questions = [
  { question: "How much does a website cost in Ottawa?", answer: "Pricing depends on the number of pages, content, design and functionality. We can provide a scoped estimate in Canadian dollars, with hosting and ongoing support costs explained before you decide." },
  { question: "Can you improve my existing website?", answer: "Yes. We can review the existing site, identify where customers may be getting stuck, and recommend targeted improvements or a redesign based on the platform and your goals." },
  { question: "Can we meet in Ottawa?", answer: "We work with businesses remotely throughout Canada and can arrange an in-person consultation in Ottawa by request." },
  { question: "Can you help after the website launches?", answer: "Yes. Ongoing updates, SEO and advertising can be included in a separate scope. We can also help you measure enquiries and understand which channels bring in customers." },
];

export default function OttawaWebsiteDesignPage() {
  const schema = {
    "@context": "https://schema.org",
    "@type": "Service",
    name: "Ottawa website design and development",
    description: "Website design, development and website improvements for businesses in Ottawa and across Canada.",
    url: `${siteConfig.url}${pagePath}`,
    serviceType: "Website design and development",
    provider: { "@id": `${siteConfig.url}/#organization` },
    areaServed: [{ "@type": "City", name: "Ottawa" }, { "@type": "Country", name: "Canada" }],
  };

  return (
    <div className={styles.page}>
      <BreadcrumbJsonLd sectionName="Services" sectionPath="/services" currentName="Ottawa website design" />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }} />
      <header className={styles.hero}>
        <div className={`studio-container ${styles.heroGrid}`}>
          <div className={styles.heroCopy}>
            <h1>Website design <span>in Ottawa.</span></h1>
            <p>We build websites that give customers a reason to choose your business and an easy way to get in touch. From a new site to a thoughtful redesign, we help you make a better first impression.</p>
            <div className={styles.actions}>
              <Link href={projectHref} className="studio-button" data-placement="hero">Discuss your website <ArrowRight size={18} aria-hidden="true" /></Link>
              <Link href={reviewHref} className="studio-button studio-button--outline" data-placement="hero">Get a free website review</Link>
            </div>
            <p className={styles.location}>Based in Ottawa. Working with businesses across Canada.</p>
          </div>
          <div className={styles.projectPanel}>
            <h2>Our work in Ottawa</h2>
            {projects.map((project) => (
              <Link key={project.href} href={project.href} className={styles.projectLink}>
                <div>
                  <p className={styles.industry}>{project.industry}</p>
                  <h3>{project.name}</h3>
                  <p className={styles.projectDescription}>{project.description}</p>
                </div>
                <ArrowUpRight size={22} aria-hidden="true" />
              </Link>
            ))}
          </div>
        </div>
      </header>

      <section className={`studio-container ${styles.features}`} aria-labelledby="ottawa-design-features">
        <h2 id="ottawa-design-features" className={styles.sectionTitle}>Make every visit count.</h2>
        <p className={styles.sectionIntro}>Whether you run a contracting company, a salon or another service business, your website should help people understand what you do and take the next step.</p>
        <div className={styles.featureGrid}>
          {features.map(({ icon: Icon, title, description }) => (
            <div key={title} className={styles.feature}>
              <Icon size={27} strokeWidth={1.6} aria-hidden="true" />
              <h3>{title}</h3>
              <p>{description}</p>
            </div>
          ))}
        </div>
      </section>

      <section className={styles.scopeSection} aria-labelledby="ottawa-project-scope">
        <div className={`studio-container ${styles.scopeGrid}`}>
          <div>
            <h2 className={styles.sectionTitle} id="ottawa-project-scope">The right website for your next step.</h2>
            <p className={styles.sectionIntro}>We’ll plan the pages and features around your goals, budget and current website, then agree on a scope before building.</p>
            <Link href="/guides/website-cost-canada" className={styles.textLink}>Understand website costs in Canada <ArrowUpRight size={17} aria-hidden="true" /></Link>
          </div>
          <div className={styles.scopeCards}>
            <div className={styles.scopeCard}>
              <h3>A new website</h3>
              <ul><li><Check size={17} aria-hidden="true" /> Custom pages and a responsive design</li><li><Check size={17} aria-hidden="true" /> Contact, quote or booking functionality</li><li><Check size={17} aria-hidden="true" /> Launch, search setup and handoff</li></ul>
            </div>
            <div className={styles.scopeCard}>
              <h3>Improve your existing site</h3>
              <ul><li><Check size={17} aria-hidden="true" /> Review mobile layout and messaging</li><li><Check size={17} aria-hidden="true" /> Fix issues with forms and enquiry paths</li><li><Check size={17} aria-hidden="true" /> Plan ongoing SEO and advertising if useful</li></ul>
            </div>
          </div>
        </div>
      </section>

      <section className={`studio-container ${styles.auditSection}`} aria-labelledby="ottawa-audit">
        <div className={styles.auditCallout}>
          <div>
            <h2 className={styles.sectionTitle} id="ottawa-audit">How well is your website working?</h2>
            <p>Check eight features customers rely on, from mobile usability to completed enquiries. Our free interactive audit gives you a customised action plan in a few minutes.</p>
          </div>
          <Link href="/guides/website-audit-tool#audit" className="studio-button studio-button--light" data-placement="cta">Take the free website audit <ArrowRight size={18} aria-hidden="true" /></Link>
        </div>
      </section>

      <section className={`studio-container ${styles.questions}`} aria-labelledby="ottawa-questions">
        <div>
          <h2 className={styles.sectionTitle} id="ottawa-questions">Questions about your website.</h2>
          <p className={styles.sectionIntro}>Explore our <Link href="/services/website-development">website development services</Link> or <Link href="/websites-for-contractors">websites for Ontario contractors</Link> for more project ideas.</p>
        </div>
        <div className={styles.faq}>
          {questions.map(({ question, answer }) => (
            <details key={question}>
              <summary>{question}<span aria-hidden="true" /></summary>
              <p>{answer}</p>
            </details>
          ))}
        </div>
      </section>

      <section className={`studio-container ${styles.closing}`}>
        <div className={styles.closingCard}>
          <div><h2>Let’s make your website work harder.</h2><p>Tell us about your business and what you want customers to do when they visit your site.</p></div>
          <Link href={projectHref} className="studio-button" data-placement="cta">Start a project <ArrowRight size={18} aria-hidden="true" /></Link>
        </div>
      </section>
    </div>
  );
}
