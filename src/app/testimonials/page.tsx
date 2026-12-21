import { createPageMetadata } from "@/lib/metadata";
import { Testimonials } from "@/components/testimonials";

export const metadata = createPageMetadata({
  path: "/testimonials",
  title: "Client Testimonials & Project Reviews | Kredance",
  description: "Read client feedback on Kredance's website development, advertising and digital projects, with links to related work.",
});

export default function TestimonialsPage() {
  return (
    <div className="flex-1 bg-white">
      <Testimonials />
    </div>
  );
}
