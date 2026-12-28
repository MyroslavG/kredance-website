import { HomePointer } from "./home-pointer";
import Link from "next/link";
import styles from "./studio-home.module.css";

export function Hero() {
  return (
    <HomePointer effect="magnet" className={styles.hero} aria-labelledby="home-title">
      <div className="studio-container">
        <div className={styles.intro}>
          <h1 id="home-title" className="studio-home-title">
            Get more calls.<br /><span>Book <em>more jobs.</em></span>
          </h1>
          <p>We build websites, run Google and Facebook ads, and automate follow-ups so you can respond to new leads faster.</p>
          <div className={styles.actions}>
            <Link href="/contact?intent=quote" data-placement="hero" className="studio-button">
              Get more leads
            </Link>
            <a href="#client-results" className="studio-button studio-button--outline">
              See how we get you more leads
            </a>
          </div>
        </div>
      </div>
    </HomePointer>
  );
}
