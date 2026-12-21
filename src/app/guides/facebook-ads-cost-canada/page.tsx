import Link from "next/link";
import { guides } from "@/lib/guides";
import { createGuideMetadata, GuideArticle } from "../_components/guide-article";
import styles from "../guides.module.css";

const guide = guides[4];
export const metadata = createGuideMetadata(guide);

const contents = [
  { id: "daily-budget", title: "Daily and monthly ad budgets" },
  { id: "campaign-cost", title: "Setup, creative and management" },
  { id: "cost-per-lead", title: "Cost per lead and customer" },
  { id: "contractors", title: "Planning ads for contractors" },
  { id: "increase-budget", title: "When to increase your budget" },
] as const;

export default function FacebookAdsCostCanadaPage() {
  return (
    <GuideArticle
      guide={guide}
      intro="Roofers, plumbers and renovation businesses often ask how much they should spend on Facebook and Instagram advertising. The answer depends on the jobs you want, your service area and what a new customer is worth. Here’s a practical way to plan a first campaign in Canadian dollars."
      takeaway="A starting experiment might allocate $10–$30 CAD per day in ad spend ($300–$900 over 30 days) to one service and area. Treat this as a planning example, with agency fees and creative costs budgeted separately. The right budget depends on the cost and quality of the enquiries your campaign actually produces."
      contents={contents}
      cta={{
        title: "Work out a budget for your next campaign.",
        description: "Tell us which jobs you want more of, where you work and your available budget. We’ll review your offer and enquiry flow before recommending a campaign scope.",
        href: "/services/facebook-lead-generation#campaign-review",
        label: "Get a free campaign review",
        serviceHref: "/services/facebook-lead-generation",
        serviceLabel: "Explore Facebook lead generation",
      }}
    >
      <section id="daily-budget" className={styles.section}>
        <h2>How much should contractors spend on Facebook ads?</h2>
        <p>Start with one service people can understand and a geographic area your team can cover. Decide how much you can comfortably test for a full period. The numbers below are example media budgets for a 30-day campaign.</p>
        <div className={styles.brief}><dl>
          <dt>$10/day</dt><dd><strong>$300 for 30 days.</strong> A small trial for a focused offer. You may need a longer test to collect useful data if a relevant lead costs more than expected.</dd>
          <dt>$20/day</dt><dd><strong>$600 for 30 days.</strong> More room to collect enquiries and compare a small set of ad creatives while keeping the same offer and area.</dd>
          <dt>$40/day</dt><dd><strong>$1,200 for 30 days.</strong> An option when you have validated the offer or can sustain a larger test and your team has capacity to respond.</dd>
        </dl></div>
        <p>Actual costs are determined through Meta’s advertising auction. Daily budgets are averages and spending can vary by day. A lifetime budget lets you plan spending across a scheduled campaign period. Check the account currency, taxes, schedule and available controls before launching. <a href="https://www.facebook.com/business/help/214319341922580">Meta’s advertising budget guidance</a>.</p>
        <p>If you have a limited budget, resist spreading it across different trades, cities and offers at once. Concentrate the test on an audience and service you can realistically serve.</p>
        <p>Need help choosing an offer and starting budget? <Link href="/services/facebook-lead-generation#campaign-review">Request a free campaign review.</Link></p>
        <div className={styles.example}>
          <h3>Try your own advertising budget</h3>
          <p>Use the <Link href="/guides/facebook-ads-budget-calculator#calculator">interactive Facebook Ads budget calculator</Link> to start with a monthly spend or customer goal and calculate enquiries, ad spend and acquisition cost in CAD.</p>
        </div>
      </section>

      <section id="campaign-cost" className={styles.section}>
        <h2>What goes into the total cost of Facebook advertising?</h2>
        <p>Before you agree to an advertising proposal, find out how these expenses are handled.</p>
        <ul>
          <li><strong>Ad spend.</strong> Money charged by Meta to your advertising account for delivering your ads.</li>
          <li><strong>Campaign setup.</strong> Planning the offer, audience, ads, form, tracking and delivery of incoming enquiries.</li>
          <li><strong>Creative.</strong> Producing or editing ad images, project videos and copy.</li>
          <li><strong>Ongoing management.</strong> Monitoring performance, reviewing enquiries, testing improvements and reporting on results.</li>
          <li><strong>Lead delivery.</strong> Any paid tools needed to send enquiries to your team or record their status.</li>
        </ul>
        <p>At Kredance, we agree on the setup and management scope with you, and you pay advertising spend separately through your Meta account. Keeping these amounts visible helps you calculate what acquiring customers costs your business.</p>
      </section>

      <section id="cost-per-lead" className={styles.section}>
        <h2>How do you calculate cost per lead on Facebook?</h2>
        <p>Cost per lead (CPL) is your advertising spend divided by the number of enquiries received. The amount you can afford per lead depends on how many enquiries turn into paying jobs and how much profit those jobs contribute.</p>
        <p>Here is a hypothetical 30-day example. Imagine a contractor spends $600 on Meta ads and $200 on related campaign work. The numbers below illustrate the maths using assumed outcomes.</p>
        <div className={styles.brief}><dl>
          <dt>20 enquiries</dt><dd>$600 ÷ 20 = <strong>$30 media cost per lead</strong></dd>
          <dt>10 qualified enquiries</dt><dd>$600 ÷ 10 = $60 media cost per qualified enquiry</dd>
          <dt>5 estimates booked</dt><dd>$600 ÷ 5 = $120 media cost per booked estimate</dd>
          <dt>2 paying customers</dt><dd>($600 + $200) ÷ 2 = <strong>$400 customer acquisition cost</strong></dd>
        </dl></div>
        <p>The example uses hypothetical costs and outcomes to demonstrate the calculations.</p>
        <h3>Set an affordable acquisition cost before launch</h3>
        <p>Estimate the gross profit per job after materials and labour, decide how much of that profit you are comfortable investing in acquiring the customer, then use your own sales history to estimate the enquiry-to-customer rate. If you target a maximum $400 acquisition cost and expect 10% of enquiries to become paying jobs, your target all-in cost per enquiry is $40. Include your share of campaign fees in that calculation.</p>
      </section>

      <section id="contractors" className={styles.section}>
        <h2>Facebook ads for roofers, plumbers and other contractors</h2>
        <p>One budget will suit a different mix of work depending on what your business sells. Choose the service that has demand, sufficient margin and room in the schedule.</p>
        <ul>
          <li><strong>Roofing.</strong> Consider an inspection or roof replacement estimate, with genuine project photos or short videos and questions about the property’s location and work needed. See our <Link href="/services/roofing-facebook-ads">Facebook Ads service for roofing companies</Link>.</li>
          <li><strong>Plumbing.</strong> Promote a specific service such as a bathroom renovation or an installation. Include the service area. Emergency work may also benefit from a search campaign that reaches people already looking for immediate help.</li>
          <li><strong>Renovation and HVAC.</strong> Advertise the project type you want to book and ask about timing, location and relevant job details.</li>
        </ul>
        <div className={styles.example}>
          <h3>From ad to the business owner</h3>
          <p>For a <Link href="/portfolio/roofing-lead-generation">roofing company’s lead-generation project</Link>, Kredance connected a Facebook campaign to an Instant Form and automatic notifications to the business owner. It allowed prospective customers to share project and contact details directly through the form, with a tested route to the person who follows up.</p>
          <p>Meta explains the lead generation options available through its <a href="https://www.facebook.com/business/help/761812391313386">Instant Forms guidance</a>. Our <Link href="/guides/facebook-lead-handoff-checklist">campaign handoff checklist</Link> covers what to test before launch.</p>
        </div>
      </section>

      <section id="increase-budget" className={styles.section}>
        <h2>When should you increase your Facebook Ads budget?</h2>
        <p>Review the campaign with the person who actually calls or messages the enquiries. Check whether the requests fit your services, whether the team can reach them and how many become estimates and paying customers. Track customer acquisition cost using your full campaign expenses.</p>
        <ul className={styles.checklist}>
          <li>Enquiries are reaching the right team member, with the contact and job details they need.</li>
          <li>Your team has contacted the enquiries and recorded whether the jobs are a fit.</li>
          <li>The campaign has collected enough evidence to assess the cost of getting a paying customer.</li>
          <li>You have enough time and capacity to serve more customers.</li>
        </ul>
        <p>If the campaign is producing poor-fit enquiries, review the offer, form, location and creative before increasing spend. If your customers want to research your work before contacting you, a <Link href="/websites-for-contractors">contractor website</Link> can help show your services and projects. Our <Link href="/guides/website-cost-canada">website cost guide</Link> covers that part of the budget.</p>
      </section>
    </GuideArticle>
  );
}
