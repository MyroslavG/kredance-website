import { Hero } from "@/components/hero";
import { HomeCampaignFeature } from "@/components/home-campaign-feature";
import { HomeTestimonials } from "@/components/home-testimonials";
import { createPageMetadata } from "@/lib/metadata";
import Link from "next/link";
import { ArrowUpRight, PanelsTopLeft, Megaphone } from "lucide-react";
import styles from "@/components/studio-home.module.css";

const title = "Website Design & Digital Advertising | Kredance";

export const metadata = createPageMetadata({
  path: "/",
  title,
  description:
    "Custom website design, Facebook lead generation and Google Ads for businesses. Explore our work or request a free website or campaign review.",
});

export default function Home() {
  return (
    <div className="flex-1 bg-background">
      <Hero />
      <HomeTestimonials />
      <section className={styles.offering} aria-labelledby="services-title">
        <div className="studio-container">
          <h2 id="services-title" className={styles.heading}>What we do</h2>
          <div className={styles.offerGrid}>
            <Link href="/services/website-development" data-placement="card" className={`studio-glass ${styles.offerLink}`}>
              <span className={styles.offerIcon}><PanelsTopLeft size={24} strokeWidth={1.65} aria-hidden="true" /></span>
              <span className={styles.offerArrow}><ArrowUpRight size={18} aria-hidden="true" /></span>
              <div>
                <h3>Websites</h3>
                <p>Clear copy, thoughtful design, and a simple path from browsing to getting in touch.</p>
              </div>
            </Link>
            <Link href="/services/advertisement-creation" data-placement="card" className={`studio-glass ${styles.offerLink}`}>
              <span className={styles.offerIcon}><Megaphone size={24} strokeWidth={1.65} aria-hidden="true" /></span>
              <span className={styles.offerArrow}><ArrowUpRight size={18} aria-hidden="true" /></span>
              <div>
                <h3>Advertising</h3>
                <p>Creative and campaigns built around the inquiries you actually want to receive.</p>
              </div>
            </Link>
          </div>
          <div className={styles.offerResources}>
            <Link href="/ottawa-website-design" className={styles.textLink} data-track="service_click" data-service="website-development">Ottawa website design <ArrowUpRight size={15} aria-hidden="true" /></Link>
            <Link href="/websites-for-contractors" className={styles.textLink}>Websites for contractors <ArrowUpRight size={15} aria-hidden="true" /></Link>
            <Link href="/services/facebook-lead-generation" className={styles.textLink}>Facebook lead generation <ArrowUpRight size={15} aria-hidden="true" /></Link>
          </div>
        </div>
      </section>
      <HomeCampaignFeature />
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
              <ArrowUpRight size={16} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
