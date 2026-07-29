import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  typescript: { ignoreBuildErrors: true },
  eslint: { ignoreDuringBuilds: true },
  /**
   * Allow images from any hostname for tenant-uploaded product images.
   * Tighten this list before going to production.
   */
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "**",
      },
    ],
  },

  /**
   * Needed so that the [domain] catch-all segment can intercept both
   * subdomain rewrites (tenant.kings-web.com) and custom domains.
   */
  async headers() {
    return [
      {
        // Cache tenant storefronts at the CDN layer for 60 s with stale-while-revalidate
        source: "/:domain((?!dashboard|api|_next|favicon.ico).*)",
        headers: [
          {
            key: "Cache-Control",
            value: "public, s-maxage=60, stale-while-revalidate=600",
          },
        ],
      },
    ];
  },
};

export default nextConfig;
