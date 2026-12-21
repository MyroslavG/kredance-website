import Link from "next/link";
import { ArrowRight, Check, Film, ClipboardList, Send } from "lucide-react";
import { createPageMetadata } from "@/lib/metadata";
import { siteConfig } from "@/lib/site";
import { BreadcrumbJsonLd } from "@/components/breadcrumb-json-ld";
import { CampaignHandoff, LeadGenerationCta } from "@/components/lead-generation";
import { CampaignReviewForm } from "@/components/campaign-review-form";
import styles from "@/components/lead-generation.module.css";

const path = "/services/roofing-facebook-ads";
const description = "Facebook and Instagram ads for roofing companies in Canada. Generate roof replacement, repair and inspection enquiries and deliver them to your team.";

export const metadata = createPageMetadata({
  path,
  title: "Facebook Ads for Roofers in Canada | Kredance",
  description,
});

const steps = [
  { icon: Film, title: "Show the roofs you want to work on", text: "Use your project photos and videos to promote a specific service, such as metal roofing, roof replacements or inspections. We agree on your service area and campaign budget." },
  { icon: ClipboardList, title: "Capture useful estimate requests", text: "A Facebook or Instagram lead form asks about the homeowner’s location, roofing needs and contact details, giving your team useful context for the first call." },
  { icon: Send, title: "Send enquiries straight to your team", text: "Receive enquiries in your agreed inbox or notification channel. We test the delivery and set up a way to find requests again if a notification is missed." },
];

const faqs = [
  ["How much should a roofer spend on Facebook ads?", "A suitable budget depends on the jobs you want, your service area, lead cost and how many enquiries become paying customers. We scope setup and management separately. You approve and pay the media budget through your Meta Ads account."],
  ["What kind of roofing leads can the campaign target?", "We can plan campaigns around roof replacements, metal roofing, inspections or repairs, depending on your offer, project capacity and geographic coverage. The messages and questions are agreed with your team."],
  ["Do I need a new website to get roofing enquiries?", "A campaign can use an Instant Form on Facebook or Instagram. A useful website can also help homeowners review your services, project work and contact information before requesting an estimate."],
  ["What happens after someone fills out the form?", "The enquiry is sent to an agreed destination with the details collected by the form. Your team follows up to confirm the work is a fit, arrange the next step and record the outcome."],
  ["Can you guarantee a number of leads or jobs?", "Campaign results depend on your service, market, creative, budget and follow-up. We review the quality and cost of the enquiries and adjust the campaign based on evidence."],
];

export default function RoofingFacebookAdsPage() {
  const schema = {
    "@context": "https://schema.org",
    "@type": "Service",
    name: "Facebook Ads for Roofing Companies",
    serviceType: "Facebook and Instagram lead generation for roofing contractors",
    description,
    url: siteConfig.url + path,
    provider: { "@type": "Organization", "@id": siteConfig.url + "/#organization", name: siteConfig.name },
  };

  return (
    <div className={styles.page}>
      <BreadcrumbJsonLd sectionName="Services" sectionPath="/services" currentName="Facebook Ads for Roofers" />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }} />

      <section className={styles.hero + " " + styles.conversionHero}>
        <div className={styles.container}><div className={styles.conversionGrid}>
          <div>
            <h1>Facebook ads for <em>roofing companies.</em></h1>
            <p className={styles.intro}>Get your roofing work in front of homeowners and turn interest into estimate requests delivered to your team. We build and manage campaigns for roofers in Ontario and across Canada.</p>
            <ul className={styles.heroBenefits}>
              <li><Check size={17} aria-hidden="true" />Promote the roofing jobs you actually want</li>
              <li><Check size={17} aria-hidden="true" />Collect homeowner and property details in one step</li>
              <li><Check size={17} aria-hidden="true" />Receive enquiries with a tested, direct handoff</li>
            </ul>
            <div className={styles.actions}>
              <a href="#campaign-review" className={styles.primaryButton}>Get more roofing enquiries <ArrowRight size={17} aria-hidden="true" /></a>
              <Link href="/guides/facebook-ads-budget-calculator#calculator" className={styles.textLink}>Calculate your ad budget <ArrowRight size={16} aria-hidden="true" /></Link>
            </div>
          </div>
          <CampaignReviewForm subject="Free roofing Facebook campaign review" />
        </div></div>
      </section>

      <section className={styles.section}>
        <div className={styles.container}>
          <div className={styles.sectionHeading}>
            <h2>Built around the roofing jobs you want.</h2>
            <p>We connect the offer, ad, enquiry form and follow-up so your team has a practical way to handle requests from interested homeowners.</p>
          </div>
          <ol className={styles.flow} aria-label="Roofing advertising process">
            {steps.map(({ icon: Icon, title, text }) => (
              <li className={styles.flowStep} key={title}>
                <div className={styles.flowStepTop}><Icon size={28} strokeWidth={1.5} aria-hidden="true" /></div>
                <h3>{title}</h3>
                <p>{text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className={styles.caseFeature}>
        <div className={styles.container + " " + styles.caseGrid}>
          <div>
            <h2>See a real roofing campaign.</h2>
            <p className={styles.bodyText}>For a roofing business, Kredance simplified the path from Facebook ad to enquiry. Homeowners could complete an Instant Form, and the business owner received the details in Telegram through an automated handoff.</p>
            <p className={styles.bodyText}>We tested the full delivery with sample submissions before handing over the campaign. The workflow gives the owner a clear place to review and follow up with enquiries.</p>
            <Link href="/portfolio/roofing-lead-generation" className={styles.textLink}>Read the roofing case study <ArrowRight size={17} aria-hidden="true" /></Link>
          </div>
          <CampaignHandoff />
        </div>
      </section>

      <section className={styles.section}>
        <div className={styles.container + " " + styles.caseGrid}>
          <div>
            <h2>Plan a budget around your business.</h2>
            <p className={styles.bodyText + " " + styles.faqIntro}>How many roofing jobs can your team take on, and what is each new customer worth to you? Use those answers and your own lead costs to plan a campaign.</p>
            <div className={styles.actions}>
              <Link href="/guides/facebook-ads-budget-calculator#calculator" className={styles.primaryButton}>Try the budget calculator <ArrowRight size={17} aria-hidden="true" /></Link>
              <Link href="/guides/facebook-ads-cost-canada" className={styles.textLink}>See the Canadian cost guide <ArrowRight size={16} aria-hidden="true" /></Link>
            </div>
          </div>
          <div className={styles.casePanel}>
            <h3 className={styles.resultHeading}>What we agree before launch</h3>
            <ul className={styles.deliverableList}>
              {["The roofing service and geographic area you want to focus on", "Creative and a form that collect useful job details", "Campaign budget, ownership and the enquiry destination", "How we review qualified enquiries, estimates and paying jobs"].map((item) => <li key={item}><Check size={16} aria-hidden="true" />{item}</li>)}
            </ul>
            <p className={styles.smallNote}>Your ad spend is paid separately. Setup, creative, management and reporting are scoped to your business.</p>
          </div>
        </div>
      </section>

      <section className={styles.section + " " + styles.faq}>
        <div className={styles.container + " " + styles.scope}>
          <div>
            <h2>Before your campaign starts.</h2>
            <p className={styles.bodyText + " " + styles.faqIntro}>We can also help with <Link href="/websites-for-contractors" className={styles.textLink}>websites for contractors</Link> and <Link href="/services/facebook-lead-generation" className={styles.textLink}>Facebook lead generation</Link> for other services.</p>
          </div>
          <div>{faqs.map(([question, answer]) => <details key={question}><summary>{question}</summary><p>{answer}</p></details>)}</div>
        </div>
      </section>

      <LeadGenerationCta inline />
    </div>
  );
}
