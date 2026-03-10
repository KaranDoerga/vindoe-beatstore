import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      { hostname: "placehold.co" },
      { hostname: "*.s3.*.amazonaws.com" },
    ],
  },
};

export default nextConfig;
