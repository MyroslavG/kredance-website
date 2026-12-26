import type { NextConfig } from "next";
import { legacyRedirects } from "./src/lib/legacy-redirects";

const nextConfig: NextConfig = {
  async redirects() {
    return [
      { source: "/clients", destination: "/dashboard", permanent: true },
      // Keep former named URLs separate from anonymous campaign results.
      { source: "/portfolio/prime-metal-roofing", destination: "/portfolio", permanent: true },
      { source: "/portfolio/white-beauty-space", destination: "/portfolio", permanent: true },
      { source: "/services/news", destination: "/guides", permanent: true },
      ...legacyRedirects.map(([source, destination]) => ({
        source,
        destination,
        permanent: true,
      })),
    ];
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "www.kredance.com",
        pathname: "/wp-content/uploads/**",
      },
    ],
  },
};

export default nextConfig;
