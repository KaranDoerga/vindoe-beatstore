import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    dangerouslyAllowSVG: true,
    remotePatterns: [
      { hostname: "placehold.co" },
      { hostname: "*.s3.*.amazonaws.com" },
    ],
  },
};

export default nextConfig;
