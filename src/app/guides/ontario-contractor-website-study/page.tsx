import Image from "next/image";
import Link from "next/link";
import { Download } from "lucide-react";
import { guides } from "@/lib/guides";
import { siteConfig } from "@/lib/site";
import study from "../../../../public/research/ontario-contractor-website-study-2026.json";
import { createGuideMetadata, GuideArticle } from "../_components/guide-article";
import styles from "../guides.module.css";
import researchStyles from "./study.module.css";

const guide = guides.find(({ slug }) => slug === "ontario-contractor-website-study")!;
export const metadata = createGuideMetadata(guide);

const { totals, byTrade } = study;
const chart = "/research/Kredance-Ontario-contractor-websites";
const studyUrl = `${siteConfig.url}${guide.path}`;
const citationDate = new Intl.DateTimeFormat("en-GB", {
  dateStyle: "long",
  timeZone: "UTC",
}).format(new Date(guide.published));
const metrics = [
  { label: "Clickable phone link", count: totals.phoneLink, detail: "On the homepage" },
  { label: "Quote or booking action", count: totals.quoteOrBookingAction, detail: "On the homepage" },
  { label: "Enquiry form pattern", count: totals.formPattern, detail: "On the homepage or a linked contact page" },
  { label: "Both phone and quote action", count: totals.bothPhoneAndAction, detail: "On the homepage" },
];

const contents = [
  { id: "findings", title: "Key findings" },
  { id: "by-trade", title: "Results by trade" },
  { id: "chart", title: "Chart and citation" },
  { id: "improvements", title: "What to check on your site" },
  { id: "methodology", title: "Methodology and limitations" },
] as const;

export default function OntarioContractorWebsiteStudy() {
  return (
    <GuideArticle
      guide={guide}
      intro="How straightforward is it for a potential customer to contact a contractor online? We reviewed 40 websites from directory listings across five Ontario cities, looking for the phone links, quote and booking actions, and enquiry forms that help a visitor take the next step."
      takeaway={`A phone link was detected on ${totals.phoneLink} of ${totals.websites} homepages. Only ${totals.bothPhoneAndAction} had both a phone link and an explicit quote or booking action in the returned HTML.`}
      contents={contents}
      cta={{
        title: "How does your website handle enquiries?",
        description: "We can review your website on mobile, check how visitors are guided towards a quote and suggest three practical improvements.",
        href: "/websites-for-contractors#website-review",
        label: "Get a free website review",
        serviceHref: "/websites-for-contractors",
        serviceLabel: "Explore contractor websites",
      }}
    >
      <section id="findings" className={styles.section}>
        <h2>What we found</h2>
        <div className={researchStyles.sampleDetails}>
          <span><strong>{totals.websites}</strong> websites</span>
          <span><strong>{byTrade.length}</strong> trades</span>
          <span><strong>{study.byDirectoryCity.length}</strong> directory cities</span>
        </div>
        <div className={researchStyles.metrics}>
          {metrics.map(({ label, count, detail }) => (
            <div key={label} className={researchStyles.metric}>
              <h3>{label}</h3>
              <div className={researchStyles.value}><strong>{count * 100 / totals.websites}%</strong><span>{count} of {totals.websites}</span></div>
              <div className={researchStyles.track} aria-hidden="true"><span style={{ width: `${count / totals.websites * 100}%` }} /></div>
              <p>{detail}</p>
            </div>
          ))}
        </div>
        <p>Eight homepages had no detectable telephone link. Seventeen had no detectable link or button explicitly offering a quote, estimate, booking, service request or consultation. Other contact options may have been present.</p>
        <p>We found enquiry-form markup on {totals.homepageFormPattern} homepages and on a further {totals.formPattern - totals.homepageFormPattern} sites after following contact or quote links. A form&rsquo;s presence alone cannot tell us whether it works or reaches the right person.</p>
        <p className={researchStyles.note}>All figures describe this sample and the HTML returned on 22 December 2026. See the methodology below for what the review can establish.</p>
      </section>

      <section id="by-trade" className={styles.section}>
        <h2>Results across four trades</h2>
        <p>We used an equal sample of ten sites in each trade. The table shows how many sites had each feature detected.</p>
        <div className={researchStyles.tableWrap}>
          <table className={researchStyles.table}>
            <caption>Counts of websites with each feature detected</caption>
            <thead>
              <tr><th scope="col">Trade</th><th scope="col">Phone link</th><th scope="col">Quote or booking</th><th scope="col">Form pattern</th></tr>
            </thead>
            <tbody>
              {byTrade.map((row) => (
                <tr key={row.trade}><th scope="row">{row.trade}</th><td>{row.phoneLink}/{row.websites}</td><td>{row.quoteOrBookingAction}/{row.websites}</td><td>{row.formPattern}/{row.websites}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
        <p>In this sample, eight HVAC homepages and three general contracting homepages had an explicit quote or booking action. Different trade websites may serve different customer needs, including emergency calls, longer planning cycles or commercial work. Ten observations per trade are too few to infer a province-wide ranking.</p>
      </section>

      <section id="chart" className={styles.section}>
        <h2>Chart and citation</h2>
        <figure>
          <a href={`${chart}.png`} className={researchStyles.preview} aria-label="Open the full-size contractor website chart">
            <Image
              src={`${chart}.png`}
              alt="Contact options on Ontario contractor homepages, overall and by trade"
              width={1836}
              height={2376}
              sizes="(max-width: 800px) 94vw, 740px"
            />
          </a>
          <figcaption className={researchStyles.caption}>
            Of {totals.websites} homepages, {totals.bothPhoneAndAction} had both a phone link and a quote or booking option,{" "}
            {totals.phoneLink - totals.bothPhoneAndAction} had only a phone link,{" "}
            {totals.quoteOrBookingAction - totals.bothPhoneAndAction} had only a quote or booking option and{" "}
            {totals.websites - totals.phoneLink - totals.quoteOrBookingAction + totals.bothPhoneAndAction} had neither.
            We checked the HTML only, so we may have missed options loaded by JavaScript.
            This small, non-random sample cannot represent all Ontario contractors.
          </figcaption>
        </figure>
        <div className={researchStyles.downloads}>
          <a href={`${chart}.png`} download className={researchStyles.download}><Download size={17} aria-hidden="true" /> Download chart (PNG)</a>
          <a href={`${chart}.pdf`} download className={researchStyles.download}><Download size={17} aria-hidden="true" /> Download chart (PDF)</a>
          <a href="/research/ontario-contractor-website-study-2026.json" download className={researchStyles.download}><Download size={17} aria-hidden="true" /> Aggregate data (JSON)</a>
        </div>
        <h3>Suggested citation</h3>
        <p className={researchStyles.citation}>
          {study.publisher}. <cite>{guide.title}</cite>. {citationDate}.{" "}
          <a href={studyUrl}>{studyUrl}</a>
        </p>
      </section>

      <section id="improvements" className={styles.section}>
        <h2>Three checks for your own website</h2>
        <ol>
          <li><strong>Make the phone number tappable.</strong> Try calling from your homepage and a service page on a phone. Check that the right number is shown and that the action is easy to find.</li>
          <li><strong>Give visitors a clear next step.</strong> Offer an estimate, inspection or service booking with wording that fits the jobs you accept. Make it clear what happens after a customer contacts you.</li>
          <li><strong>Test the complete enquiry journey.</strong> Submit a test on your own website, check that it reaches your team, and record whether the resulting enquiries turn into consultations or jobs.</li>
        </ol>
        <p>Our <Link href="/guides/contractor-website-checklist">contractor website checklist</Link> covers service pages, project photos, quote requests and measuring enquiries in more detail.</p>
        <p>Try our <Link href="/guides/website-audit-tool">free website audit tool</Link> to apply eight practical checks to your own site and get a personalised plan.</p>
      </section>

      <section id="methodology" className={styles.section}>
        <h2>Methodology and limitations</h2>
        <p>Kredance carried out the review on 22 December 2026. We sourced businesses from the <a href="https://ontariobusinessdirectory.ca/">Ontario Business Directory</a>, using its roofing, plumbing, HVAC and general contractor listings for Ottawa, Toronto, Guelph, London and Kingston. City and trade refer to the directory classifications.</p>
        <p>From each of the twenty city and trade combinations, we selected the first two accessible, distinct company-branded websites encountered in the listings. We attempted {study.attemptedWebsites} websites to obtain {totals.websites} usable homepages. Two attempts failed with HTTP responses that the research script could not retrieve. Companies offering several services were counted once, under the selected category.</p>
        <h3>How we measured each feature</h3>
        <ul>
          <li><strong>Phone link.</strong> A homepage telephone link containing a North American phone number.</li>
          <li><strong>Quote or booking action.</strong> A labeled homepage link or button offering a quote, estimate, service request, consultation or booking. We reviewed the detected labels.</li>
          <li><strong>Enquiry form pattern.</strong> Form markup containing contact fields and enquiry details, or both phone and email fields. We checked the homepage and, where the pattern was absent, up to two linked pages on the same site associated with a contact or quote action. In total, we checked {study.secondaryPagesChecked} additional pages.</li>
        </ul>
        <p>We examined the HTML returned by the websites. Client-side widgets may be missed, and a detected element may be hidden by styling. We did not submit enquiries, check message delivery, assess screen layouts, measure traffic or establish conversion rates. The sample was non-random, so these findings should be read as a snapshot of the reviewed websites.</p>
        <p>Results are aggregated to avoid identifying individual businesses. Kredance provides website and lead-generation services and conducted this study as its own research. The company-level observations and source records were retained for verification.</p>
      </section>
    </GuideArticle>
  );
}
