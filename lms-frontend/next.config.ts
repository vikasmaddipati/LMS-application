import type { NextConfig } from "next";

const API_URL =
  process.env.INTERNAL_API_URL ||
  process.env.API_URL ||
  process.env.NEXT_PUBLIC_API_URL ||
  (process.env.NODE_ENV === "production" ? "https://api.lms.zerosyntax.in" : "http://localhost:5000");

const nextConfig: NextConfig = {
  output: "standalone",
  // Allow cross-origin requests from backend for images/media
  images: {
    remotePatterns: [
      { protocol: "http", hostname: "localhost", port: "5000" },
      { protocol: "http", hostname: "api", port: "5000" },
      { protocol: "https", hostname: "**" },
    ],
  },

  // Required for @livekit/components-react (uses ESM)
  transpilePackages: ["@livekit/components-react", "@livekit/components-styles"],

  async rewrites() {
    return [
      {
        source: "/api/:path*",
        destination: `${API_URL}/:path*`,
      },
    ];
  },
};

export default nextConfig;
