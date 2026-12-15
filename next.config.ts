import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  experimental: {
    // Ship the (small, Tailwind) CSS inside the HTML so it never blocks render.
    inlineCss: true,
  },
  // The résumé stays downloadable from the site but out of search results.
  async headers() {
    return [
      {
        source: "/niraj-chordia-resume.pdf",
        headers: [{ key: "X-Robots-Tag", value: "noindex" }],
      },
    ];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
