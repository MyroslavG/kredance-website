import Link from "next/link";
import { guides } from "@/lib/guides";
import { AdBudgetCalculator } from "@/components/ad-budget-calculator";
import { createGuideMetadata, GuideArticle } from "../_components/guide-article";
import styles from "../guides.module.css";

const guide = guides[5];
export const metadata = createGuideMetadata(guide);

const contents = [
  { id: "calculator", title: "Calculate your campaign budget" },
  { id: "how-it-works", title: "How the estimate works" },
  { id: "review", title: "Review your assumptions" },
] as const;

export default function FacebookAdsBudgetCalculatorPage() {
  return (
    <GuideArticle
      guide={guide}
      intro="Plan a Facebook or Instagram lead campaign in Canadian dollars. Enter your monthly advertising budget or the number of paying customers you want to acquire, then adjust your expected lead cost, sales conversion rate and campaign fees."
      takeaway="Use actual campaign and sales data when available. Start with the example numbers for a first scenario, then adjust them to reflect your service, market and capacity to follow up."
      contents={contents}
      cta={{
        title: "Want help planning your campaign?",
        description: "Share your service, location and available budget. We can review your campaign idea and the enquiry process before recommending a scope.",
        href: "/services/facebook-lead-generation#campaign-review",
        label: "Get a free campaign review",
        serviceHref: "/services/roofing-facebook-ads",
        serviceLabel: "Explore Facebook ads for roofers",
      }}
    >
      <section id="calculator" className={styles.section}>
        <h2>Calculate your Facebook Ads budget</h2>
        <p>Try a 30-day scenario with either a fixed amount of media spend or a customer acquisition goal. Change the inputs to see the estimates update immediately.</p>
        <AdBudgetCalculator />
      </section>

      <section id="how-it-works" className={styles.section}>
        <h2>How the budget estimate works</h2>
        <p>In budget mode, divide the planned advertising spend by your estimated media cost per lead. Multiply the resulting enquiries by the percentage that become customers. In goal mode, divide your target customer count by that percentage, then round the required enquiries up to a whole number and multiply by your cost per lead.</p>
        <p>The total campaign budget includes your media spend and the other campaign costs you enter. Divide it by the estimated paying customers to work out the full cost of acquiring a customer. Daily spend is the media budget divided by 30.</p>
        <div className={styles.example}>
          <h3>An example in CAD</h3>
          <p>With $600 in media spend, a $30 estimated cost per enquiry, a 10% enquiry-to-customer rate and $200 in other campaign costs, the model estimates 20 enquiries, two paying customers and $400 per acquired customer. A goal of two customers gives the same estimated $600 media budget using those assumptions.</p>
        </div>
      </section>

      <section id="review" className={styles.section}>
        <h2>Use the numbers to plan your next test</h2>
        <ul className={styles.checklist}>
          <li>Use the cost of an actual received enquiry for your cost-per-lead input. Remove duplicate or test submissions.</li>
          <li>Calculate the close rate from all enquiries and the number that become paying customers.</li>
          <li>Include the applicable campaign setup, management, creative and software expenses in your total costs for the period.</li>
          <li>Review how the acquisition cost compares with the profit and capacity of your business.</li>
        </ul>
        <p>Our <Link href="/guides/facebook-ads-cost-canada">Facebook Ads cost guide</Link> explains the components of a Canadian campaign budget and when to increase spend. For roofing companies, see how our <Link href="/services/roofing-facebook-ads">roofing advertising service</Link> connects the campaign to the estimate and follow-up process.</p>
      </section>
    </GuideArticle>
  );
}
