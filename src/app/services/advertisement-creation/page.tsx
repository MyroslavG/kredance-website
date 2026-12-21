import { createPageMetadata } from "@/lib/metadata";
import { ServiceDetail } from "@/components/service-detail";

export const metadata = createPageMetadata({
  path: "/services/advertisement-creation",
  title: "Digital Advertising — Facebook & Google Ads | Kredance",
  description:
    "Facebook and Google Ads management for businesses, with campaign creative, enquiry forms and conversion tracking. Discuss a campaign with Kredance.",
});

export default function AdvertisementCreationPage() {
  return (
    <div className="flex-1 bg-white">
      <ServiceDetail
        title="Digital Advertising"
        subtitle="The right message. A clear next step."
        description="We plan and manage Facebook and Google Ads for businesses that want more relevant customer enquiries. From construction and home services to beauty and other service businesses, we connect the campaign, creative and enquiry process around your offer."
        primaryCtaLabel="Discuss my campaign"
        secondaryCta={{
          label: "See a campaign we built",
          href: "/portfolio/roofing-lead-generation#the-ad",
        }}
        features={[
          {
            title: "Facebook Lead Campaigns",
            description:
              "A campaign built around your offer, with video creative, an enquiry form, and a tested handoff to your team.",
          },
          {
            title: "Google Search Ads",
            description:
              "Keyword research, ad copy, campaign setup, and conversion tracking for people searching for your services.",
          },
          {
            title: "Ad Creative",
            description:
              "Copy, static designs, and video edits using your brand and project assets, prepared for the placements agreed in your brief.",
          },
          {
            title: "Tracking & Review",
            description:
              "We agree what counts as a useful enquiry, check tracking and lead delivery, and use the available campaign data to guide the next changes.",
          },
        ]}
        process={[
          {
            step: "1",
            title: "Agree on the Plan",
            description:
              "We define your offer, audience, channel, scope, and budget. Advertising spend is separate from our work and paid through your ad account.",
          },
          {
            step: "2",
            title: "Review the Creative",
            description:
              "You review the message, visuals, and call to action before launch. We confirm what assets and account access are needed.",
          },
          {
            step: "3",
            title: "Build & Test",
            description:
              "We set up the agreed campaign and check its destination, tracking, and enquiry flow with test submissions where relevant.",
          },
          {
            step: "4",
            title: "Launch & Review",
            description:
              "We launch with the approved budget and review the available results. Ongoing management, reporting, and creative updates are agreed in the scope.",
          },
        ]}
        relatedProjects={[
          { title: "Roofing Lead Generation", href: "/portfolio/roofing-lead-generation", image: "/images/lead-generation-flow.svg" },
          { title: "Fidan Construction — Website & Google Ads", href: "/portfolio/fidan-construction" },
          { title: "Skyline Flow Website & Ads", href: "/portfolio/skyline-flow" },
        ]}
        relatedResources={[
          { title: "Facebook Ads for roofing companies", href: "/services/roofing-facebook-ads" },
          { title: "Calculate a Facebook Ads budget", href: "/guides/facebook-ads-budget-calculator#calculator" },
          { title: "How much do Facebook ads cost in Canada?", href: "/guides/facebook-ads-cost-canada" },
          { title: "Facebook lead generation for service businesses", href: "/services/facebook-lead-generation" },
          { title: "Google Ads campaign management", href: "/services/google-ads" },
          { title: "Facebook campaign handoff checklist", href: "/guides/facebook-lead-handoff-checklist" },
          { title: "Websites for contractors", href: "/websites-for-contractors" },
        ]}
      />
    </div>
  );
}
