import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  experimental: {
    agentFeedback: true,
    // Put the (small, Tailwind) CSS in the HTML instead of a render-blocking <link>.
    inlineCss: true,
  },
  cacheComponents: true,
  images: {
    // 75 is the default; 60 is used for the large hero photo.
    qualities: [60, 75],
  },
  partialPrefetching: true,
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
