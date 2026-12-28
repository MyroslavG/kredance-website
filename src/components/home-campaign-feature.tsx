import { HomePointer } from "./home-pointer";
import Link from "next/link";
import { RoofingDemo } from "./roofing-demo";
import styles from "./studio-home.module.css";

export function HomeCampaignFeature() {
  return (
    <HomePointer effect="spotlight" id="selected-work" className={styles.work} aria-labelledby="work-title">
      <div className={`studio-container ${styles.workGrid}`}>
        <div>
          <h2 id="work-title" className={styles.heading}>Quote requests on your phone</h2>
          <p className={styles.workDescription}>
            A homeowner requests a quote on Facebook. The roofer gets the job details and a phone number in one message.
          </p>
        </div>
        <RoofingDemo />
        <div className={styles.actions}>
          <Link href="/portfolio/roofing-lead-generation" data-track="service_click" data-service="facebook-lead-generation" data-placement="card" className="studio-button studio-button--light">See how it works</Link>
          <Link href="/contact?intent=quote" className={styles.textLink}>Get a free quote</Link>
        </div>
      </div>
    </HomePointer>
  );
}
