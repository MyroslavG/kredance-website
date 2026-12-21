import { createPageMetadata } from "@/lib/metadata";
import { Contact } from "@/components/contact";

export const metadata = createPageMetadata({
  path: "/contact",
  title: "Contact Kredance — Website & Advertising Enquiries",
  description: "Discuss a website, Facebook or Google Ads campaign, or request a free website review. Kredance replies within one business day.",
});

export default function ContactPage() {
  return (
    <div className="flex-1 bg-nebulosity">
      <Contact />
    </div>
  );
}
