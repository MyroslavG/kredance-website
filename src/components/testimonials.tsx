"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { Quote } from "lucide-react";
import { testimonials } from "@/lib/testimonials";
import { TestimonialRating } from "./testimonial-rating";

export function Testimonials() {
  return (
    <section className="editorial-index pt-safe-32 pb-24">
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
            Hear from the businesses behind our websites, advertising campaigns and other digital projects. Explore the work alongside their feedback.
          </p>
        </motion.div>

        <div className="mt-20 grid md:grid-cols-2 gap-6">
          {testimonials.map((testimonial, i) => (
            <motion.div
              key={testimonial.name ?? testimonial.role}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{
                duration: 0.5,
                delay: Math.min(i * 0.1, 0.3),
                ease: [0.22, 1, 0.36, 1],
              }}
              className="studio-glass p-8"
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
                <div aria-hidden="true" className="h-10 w-10 shrink-0 rounded-full bg-neon-navy flex items-center justify-center text-sunset">
                  {testimonial.name ? (
                    <span className="text-sm font-semibold">
                      {testimonial.name.split(" ").map((n) => n[0]).join("")}
                    </span>
                  ) : (
                    <Quote size={18} />
                  )}
                </div>
                <div>
                  <div className="text-sm font-semibold text-nebulosity">
                    {testimonial.name ?? testimonial.role}
                  </div>
                  {testimonial.name && <div className="text-xs text-wild-dove">{testimonial.role}</div>}
                  {testimonial.services && (
                    <div className="mt-1 text-sm text-nebulosity">{testimonial.services}</div>
                  )}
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
