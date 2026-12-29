import type { Metadata, Viewport } from "next";
import { Geist, Roboto_Mono } from "next/font/google";
import "./globals.css";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import { siteConfig } from "@/lib/site";
import { SiteAnalytics } from "@/components/site-analytics";
import { ReadingProgress } from "@/components/reading-progress";

const geist = Geist({
  variable: "--font-geist",
  subsets: ["latin"],
});

const robotoMono = Roboto_Mono({
  variable: "--font-roboto-mono",
  subsets: ["latin"],
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: "Kredance | Creative Websites & Advertising",
  description: siteConfig.description,
  applicationName: siteConfig.name,
  verification: { google: "eo3RBBhOHP8vcbvrcHRRKLRCJbrVY-lQEd2eTp3hLdI" },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  icons: {
    icon: "/black_no_bg.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const organizationSchema = {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": `${siteConfig.url}/#organization`,
    name: siteConfig.name,
    url: siteConfig.url,
    logo: `${siteConfig.url}/kredance_logo_2026.png`,
    email: siteConfig.email,
    sameAs: siteConfig.socialLinks,
  };

  return (
    <html
      lang="en"
      className={`${geist.variable} ${robotoMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col" suppressHydrationWarning>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(organizationSchema).replace(/</g, "\\u003c"),
          }}
        />
        <a className="skip-link" href="#main-content">Skip to content</a>
        <Navbar />
        <ReadingProgress />
        <main id="main-content" className="site-main flex-1 flex flex-col" tabIndex={-1}>
          {children}
        </main>
        <Footer />
        <SiteAnalytics />
      </body>
    </html>
  );
}
