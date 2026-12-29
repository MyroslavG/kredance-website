"use client";

import { Suspense, useRef } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { CalendlyEmbed } from "@/components/calendly-embed";
import { trackSite } from "@/lib/engagement/client";
import { cleanService, serviceOptions } from "@/lib/engagement/shared";
import { useLeadForm } from "@/lib/leads/use-lead-form";

const inputClass =
  "mt-2 w-full rounded-2xl border border-white/25 bg-white/10 px-4 py-3 text-base text-white placeholder:text-white/55 focus:outline-2 focus:outline-sunset";

export function Contact() {
  return (
    <Suspense fallback={
      <section id="inquiry-form" className="editorial-band px-6 pt-safe-32 pb-24 text-sunset scroll-mt-24">
        <div className="mx-auto max-w-6xl">
          <h1 className="text-4xl font-bold">Get in touch</h1>
          <p role="status" className="mt-6">Loading the enquiry form…</p>
          <a href="mailto:myroslav@kredance.com" className="mt-4 inline-block underline">myroslav@kredance.com</a>
        </div>
      </section>
    }>
      <ContactWithParams />
    </Suspense>
  );
}

function ContactWithParams() {
  const params = useSearchParams();
  const intent = params.get("intent");
  const initialService = cleanService(params.get("service"));
  return (
    <ContactForm
      key={`${intent}:${initialService}`}
      intent={intent}
      initialService={initialService}
    />
  );
}
function ContactForm({
  intent,
  initialService,
}: {
  intent: string | null;
  initialService: string;
}) {
  const review = intent === "review";
  const quote = intent === "quote";
  const started = useRef(false);
  const { submit, onInput, status, error } = useLeadForm({
    kind: review ? "website_review" : "contact", service: initialService,
    subject: quote ? "Free quote request" : undefined,
    placement: "contact", location: "contact",
  });
  return (
    <>
      <section
        id="inquiry-form"
        className="editorial-band px-6 pt-safe-28 pb-16 sm:pt-safe-32 sm:pb-24 scroll-mt-24"
      >
        <div className="mx-auto grid max-w-6xl gap-8 lg:gap-x-16 lg:grid-cols-2">
          <div className="text-sunset">
            <h1 className="text-4xl sm:text-5xl font-bold leading-tight">
              {quote ? "Get a free quote." : review
                ? "Get three ideas for a better website."
                : "What would you like to build?"}
            </h1>
            <p className="mt-6 text-lg text-sunset/70">
              {quote
                ? "Tell us about your business and whether you need a website, ads or both. We’ll email you within one business day with an estimate or a few questions to work out the price. No call required."
                : review
                ? "Share your website. We’ll send three practical improvements within one business day. No call required."
                : "Tell us a little about your project. We’ll reply within one business day with a useful next step."}
            </p>
          </div>
          {status === "sent" ? (
            <div
              role="status"
              className="studio-glass-dark h-fit p-8 text-sunset"
            >
              <h2 className="text-2xl font-semibold">
                Your {quote ? "quote request" : review ? "review request" : "message"} is in.
              </h2>
              <p className="mt-4">
                We’ve saved your request and will reply within one business day.
                You don’t need to submit it again.
              </p>
              <a href="#book-a-call" className="mt-6 inline-block underline">
                You can also book a free consultation.
              </a>
            </div>
          ) : (
            <form
              onSubmit={submit}
              onInput={onInput}
              onChange={() => {
                if (!started.current) {
                  started.current = true;
                  trackSite("form_start", initialService, "contact");
                }
              }}
              data-clarity-mask="true"
              aria-label={
                quote ? "Request a free quote" : review ? "Request a website review" : "Project inquiry"
              }
              className="studio-glass-dark p-6 text-sunset sm:p-8"
            >
              <fieldset disabled={status === "sending"} className="space-y-5">
                <div className="grid sm:grid-cols-2 gap-5">
                  <label className="block text-sm">
                    Name
                    <input
                      className={inputClass}
                      name="name"
                      autoComplete="name"
                      required
                      minLength={2}
                      maxLength={100}
                    />
                  </label>
                  <label className="block text-sm">
                    Email
                    <input
                      className={inputClass}
                      name="email"
                      type="email"
                      autoComplete="email"
                      required
                      maxLength={254}
                    />
                  </label>
                </div>
                {quote ? null : review ? (
                  <input type="hidden" name="service" value={initialService || "website-development"} />
                ) : <label className="block text-sm">
                  Service
                  <select
                    key={initialService}
                    name="service"
                    defaultValue={initialService}
                    className={`${inputClass} [&>option]:bg-nebulosity`}
                  >
                    <option value="">Not sure yet</option>
                    {serviceOptions.map(([slug, label]) => (
                      <option key={slug} value={slug}>
                        {label}
                      </option>
                    ))}
                  </select>
                </label>}
                {!quote && <label className="block text-sm">
                  Website {review ? "" : "(optional — leave blank if you don’t have one)"}
                  <input
                    className={inputClass}
                    name="website"
                    inputMode="url"
                    autoComplete="url"
                    required={review}
                    minLength={4}
                    maxLength={500}
                    placeholder="yourbusiness.ca"
                  />
                </label>}
                <label className="block text-sm">
                  {quote ? "What would you like a quote for?" : review
                    ? "Anything you’d like us to look at? (optional)"
                    : "Tell us about your project"}
                  <textarea
                    className={inputClass}
                    name="message"
                    rows={4}
                    required={!review}
                    minLength={10}
                    maxLength={2000}
                    placeholder={
                      quote ? "I run a plumbing business in Ottawa and need a website where customers can book a visit." : review
                        ? "For example: help visitors request a quote."
                        : "What do you need, and when would you like to start?"
                    }
                  />
                </label>
                <div
                  aria-hidden="true"
                  className="absolute -left-[10000px] h-px w-px overflow-hidden"
                >
                  <label>
                    Company fax
                    <input
                      name="companyFax"
                      tabIndex={-1}
                      autoComplete="off"
                      readOnly
                      data-1p-ignore="true"
                      data-lpignore="true"
                    />
                  </label>
                </div>
                <button
                  disabled={status === "sending"}
                  className="studio-button studio-button--light w-full disabled:opacity-60"
                >
                  {status === "sending"
                    ? "Saving your request…"
                    : quote ? "Request my free quote" : review
                      ? "Get my free website review"
                      : "Send message"}
                </button>
              </fieldset>
              {error && (
                <p role="alert" className="mt-4 text-red-200">
                  {error} You can also <a href="mailto:myroslav@kredance.com" className="underline">email us directly</a>.
                </p>
              )}
              <p className="mt-4 text-xs text-sunset/60">
                We use these details to respond to your request. No marketing
                subscription.{" "}
                <Link href="/privacy" className="underline">
                  Privacy policy
                </Link>
              </p>
            </form>
          )}
          <div className="lg:col-span-2 border-t border-white/15 pt-6 text-sm text-sunset/75">
            <div className="flex flex-wrap gap-x-6 gap-y-3">
              <a href="mailto:myroslav@kredance.com" className="underline underline-offset-4">myroslav@kredance.com</a>
              <a href="tel:+14384973894" className="underline underline-offset-4">+1 (438) 497-3894</a>
              <a href="#book-a-call" className="underline underline-offset-4">Prefer a call? Choose a time</a>
            </div>
            <p className="mt-4">
              {review ? (
                <Link href="/contact#inquiry-form" className="underline underline-offset-4">Have a new project instead?</Link>
              ) : (
                <Link href="/contact?intent=review#inquiry-form" className="underline underline-offset-4">Already have a website? Request a free review.</Link>
              )}
            </p>
          </div>
        </div>
      </section>
      <section
        id="book-a-call"
        className="editorial-index scroll-mt-24 px-6 pt-14 pb-24 sm:pt-16 lg:pt-20"
      >
        <div className="mx-auto max-w-5xl">
          <h2 className="text-center text-3xl font-bold text-nebulosity">
            Schedule a free consultation
          </h2>
          <p className="mt-3 mb-8 text-center text-wild-dove">
            A 30-minute conversation about your project.
          </p>
          <CalendlyEmbed />
        </div>
      </section>
    </>
  );
}
