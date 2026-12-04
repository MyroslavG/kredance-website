import Link from "next/link";
import Image from "next/image";
import { StudioWalkthrough } from "./studio-walkthrough";
import styles from "./studio-home.module.css";

export function Hero() {
  return (
    <section className={styles.hero} aria-labelledby="home-title">
      <div className={styles.photo} aria-hidden="true">
        <Image
          src="/images/kredance-studio.webp"
          alt=""
          fill
          sizes="(max-width: 880px) 100vw, 78vw"
          loading="eager"
          fetchPriority="high"
        />
      </div>
      <div className={`studio-container ${styles.heroGrid}`}>
        <div className={styles.intro}>
          <h1 id="home-title" className="studio-home-title">
            Get seen.<br />Get <em>enquiries.</em>
          </h1>
          <p>We design websites and run advertising that help businesses get noticed and give customers a clear way to reach out.</p>
          <div className={styles.actions}>
            <Link href="/contact" data-placement="hero" className="studio-button">
              Start a project
            </Link>
            <Link href="#selected-work" className="studio-button studio-button--outline">
              See our work
            </Link>
          </div>
        </div>
        <StudioWalkthrough />
      </div>
    </section>
  );
}
