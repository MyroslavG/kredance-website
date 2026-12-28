"use client";

import { useState, type KeyboardEvent } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, ArrowUpRight, Quote } from "lucide-react";
import { testimonials } from "@/lib/testimonials";
import { TestimonialRating } from "./testimonial-rating";
import styles from "./home-testimonials.module.css";

const featuredIndex = testimonials.findIndex(({ name }) => name === "Hezekiah Francois");
const entries =
  featuredIndex > 0
    ? [testimonials[featuredIndex], ...testimonials.filter((_, index) => index !== featuredIndex)]
    : testimonials;
const themes = ["rose", "ink", "paper"] as const;

export function HomeTestimonials() {
  const [index, setIndex] = useState(0);
  const active = entries[index];

  function advance(direction: -1 | 1) {
    setIndex((current) => (current + direction + entries.length) % entries.length);
  }

  function handleArrowKey(event: KeyboardEvent<HTMLDivElement>) {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;

    event.preventDefault();
    const rtl = event.currentTarget.matches(":dir(rtl)");
    advance((event.key === "ArrowLeft") !== rtl ? -1 : 1);
  }

  return (
    <section id="client-testimonials" className={styles.section} aria-labelledby="home-testimonials-title">
      <header className={`studio-container ${styles.intro}`}>
        <h2 id="home-testimonials-title">What clients say<span>.</span></h2>
        <Link className={styles.link} href="/testimonials">
          Read all testimonials
          <ArrowUpRight size={16} aria-hidden="true" />
        </Link>
      </header>

      <div role="group" aria-roledescription="carousel" aria-label="Client testimonials" className={styles.carousel}>
        <div id="home-testimonial-slides" className={styles.slides}>
          {entries.map((testimonial, position) => {
            // Position each review along the shorter path around the loop.
            const forwardDistance = (position - index + entries.length) % entries.length;
            const distance = forwardDistance > entries.length / 2
              ? forwardDistance - entries.length
              : forwardDistance;
            const slot = Math.max(-2, Math.min(2, distance));
            const isActive = slot === 0;

            return (
              <div
                key={testimonial.name ?? testimonial.role}
                role="group"
                aria-roledescription="slide"
                aria-label={`${position + 1} of ${entries.length}`}
                aria-hidden={!isActive}
                data-slot={slot}
                data-theme={themes[position % themes.length]}
                inert={!isActive}
                className={styles.slide}
              >
                <figure className={styles.card}>
                  <Quote className={styles.quoteMark} size={44} strokeWidth={1.05} aria-hidden="true" />
                  {testimonial.rating !== undefined && (
                    <TestimonialRating rating={testimonial.rating} size={18} className={styles.stars} />
                  )}
                  <blockquote className={styles.quote}>
                    {testimonial.paraphrased ? testimonial.content : <>“{testimonial.content}”</>}
                  </blockquote>
                  <figcaption className={styles.byline}>
                    {testimonial.name && <span className={styles.person}>{testimonial.name}</span>}
                    {testimonial.projectHref ? (
                      <Link href={testimonial.projectHref} className={styles.company}>
                        {testimonial.role}
                      </Link>
                    ) : (
                      <span className={styles.company}>
                        {testimonial.role}{testimonial.paraphrased && " · Paraphrased feedback"}
                      </span>
                    )}
                    {testimonial.services && <span className={styles.company}>{testimonial.services}</span>}
                  </figcaption>
                </figure>
              </div>
            );
          })}
        </div>

        <div role="group" aria-label="Testimonial navigation" className={styles.controls} onKeyDown={handleArrowKey}>
          <button
            type="button"
            className={styles.arrow}
            aria-label="Previous testimonial"
            aria-controls="home-testimonial-slides"
            onClick={() => advance(-1)}
          >
            <ArrowLeft size={20} aria-hidden="true" />
          </button>
          <span className={styles.count} aria-hidden="true">
            {String(index + 1).padStart(2, "0")} / {String(entries.length).padStart(2, "0")}
          </span>
          <p className="sr-only" aria-live="polite" aria-atomic="true">
            Testimonial {index + 1} of {entries.length}. {active.name && `${active.name}, `}{active.role}. {active.services && `${active.services}. `}{active.content}
          </p>
          <button
            type="button"
            className={styles.arrow}
            aria-label="Next testimonial"
            aria-controls="home-testimonial-slides"
            onClick={() => advance(1)}
          >
            <ArrowRight size={20} aria-hidden="true" />
          </button>
        </div>
      </div>
    </section>
  );
}
