import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  reactStrictMode: true,
  // typedRoutes disabled — admin has many dynamic routes
  // typedRoutes: true,
  transpilePackages: ["@junea/database"],
  
  // Enable Partial Prerendering (PPR) via cacheComponents
  cacheComponents: true,
};

export default nextConfig;
