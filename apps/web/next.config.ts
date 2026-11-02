import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // @billsmart/shared is published as TypeScript source and transpiled here.
  transpilePackages: ["@billsmart/shared"],
};

export default nextConfig;
