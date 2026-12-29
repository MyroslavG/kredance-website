"use client";

import { useSelectionTrack } from "./use-selection-track";
import { useState } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import type { PortfolioProject } from "@/lib/portfolio-projects";

const categories = ["All", "Advertising", "Website", "Ecommerce", "Mobile App", "AI / Plugins", "Integration", "Design", "Cybersecurity", "Data Mining"];

export function Portfolio({ projects }: { projects: PortfolioProject[] }) {
  const [activeCategory, setActiveCategory] = useState("All");
  const selectionRef = useSelectionTrack<HTMLDivElement>(activeCategory);
  const reduced = useReducedMotion();
  const filtered = activeCategory === "All"
    ? projects
    : projects.filter((project) => project.category === activeCategory);

  return (
    <section className="editorial-index pt-safe-32 pb-24">
      <div className="mx-auto max-w-7xl px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto"
        >
          <h1 className="text-4xl lg:text-5xl font-bold tracking-tight text-nebulosity leading-[1.15]">
            Featured <span className="text-neon-navy">Work</span>
          </h1>
          <p className="mt-6 text-lg text-nebulosity/70 leading-relaxed">
            Advertising, websites, apps, and automation from the Kredance portfolio.
          </p>
        </div>

        <div ref={selectionRef} data-track-selection="filter" role="group" aria-label="Filter projects by service" className="mt-12 flex flex-wrap items-center justify-center gap-2">
          {categories.map((category) => (
            <button
              key={category}
              type="button"
              aria-pressed={activeCategory === category}
              aria-controls="portfolio-projects"
              onClick={() => setActiveCategory(category)}
              className={`px-4 py-2 text-sm font-medium rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-neon-navy ${
                activeCategory === category
                  ? "bg-neon-navy text-sunset"
                  : "text-nebulosity/70 hover:text-nebulosity hover:bg-nebulosity/5"
              }`}
            >
              {category}
            </button>
          ))}
        </div>
        <p role="status" className="mt-6 text-center text-sm text-nebulosity/70">
          {filtered.length} {filtered.length === 1 ? "project" : "projects"}
          {activeCategory !== "All" && ` in ${activeCategory}`}
        </p>

        <div id="portfolio-projects" className="relative mt-8 grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          <AnimatePresence initial={false} mode="popLayout">
            {filtered.map((project) => (
              <motion.div
                key={project.link}
                layout={reduced ? false : "position"}
                initial={reduced ? false : { opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, pointerEvents: "none" }}
                transition={{ duration: reduced ? 0 : .17, layout: { duration: .23, ease: [.2, .8, .25, 1] } }}
              >
                <Link
                  href={project.link}
                  className="studio-glass group flex h-full flex-col p-7 transition-colors hover:border-[#e7c6d9] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-neon-navy"
                >
                  {project.image && (
                    <div className="relative mb-6 h-64 overflow-hidden rounded-[1.35rem] bg-neon-navy">
                      <Image
                        src={project.image.src}
                        alt={project.image.alt}
                        fill
                        sizes="(min-width: 1024px) 340px, (min-width: 768px) 45vw, 90vw"
                        className="object-contain"
                      />
                    </div>
                  )}
                  <span className="text-xs font-medium text-nebulosity/70 uppercase tracking-wider">
                    {project.category}
                  </span>
                  <h2 className="mt-3 text-xl font-semibold text-nebulosity group-hover:text-neon-navy transition-colors">
                    {project.title}
                  </h2>
                  <p className="mt-3 flex-1 text-sm text-nebulosity/70 leading-relaxed">{project.description}</p>
                  <span className="mt-7 inline-flex items-center gap-2 text-sm font-medium text-neon-navy">
                    View project
                    <ArrowRight aria-hidden="true" className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </span>
                </Link>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
