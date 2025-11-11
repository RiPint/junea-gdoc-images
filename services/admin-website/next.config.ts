import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  typedRoutes: true,
  transpilePackages: ["@junea/database"],
  
  // Enable Partial Prerendering (PPR) via cacheComponents
  cacheComponents: true,
};

export default nextConfig;
