import { Hero } from "@/components/hero";
import { HomeCampaignFeature } from "@/components/home-campaign-feature";
import { createPageMetadata } from "@/lib/metadata";
import Link from "next/link";
import { PanelsTopLeft, Megaphone } from "lucide-react";
import styles from "@/components/studio-home.module.css";

const title = "Kredance | Creative Websites & Advertising";

export const metadata = createPageMetadata({
  path: "/",
  title,
  description:
    "Websites that make an impression. Campaigns that start conversations. Kredance designs websites and creates advertising to help your business get noticed.",
});

export default function Home() {
  return (
    <div className="flex-1 bg-background">
      <Hero />
      <section className={styles.offering} aria-labelledby="services-title">
        <div className="studio-container">
          <h2 id="services-title" className={styles.heading}>What we do</h2>
          <div className={styles.offerGrid}>
            <Link href="/services/website-development" data-placement="card" className={styles.offerLink}>
              <PanelsTopLeft size={25} strokeWidth={1.6} aria-hidden="true" />
              <div>
                <h3>Websites</h3>
                <p>Clear copy, thoughtful design, and a simple path from browsing to getting in touch.</p>
              </div>
            </Link>
            <Link href="/services/advertisement-creation" data-placement="card" className={styles.offerLink}>
              <Megaphone size={25} strokeWidth={1.6} aria-hidden="true" />
              <div>
                <h3>Advertising</h3>
                <p>Creative and campaigns built around the inquiries you actually want to receive.</p>
              </div>
            </Link>
          </div>
        </div>
      </section>
      <HomeCampaignFeature />
      <section className={styles.closing} aria-labelledby="review-title">
        <div className={`studio-container ${styles.closingGrid}`}>
          <figure className={styles.quote}>
            <blockquote>“Myroslav handled our website, SEO and Google Ads. It was useful to have someone take care of all three and understand the services we offer.”</blockquote>
            <figcaption>
              Seyfullah Fidan ·{" "}
              <Link href="/portfolio/fidan-construction" className={styles.textLink}>Fidan Construction</Link>
            </figcaption>
          </figure>
          <div>
            <h2 id="review-title">Already have a website?</h2>
            <p>Get three practical improvements within one business day. No call required.</p>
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
