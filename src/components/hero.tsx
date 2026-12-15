import Link from "next/link";
import Image from "next/image";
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
        <div className={styles.visual}>
          <div className={styles.photo} aria-hidden="true">
            <div className={styles.photoFrame}>
              {/* Elle Hughes, Pexels License: https://www.pexels.com/photo/5155218/ */}
              <Image
                src="/images/elle-hughes-workspace.webp"
                alt=""
                fill
                sizes="(max-width: 840px) calc(100vw - 3rem), (max-width: 1344px) 49vw, 640px"
                loading="eager"
                fetchPriority="high"
              />
            </div>
          </div>
          <StudioWalkthrough />
        </div>
      </div>
    </section>
  );
}
