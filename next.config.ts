import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  devIndicators: { appIsrStatus: false, buildActivity: false }, // no floating dev badges in demo recordings
};

export default nextConfig;
