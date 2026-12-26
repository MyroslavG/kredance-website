export interface Testimonial {
  name?: string;
  role: string;
  content: string;
  services?: string;
  paraphrased?: boolean;
  rating?: number;
  projectHref?: `/portfolio/${string}`;
}

// Sources and attribution for recent entries: docs/testimonial-sources.md.
export const testimonials: Testimonial[] = [
  {
    name: "Volodymyr",
    role: "Skyline Flow",
    services: "Website design & Meta ads",
    projectHref: "/portfolio/skyline-flow",
    content:
      "The site explains our plumbing services clearly and gives customers an easy way to request a quote. Myroslav also took care of the advertising.",
  },
  {
    name: "Olha Hylevych",
    role: "Queen Cookie",
    projectHref: "/portfolio/queen-cookie",
    content:
      "Customers can browse cookie collections or ask for a custom order in one place. The shop feels like my brand.",
  },
  {
    name: "Daryna Khraniuk",
    role: "FeFa Event Agency",
    projectHref: "/portfolio/fefa-events",
    content:
      "We wanted people to understand the kinds of events we organise. The website brings everything together without making it complicated.",
  },
  {
    role: "Ottawa beauty salon",
    services: "Website redesign, SEO & Meta ads",
    projectHref: "/portfolio/ottawa-beauty-salon",
    content:
      "The redesign makes our services easier to explore and booking easy to find. I also appreciated the work on SEO.",
  },
  {
    name: "Viktoria Siran",
    role: "Care By Vikki",
    projectHref: "/portfolio/care-by-vikki",
    content:
      "A straightforward shop where people can find products, check the details and place an order. That’s exactly what I needed.",
  },
  {
    name: "Seyfullah Fidan",
    role: "Fidan Construction",
    projectHref: "/portfolio/fidan-construction",
    content:
      "Myroslav handled our website, SEO and Google Ads. It was useful to have someone take care of all three and understand the services we offer.",
  },
  {
    name: "Robert Ward",
    role: "Sales Director, eBoss Recruitment Software Solutions",
    content:
      "Working with Myro was excellent from start to finish. He quickly understood our requirements, adapted to challenges, and delivered high-quality solutions. Clear communication, attention to detail, and a collaborative approach made the entire project seamless.",
    rating: 5,
  },
  {
    name: "Oleksa Voznyak",
    role: "Founder, CBTO Software Solutions",
    content:
      "Kredance played a key role in developing our mobile platform. Their React Native expertise allowed us to create a dynamic, user-friendly app that was both robust and scalable.",
    rating: 5,
  },
  {
    name: "Emmanuel Akintayo",
    role: "Founder, ByteRoll",
    content:
      "Kredance is an exceptional AI integration expert. Their work on our AI-powered tools was revolutionary — combining AI knowledge with cloud integration (AWS and GCP) to give us a significant edge in the market.",
    rating: 5,
  },
  {
    name: "Nazar Simkiv",
    role: "Founder, SymfonyLab",
    content:
      "Working with Kredance has been transformative. From seamless full-stack development to efficiently managing cloud services, they handled every task with precision and elevated our application performance.",
    rating: 5,
  },
  {
    name: "Matthew Garwolinski",
    role: "Founder, Dzikus Media",
    content:
      "Myroslav sat down with me for hours to understand my vision and brought it to life. He checked in throughout the process to ensure it matched my ideas. The result was better than I could ever imagine.",
    rating: 5,
  },
  {
    name: "Tamara Osadcha",
    role: "Founder, Tamar Film",
    content:
      "Myroslav has been incredibly helpful — always performing his work quickly and attentively. He assisted me with tasks I had struggled with for a long time. Respectful, patient, and highly skilled.",
    rating: 5,
  },
  {
    name: "Danna Ramirez",
    role: "Founder, Eleve Design",
    content:
      "Myroslav took the time to understand my vision, stayed in constant communication, and delivered a modern, high-quality website that exceeded my expectations. Outstanding customer service and technical expertise.",
    rating: 5,
  },
  {
    name: "Mykyta Zakharchenko",
    role: "Co-Founder, The Wow Camp",
    content:
      "Myroslav didn't just build pages — he deeply understood the business behind the website. He translated complex ideas into a clean, intuitive, and high-converting user experience. The site looks beautiful and works brilliantly.",
    rating: 5,
  },
  {
    name: "Olena Gulyansky",
    role: "Founder, Beauty Stories",
    content:
      "Kredance delivered a fast and well-structured Shopify setup. Clear communication made the whole process simple and stress-free.",
    rating: 5,
  },
  {
    name: "Ian Zhang",
    role: "Co-Founder, AUX",
    content:
      "The Aux app came together faster than expected, and the whole process was super straightforward. Great experience from start to launch.",
    rating: 5,
  },
  {
    name: "Hezekiah Francois",
    role: "Founder, Neon Vibez",
    content:
      "The new site gave our brand a real upgrade. It's visually strong, easy to navigate, and makes a great first impression.",
    rating: 5,
  },
];
