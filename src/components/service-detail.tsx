"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cleanService } from "@/lib/engagement/shared";
import { testimonials } from "@/lib/testimonials";
import { ArrowRight, CheckCircle } from "lucide-react";
import { BreadcrumbJsonLd } from "@/components/breadcrumb-json-ld";
import { siteConfig } from "@/lib/site";

interface Feature {
  title: string;
  description: string;
}

interface ProcessStep {
  step: string;
  title: string;
  description: string;
}

interface RelatedProject {
  title: string;
  href: string;
  image?: string;
}

interface ServiceDetailProps {
  title: string;
  subtitle: string;
  description: string;
  features: Feature[];
  process: ProcessStep[];
  relatedProjects?: RelatedProject[];
  relatedResources?: { title: string; href: string }[];
  demo?: React.ReactNode;
  primaryCtaLabel?: string;
  secondaryCta?: { label: string; href: string };
}

export function ServiceDetail({
  title,
  description,
  features,
  process,
  relatedProjects,
  relatedResources,
  demo,
  primaryCtaLabel,
  secondaryCta,
}: ServiceDetailProps) {
  const pathname = usePathname();
  const service = cleanService(pathname.split("/").at(-1));
  const contactHref = `/contact?service=${service}#inquiry-form`;
  const proofName: Record<string, string> = {
    "website-development": "Volodymyr",
    "website-seo": "Ottawa beauty salon",
    ecommerce: "Olha Hylevych",
    "google-ads": "Seyfullah Fidan",
    "advertisement-creation": "Volodymyr",
    design: "Olha Hylevych",
    "mobile-app-development": "Oleksa Voznyak",
    "ai-integration": "Emmanuel Akintayo",
  };
  const proof = testimonials.find((item) => (item.name ?? item.role) === proofName[service]);
  return (
    <>
      <BreadcrumbJsonLd
        sectionName="Services"
        sectionPath="/services"
        currentName={title}
      />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({
        "@context": "https://schema.org",
        "@type": "Service",
        name: title,
        description,
        url: `${siteConfig.url}${pathname}`,
        provider: { "@id": `${siteConfig.url}/#organization` },
      }).replace(/</g, "\\u003c") }} />
      <section className="editorial-band relative overflow-hidden pb-16 pt-28 sm:pb-24 sm:pt-36">
        <div className="relative z-10 mx-auto max-w-7xl px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            className="max-w-3xl"
          >
            <Link
              href="/services"
              className="mb-8 inline-flex items-center gap-1.5 text-sm text-white/75 underline-offset-4 hover:underline"
            >
              <ArrowRight className="h-3.5 w-3.5 rotate-180" />
              All Services
            </Link>
            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.15 }}
              className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-white leading-[1.1]"
            >
              {title}
            </motion.h1>
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.25 }}
              className="mt-6 text-lg text-white/80 leading-relaxed max-w-2xl"
            >
              {description}
            </motion.p>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.35 }}
              className="mt-8 flex flex-col sm:flex-row gap-4"
            >
              <Link
                href={contactHref}
                data-placement="hero"
                className="studio-button studio-button--light"
              >
                {primaryCtaLabel ?? "Get Started"}
              </Link>
              <Link
                href={secondaryCta?.href ?? "/services"}
                className="inline-flex items-center justify-center rounded-full border border-white/25 px-6 py-3 font-medium text-white/85 transition-colors hover:bg-white/10 hover:text-white"
              >
                {secondaryCta?.label ?? "Explore Services"}
              </Link>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Optional interactive demo — right after hero */}
      {demo && (
        <section aria-labelledby="interactive-demo-heading">
          <h2 id="interactive-demo-heading" className="sr-only">
            Interactive {title} Demo
          </h2>
          {demo}
        </section>
      )}

      {/* Features — interactive selectable cards */}
      <FeaturesSection
        features={features}
        contactHref={contactHref}
        ctaLabel={primaryCtaLabel}
      />

      {/* Process — timeline style */}
      <section className="py-24 bg-sunset/30 relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_50%,rgba(19,25,54,0.03),transparent_70%)]" />
        <div className="relative z-10 mx-auto max-w-7xl px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.6 }}
            className="text-center mb-16"
          >
            <h2 className="text-3xl sm:text-4xl font-bold text-neon-navy">
              Our Process
            </h2>
          </motion.div>

          {/* Desktop timeline */}
          <div className="hidden lg:block">
            <div className="relative">
              {/* Connecting line */}
              <div className="absolute top-8 left-0 right-0 h-px bg-neon-navy/10" />

              <div className="grid grid-cols-4 gap-8">
                {process.map((step, i) => (
                  <motion.div
                    key={step.step}
                    initial={{ opacity: 0, y: 30 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: "-50px" }}
                    transition={{
                      duration: 0.5,
                      delay: i * 0.15,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    className="relative"
                  >
                    {/* Step number node */}
                    <div className="relative z-10 flex items-center justify-center h-16 w-16 rounded-2xl bg-neon-navy text-sunset font-bold text-xl mb-6 shadow-lg shadow-neon-navy/10">
                      {step.step}
                    </div>
                    <h3 className="font-semibold text-nebulosity text-lg mb-2">
                      {step.title}
                    </h3>
                    <p className="text-sm text-wild-dove leading-relaxed">
                      {step.description}
                    </p>
                  </motion.div>
                ))}
              </div>
            </div>
          </div>

          {/* Mobile/tablet timeline */}
          <div className="lg:hidden space-y-8">
            {process.map((step, i) => (
              <motion.div
                key={step.step}
                initial={{ opacity: 0, x: -20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, margin: "-50px" }}
                transition={{
                  duration: 0.5,
                  delay: i * 0.1,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className="flex gap-5"
              >
                <div className="flex flex-col items-center">
                  <div className="flex items-center justify-center h-12 w-12 rounded-xl bg-neon-navy text-sunset font-bold text-lg flex-shrink-0">
                    {step.step}
                  </div>
                  {i < process.length - 1 && (
                    <div className="w-px flex-1 bg-neon-navy/10 mt-3" />
                  )}
                </div>
                <div className="pb-8">
                  <h3 className="font-semibold text-nebulosity text-lg mb-1">
                    {step.title}
                  </h3>
                  <p className="text-sm text-wild-dove leading-relaxed">
                    {step.description}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Related Projects */}
      {relatedProjects && relatedProjects.length > 0 && (
        <section className="py-24 bg-white">
          <div className="mx-auto max-w-7xl px-6 lg:px-8">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-100px" }}
              transition={{ duration: 0.6 }}
              className="text-center mb-12"
            >
              <h2 className="text-3xl sm:text-4xl font-bold text-neon-navy">
                Related Projects
              </h2>
            </motion.div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {relatedProjects.map((project, i) => (
                <motion.div
                  key={project.href}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-50px" }}
                  transition={{ duration: 0.4, delay: i * 0.08 }}
                >
                  <Link
                    href={project.href}
                    className="studio-glass group flex items-center justify-between p-5 transition-colors hover:border-[#e7c6d9]"
                  >
                    <span className="font-semibold text-nebulosity group-hover:text-neon-navy transition-colors">
                      {project.title}
                    </span>
                    <ArrowRight className="h-4 w-4 text-wild-dove group-hover:text-neon-navy group-hover:translate-x-1 transition-all" />
                  </Link>
                </motion.div>
              ))}
            </div>
          </div>
        </section>
      )}

      {relatedResources && relatedResources.length > 0 && (
        <section className="bg-white px-6 pb-12 pt-4 lg:px-8" aria-labelledby="related-resources-heading">
          <div className="mx-auto max-w-7xl">
            <h2 id="related-resources-heading" className="mb-5 text-xl font-semibold text-neon-navy">More ways to plan your project</h2>
            <div className="flex flex-wrap gap-3">
              {relatedResources.map((resource) => (
                <Link key={resource.href} href={resource.href} className="inline-flex items-center gap-2 rounded-full border border-neon-navy/15 px-4 py-2 text-sm font-medium text-neon-navy hover:bg-sunset/40">
                  {resource.title}<ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* CTA — bold design */}
      <section className="py-24 bg-white">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="relative overflow-hidden rounded-[var(--studio-radius)] bg-[image:var(--studio-night)] p-8 sm:p-16"
          >
            {/* Decorative circles */}
            <div className="absolute top-0 right-0 w-64 h-64 bg-white/[0.03] rounded-full -translate-y-1/2 translate-x-1/3" />
            <div className="absolute bottom-0 left-0 w-48 h-48 bg-sunset/5 rounded-full translate-y-1/2 -translate-x-1/4" />

            <div className="relative z-10 text-center max-w-2xl mx-auto">
              {proof && (
                <figure className="studio-glass-dark mb-10 p-6 text-left">
                  <blockquote className="text-white/90 leading-relaxed">
                    “{proof.content}”
                  </blockquote>
                  <figcaption className="mt-4 text-sm text-white/60">
                    {proof.name && `${proof.name} · `}{proof.role}
                    {proof.services && <span className="mt-1 block">{proof.services}</span>}
                  </figcaption>
                </figure>
              )}
              <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">
                Ready to Get Started?
              </h2>
              <p className="text-white/40 mb-8 leading-relaxed">
                Let&apos;s discuss how our {title.toLowerCase()} services can
                help your business grow. Get in touch for a free consultation.
              </p>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                <Link
                  href={contactHref}
                  data-placement="cta"
                  className="group inline-flex items-center gap-2 px-8 py-3.5 bg-sunset text-neon-navy font-medium rounded-full hover:bg-white transition-all"
                >
                  {primaryCtaLabel ?? "Start a Project"}
                  <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
                </Link>
                <Link
                  href={secondaryCta?.href ?? "/services"}
                  className="inline-flex items-center gap-2 px-8 py-3.5 border border-white/10 text-white/60 font-medium rounded-full hover:bg-white/5 hover:text-white transition-all"
                >
                  {secondaryCta?.label ?? "View All Services"}
                </Link>
              </div>
              {!secondaryCta && ["website-development", "website-seo", "ecommerce"].includes(
                service,
              ) && (
                <Link
                  href={`/contact?intent=review&service=${service}#inquiry-form`}
                  data-placement="cta"
                  className="mt-6 inline-block text-sm text-white/80 underline"
                >
                  Already have a website? Get a free review.
                </Link>
              )}
            </div>
          </motion.div>
        </div>
      </section>
    </>
  );
}

function FeaturesSection({
  features,
  contactHref,
  ctaLabel,
}: {
  features: Feature[];
  contactHref: string;
  ctaLabel?: string;
}) {
  const [active, setActive] = useState(0);

  return (
    <section className="py-24 bg-white">
      <div className="mx-auto max-w-7xl px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <h2 className="text-3xl sm:text-4xl font-bold text-neon-navy">
            What We Offer
          </h2>
        </motion.div>

        <div className="grid lg:grid-cols-[1fr_1.2fr] gap-10">
          {/* Left — card list */}
          <div className="flex flex-col gap-3">
            {features.map((feature, i) => (
              <motion.button
                key={feature.title}
                initial={{ opacity: 0, x: -20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, margin: "-50px" }}
                transition={{
                  duration: 0.4,
                  delay: i * 0.06,
                  ease: [0.22, 1, 0.36, 1],
                }}
                onClick={() => setActive(i)}
                className={`group relative text-left p-5 rounded-2xl border transition-all duration-300 cursor-pointer ${
                  active === i
                    ? "bg-neon-navy border-neon-navy shadow-lg shadow-neon-navy/10"
                    : "bg-white border-black/5 hover:border-neon-navy/15 hover:bg-neon-navy/[0.02]"
                }`}
              >
                <div className="flex items-center gap-3">
                  <CheckCircle
                    className={`h-5 w-5 flex-shrink-0 transition-colors duration-300 ${
                      active === i
                        ? "text-sunset/70"
                        : "text-neon-navy/30 group-hover:text-neon-navy/60"
                    }`}
                  />
                  <h3
                    className={`font-semibold text-base transition-colors duration-300 ${
                      active === i ? "text-white" : "text-nebulosity"
                    }`}
                  >
                    {feature.title}
                  </h3>
                </div>
              </motion.button>
            ))}
          </div>

          {/* Right — expanded detail */}
          <div className="relative min-h-[280px] flex items-center">
            <AnimatePresence mode="wait">
              <motion.div
                key={active}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                className="p-8 sm:p-10 rounded-3xl bg-sunset/30 border border-black/5 w-full"
              >
                <div className="flex items-center gap-3 mb-4">
                  <div className="h-10 w-10 rounded-xl bg-neon-navy flex items-center justify-center">
                    <CheckCircle className="h-5 w-5 text-sunset" />
                  </div>
                  <h3 className="text-xl font-bold text-neon-navy">
                    {features[active].title}
                  </h3>
                </div>
                <p className="text-wild-dove leading-relaxed text-base">
                  {features[active].description}
                </p>
                <div className="mt-6">
                  <Link
                    href={contactHref}
                    data-placement="cta"
                    className="group inline-flex items-center gap-2 text-sm font-medium text-neon-navy hover:text-nebulosity transition-colors"
                  >
                    {ctaLabel ?? "Discuss this with us"}
                    <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
                  </Link>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}
