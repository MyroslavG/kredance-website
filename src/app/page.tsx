import { testimonials } from "@/lib/testimonials";
import { Hero } from "@/components/hero";
import { HomeCampaignFeature } from "@/components/home-campaign-feature";
import { HomeTestimonials } from "@/components/home-testimonials";
import { createPageMetadata } from "@/lib/metadata";
import Link from "next/link";
import { PanelsTopLeft, Megaphone, Search, Workflow } from "lucide-react";
import styles from "@/components/studio-home.module.css";

const title = "Website Design & Digital Advertising | Kredance";

export const metadata = createPageMetadata({
  path: "/",
  title,
  description:
    "Kredance builds websites and runs Google and Facebook ads for service businesses. See our work and get a free quote for a website, ads or both.",
});

const clientExamples = [
  {
    project: "/portfolio/skyline-flow",
    title: "Plumbing quotes in Toronto",
    story: "We paired Skyline Flow’s ads with a website that lets homeowners describe a repair or renovation. The plumber has the job details before calling back.",
    link: "View the Skyline Flow project",
  },
  {
    project: "/portfolio/white-beauty-space",
    title: "Salon bookings in Ottawa",
    story: "We put the booking link next to the treatment details. A customer reading about laser hair removal can go straight to the salon’s calendar without calling for availability.",
    link: "View the White Beauty Space project",
  },
] as const;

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
            {clientExamples.map(({ project, title, story, link }) => {
              const review = testimonials.find(({ projectHref }) => projectHref === project);
              if (!review) return null;
              return (
                <article key={project} className={`studio-glass ${styles.example}`}>
                  <h3>{title}</h3>
                  <figure>
                    <blockquote>“{review.content}”</blockquote>
                    <figcaption>{review.name}, {review.role}</figcaption>
                  </figure>
                  <p>{story}</p>
                  <Link href={project} className={styles.textLink}>{link}</Link>
                </article>
              );
            })}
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
