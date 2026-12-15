import Link from "next/link";
import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import { StudioWalkthrough } from "./studio-walkthrough";
import styles from "./studio-home.module.css";

export function Hero() {
  return (
    <section className={styles.hero} aria-labelledby="home-title">
      <div className={`studio-container ${styles.heroGrid}`}>
        <div className={styles.intro}>
          <h1 id="home-title" className="studio-home-title">
            Get seen.<br /><span>Get <em>enquiries.</em></span>
          </h1>
          <p>We design websites and run advertising that help businesses get noticed and give customers a clear way to reach out.</p>
          <div className={styles.actions}>
            <Link href="/contact" data-placement="hero" className="studio-button">
              Start a project
              <ArrowUpRight size={16} aria-hidden="true" />
            </Link>
            <Link href="#selected-work" className="studio-button studio-button--outline">
              See our work
              <ArrowDownRight size={16} aria-hidden="true" />
            </Link>
          </div>
        </div>
        <StudioWalkthrough />
      </div>
    </section>
  );
}
