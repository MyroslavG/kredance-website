"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { testimonials, type Testimonial } from "@/lib/testimonials";
import { TestimonialRating } from "./testimonial-rating";

export function Testimonials() {
  return (
    <section className="editorial-index pt-32 pb-24">
      <div className="mx-auto max-w-7xl px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="text-center max-w-3xl mx-auto"
        >
          <h1 className="text-4xl lg:text-5xl font-bold tracking-tight text-nebulosity leading-[1.15]">
            Trusted by <span className="text-neon-navy">Ambitious</span> Teams
          </h1>
          <p className="mt-6 text-lg text-wild-dove leading-relaxed">
            Don&apos;t just take our word for it &mdash; here&apos;s what our clients have to say.
          </p>
        </motion.div>

        <div className="mt-20 grid md:grid-cols-2 gap-6">
          {testimonials.map((testimonial, i) => (
            <motion.div
              key={testimonial.name}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{
                duration: 0.5,
                delay: Math.min(i * 0.1, 0.3),
                ease: [0.22, 1, 0.36, 1],
              }}
              className="p-8 rounded-2xl bg-sunset/40 border border-sunset hover:shadow-lg transition-shadow duration-300"
            >
              {testimonial.rating !== undefined && (
                <TestimonialRating
                  rating={testimonial.rating}
                  size={16}
                  className="flex gap-1 text-neon-navy"
                />
              )}
              <p className={`${testimonial.rating !== undefined ? "mt-4 " : ""}text-nebulosity/80 leading-relaxed`}>
                &ldquo;{testimonial.content}&rdquo;
              </p>
              <div className="mt-6 flex items-center gap-3">
                <div className="h-10 w-10 rounded-full bg-neon-navy flex items-center justify-center">
                  <span className="text-sm font-semibold text-sunset">
                    {testimonial.name
                      .split(" ")
                      .map((n) => n[0])
                      .join("")}
                  </span>
                </div>
                <div>
                  <div className="text-sm font-semibold text-nebulosity">
                    {testimonial.name}
                  </div>
                  <div className="text-xs text-wild-dove">{testimonial.role}</div>
                  {testimonial.projectHref && (
                    <Link
                      href={testimonial.projectHref}
                      className="mt-2 inline-block text-sm font-medium text-neon-navy underline underline-offset-4 hover:text-nebulosity focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-neon-navy"
                    >
                      View the project
                      <span className="sr-only"> for {testimonial.role}</span>
                    </Link>
                  )}
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
