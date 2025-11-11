import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  typedRoutes: true,
  transpilePackages: ["@junea/database"],
  
  experimental: {
    // Enable Partial Prerendering (PPR)
    ppr: true,
  },
};

export default nextConfig;
