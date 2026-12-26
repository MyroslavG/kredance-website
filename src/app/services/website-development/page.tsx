import { createPageMetadata } from "@/lib/metadata";
import { ServiceDetail } from "@/components/service-detail";
import { WebsiteBuilderDemo } from "@/components/demos/website-builder-demo";

export const metadata = createPageMetadata({
  path: "/services/website-development",
  title: "Custom Website Design & Development for Businesses | Kredance",
  description:
    "Business website design and development, with mobile-friendly pages, enquiry forms and search setup. Serving Toronto, Ottawa and businesses beyond Ontario.",
});

export default function WebsiteDevelopmentPage() {
  return (
    <div className="flex-1 bg-white">
      <ServiceDetail
        title="Website Design & Development"
        subtitle="Designed around your business. Built for your customers."
        description="We design and develop websites for businesses that need a clearer way to attract customers, explain their services and receive enquiries. From Toronto and Ottawa service businesses to online stores, every project is scoped around your content, audience and next steps."
        primaryCtaLabel="Discuss my website"
        secondaryCta={{
          label: "Get a free website review",
          href: "/contact?service=website-development&intent=review#inquiry-form",
        }}
        features={[
          {
            title: "Pages with a Clear Purpose",
            description:
              "We organize your services, work, and contact information into pages that help visitors understand your business and find their next step.",
          },
          {
            title: "Responsive Design",
            description:
              "Layouts, navigation, and forms designed for phones and larger screens, with checks across common screen sizes and browsers.",
          },
          {
            title: "Performance Optimization",
            description:
              "We optimize images, loading, and rendering, then check performance before launch to identify issues that could slow visitors down.",
          },
          {
            title: "Content You Can Update",
            description:
              "When you need to manage content, we include a suitable editing system in the scope and show your team how to update the agreed pages.",
          },
          {
            title: "Forms & Useful Integrations",
            description:
              "Enquiry forms, booking tools, or other integrations can be included around your workflow. We agree on the connections and test them before handoff.",
          },
          {
            title: "Accessibility & Standards",
            description:
              "We build with structured headings, labelled forms, and keyboard navigation, and check the agreed customer journeys for accessibility issues.",
          },
        ]}
        process={[
          {
            step: "1",
            title: "Agree on the Scope",
            description:
              "We define the goals, pages, content, integrations, timeline, and revisions before work begins, so you know what is included.",
          },
          {
            step: "2",
            title: "Review the Design",
            description:
              "You review the proposed layout and key screens before we build, with a clear opportunity to give feedback on the direction.",
          },
          {
            step: "3",
            title: "Build & Test",
            description:
              "We build the site and share a preview. Before launch, we check mobile layouts, forms, links, and the integrations included in your project.",
          },
          {
            step: "4",
            title: "Launch & Handoff",
            description:
              "We publish the site, verify the key customer journeys, and walk you through managing it. Ongoing support and improvements are agreed as part of the scope.",
          },
        ]}
        relatedProjects={[
          { title: "Skyline Flow Website & Ads", href: "/portfolio/skyline-flow" },
          { title: "Website, SEO & Ads for an Ottawa Salon", href: "/portfolio/ottawa-beauty-salon" },
          { title: "Neon Vibez Website", href: "/portfolio/neon-vibez", image: "https://www.kredance.com/wp-content/uploads/2026/01/Neon-Vibez-Logo-411x400.png" },
          { title: "Tamar Film Website", href: "/portfolio/tamar-film-website", image: "https://www.kredance.com/wp-content/uploads/2025/12/tamarfilm_logo-e1766688086840-495x400.jpg" },
          { title: "Fidan Construction", href: "/portfolio/fidan-construction", image: "https://www.kredance.com/wp-content/uploads/2025/03/fidan1-495x400.png" },
          { title: "ConsoleGroup", href: "/portfolio/consolegroup", image: "https://www.kredance.com/wp-content/uploads/2024/10/ss-495x400.png" },
        ]}
        relatedResources={[
          { title: "Website design in Ottawa", href: "/ottawa-website-design" },
          { title: "Free website audit tool", href: "/guides/website-audit-tool" },
          { title: "How much does a website cost in Canada?", href: "/guides/website-cost-canada" },
          { title: "Websites for contractors in Ontario", href: "/websites-for-contractors" },
          { title: "Contractor website checklist", href: "/guides/contractor-website-checklist" },
          { title: "Plan a website that turns visits into enquiries", href: "/guides/website-enquiry-checklist" },
          { title: "Website SEO", href: "/services/website-seo" },
        ]}
        demo={<WebsiteBuilderDemo />}
      />
    </div>
  );
}
