import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  reactCompiler: true,
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          {
            key: "X-Frame-Options",
            value: "DENY", // Prevents clickjacking by blocking embedding
          },
          {
            key: "X-Content-Type-Options",
            value: "nosniff", // Forces browser to stick to declared content types
          },
          {
            key: "Referrer-Policy",
            value: "strict-origin-when-cross-origin",
          },
          {
            key: "Strict-Transport-Security",
            value: "max-age=63072000; includeSubDomains; preload", // Forces HTTPS everywhere
          },
          {
            key: "X-XSS-Protection",
            value: "1; mode=block", // Extra layer of XSS protection
          },
        ],
      },
    ];
  },
};

export default nextConfig;
