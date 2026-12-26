import assert from "node:assert/strict";
import { describe, it } from "node:test";
import nextConfig from "../next.config";
import { createPageMetadata } from "../src/lib/metadata";
import { siteConfig } from "../src/lib/site";
import sitemap from "../src/app/sitemap";

describe("canonical URLs and legacy redirects", () => {
  it("uses the public HTTPS hostname for sitemap URLs and a self-canonical page", () => {
    const entries = sitemap();
    assert.ok(entries.length > 0);
    for (const entry of entries) {
      assert.ok(
        entry.url === siteConfig.url || entry.url.startsWith(`${siteConfig.url}/`),
        entry.url,
      );
      assert.equal(new URL(entry.url).hostname, "www.kredance.com");
      assert.equal(new URL(entry.url).protocol, "https:");
    }
    const metadata = createPageMetadata({
      path: "/portfolio/roofing-lead-generation",
      title: "Case study",
      description: "Canonical URL test.",
    });
    assert.equal(metadata.alternates?.canonical, "/portfolio/roofing-lead-generation");
  });

  it("keeps superseded public URLs on direct permanent redirects", async () => {
    const redirects = await nextConfig.redirects?.();
    assert.ok(redirects);
    const primaryRedirects = new Map(
      redirects.map(({ source, destination, permanent }) => [source, { destination, permanent }]),
    );
    assert.deepEqual(primaryRedirects.get("/portfolio/prime-metal-roofing"), {
      destination: "/portfolio",
      permanent: true,
    });
    assert.deepEqual(primaryRedirects.get("/portfolio/white-beauty-space"), {
      destination: "/portfolio",
      permanent: true,
    });
    assert.deepEqual(primaryRedirects.get("/services/news"), {
      destination: "/guides",
      permanent: true,
    });
  });
});
