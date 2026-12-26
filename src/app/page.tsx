import { roofingResults } from "@/lib/roofing-results";
import { salonConversations } from "@/lib/salon-results";
import { testimonials } from "@/lib/testimonials";
import { Hero } from "@/components/hero";
import { HomeCampaignFeature } from "@/components/home-campaign-feature";
import { HomeTestimonials } from "@/components/home-testimonials";
import { createPageMetadata } from "@/lib/metadata";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, PanelsTopLeft, Megaphone, Search, Workflow } from "lucide-react";
import styles from "@/components/studio-home.module.css";

const title = "Website Design & Digital Advertising | Kredance";

export const metadata = createPageMetadata({
  path: "/",
  title,
  description:
    "Kredance builds websites and runs Google and Facebook ads for service businesses. See our work and get a free quote for a website, ads or both.",
});

function RoofingResult() {
  const { formLeads, days, costPerLeadCad } = roofingResults;

  return (
    <article className={`studio-glass ${styles.example}`}>
      <h3>Metal roofing in the GTA</h3>
      <p className={styles.servicesProvided}>Facebook ads &amp; automated lead delivery</p>
      <dl className={`${styles.metrics} ${styles.leadMetrics}`}>
        <div>
          <dt>Form leads in {days} days</dt>
          <dd>{formLeads}</dd>
        </div>
        <div>
          <dt>Cost per lead</dt>
          <dd><small>C$</small>{costPerLeadCad}</dd>
        </div>
      </dl>
      <p className={styles.resultSummary}>
        When someone requests a roofing estimate on Facebook, the roofer gets their contact and property details in one message on their phone.
      </p>
      <Link href="/portfolio/roofing-lead-generation" className="studio-button" aria-label="View project for metal roofing in the GTA">
        View project <ArrowRight size={18} aria-hidden="true" />
      </Link>
    </article>
  );
}

function SalonResult() {
  const project = "/portfolio/ottawa-beauty-salon";
  const review = testimonials.find(({ projectHref }) => projectHref === project);
  if (!review) return null;

  const { before, after } = salonConversations;
  const comparison = [
    { label: "Before", count: before },
    { label: "After", count: after },
  ];
  const change = Math.round(((after - before) / before) * 100);
  const peak = Math.max(before, after);

  return (
    <article className={`studio-glass ${styles.example}`}>
      <h3>Beauty salon in Ottawa</h3>
      {review.services && <p className={styles.servicesProvided}>{review.services}</p>}
      <div className={styles.metrics}>
        <div className={styles.growth}>
          <strong><ArrowUpRight aria-hidden="true" />+{change}%</strong>
          <span>Total conversations in 30 days</span>
        </div>
        <dl className={styles.bars} aria-label="Facebook and Instagram conversations in the 30 days before and after ads launched">
          {comparison.map(({ label, count }) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>
                <span className={styles.track} aria-hidden="true">
                  <span style={{ width: `${(count / peak) * 100}%` }} />
                </span>
                {count}
              </dd>
            </div>
          ))}
        </dl>
      </div>
      <figure>
        <blockquote>“{review.content}”</blockquote>
      </figure>
      <Link href={project} className="studio-button" aria-label={`View project for ${review.role}`}>
        View project <ArrowRight size={18} aria-hidden="true" />
      </Link>
    </article>
  );
}

const services = [
  {
    name: "Website design",
    slug: "website-development",
    icon: PanelsTopLeft,
    description: "Show customers your work and let them call, book a visit or request a quote from their phone.",
  },
  {
    name: "Google Ads",
    slug: "google-ads",
    icon: Search,
    description: "Reach people searching for your services in the areas you cover. Track which searches lead to calls and quote requests.",
  },
  {
    name: "Facebook ads",
    slug: "facebook-lead-generation",
    icon: Megaphone,
    description: "Show your work in the Facebook feed and let interested customers ask for a quote without leaving the app.",
  },
  {
    name: "Lead automation",
    slug: "ai-automation",
    icon: Workflow,
    description: "Send new enquiries to your phone or CRM, confirm receipt by email and remind your team when it’s time to follow up.",
  },
];

export default function Home() {
  return (
    <div className="flex-1 bg-background">
      <Hero />
      <section id="client-results" className={styles.results} aria-labelledby="results-title">
        <div className="studio-container">
          <h2 id="results-title" className={styles.heading}>What changed for our clients</h2>
          <div className={styles.offerGrid}>
            <RoofingResult />
            <SalonResult />
          </div>
        </div>
      </section>
      <HomeCampaignFeature />
      <section id="services" className={styles.offering} aria-labelledby="services-title">
        <div className="studio-container">
          <h2 id="services-title" className={styles.heading}>Our services</h2>
          <div className={styles.offerGrid}>
            {services.map(({ name, slug, icon: Icon, description }) => (
              <Link key={slug} href={`/services/${slug}`} data-placement="card" className={`studio-glass ${styles.offerLink}`}>
                <span className={styles.offerIcon}><Icon size={24} strokeWidth={1.65} aria-hidden="true" /></span>
                <div>
                  <h3>{name}</h3>
                  <p>{description}</p>
                </div>
              </Link>
            ))}
          </div>
          <div className={styles.offerResources}>
            <Link href="/services" className={styles.textLink}>View all services</Link>
            <Link href="/ottawa-website-design" className={styles.textLink} data-track="service_click" data-service="website-development">Ottawa website design</Link>
            <Link href="/websites-for-contractors" className={styles.textLink}>Websites for contractors</Link>
          </div>
        </div>
      </section>
      <HomeTestimonials />
      <section className={styles.closing} aria-labelledby="review-title">
        <div className="studio-container">
          <div className={`studio-glass ${styles.closingGrid}`}>
            <div>
              <h2 id="review-title">Already have a website?</h2>
              <p>Get three practical improvements within one business day. No call required.</p>
            </div>
            <Link
              href="/contact?service=website-development&intent=review#inquiry-form"
              data-service="website-development"
              data-placement="cta"
              className="studio-button"
            >
              Get a free website review
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
