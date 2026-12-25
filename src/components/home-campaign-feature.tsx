import Link from "next/link";
import { RoofingDemo } from "./roofing-demo";
import styles from "./studio-home.module.css";
export function HomeCampaignFeature() {
  return (
    <section id="selected-work" className={styles.work} aria-labelledby="work-title">
      <div className={`studio-container ${styles.workGrid}`}>
        <div>
          <h2 id="work-title" className={styles.heading}>What lands on your phone?</h2>
          <p className={styles.workDescription}>For a roofing company, we connected a Facebook quote form to Telegram. The owner gets the homeowner’s contact details and project request in one message, ready to call back.</p>
          <div className={styles.actions}>
            <Link href="/portfolio/roofing-lead-generation" data-track="service_click" data-service="facebook-lead-generation" data-placement="card" className="studio-button studio-button--light">Read the case study</Link>
            <Link href="/contact?intent=quote" className={styles.textLink}>Get a free quote</Link>
          </div>
        </div>
        <RoofingDemo />
      </div>
    </section>
  );
}
