import Link from "next/link";
import { CampaignHandoff } from "./lead-generation";
import styles from "./studio-home.module.css";
export function HomeCampaignFeature() {
  return (
    <section id="selected-work" className={styles.work} aria-labelledby="work-title">
      <div className={`studio-container ${styles.workGrid}`}>
        <div>
          <h2 id="work-title" className={styles.heading}>A roofing ad that goes somewhere.</h2>
          <p className={styles.workDescription}>For a roofing business, we connected a Facebook ad to a short enquiry form and automatic notifications. The owner gets the details together, ready to respond.</p>
          <div className={styles.actions}>
            <Link href="/portfolio/roofing-lead-generation" data-track="service_click" data-service="facebook-lead-generation" data-placement="card" className="studio-button studio-button--light">Read the case study</Link>
            <Link href="/services/facebook-lead-generation" data-track="service_click" data-service="facebook-lead-generation" data-placement="card" className={styles.textLink}>Explore Facebook lead generation</Link>
          </div>
        </div>
        <CampaignHandoff />
      </div>
    </section>
  );
}
