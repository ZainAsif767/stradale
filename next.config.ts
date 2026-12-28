import stylexPlugin from "@stylexswc/nextjs-plugin"
import type { NextConfig } from "next"

const nextConfig: NextConfig = {
  experimental: { optimizePackageImports: ["@astryxdesign/core"] },
  reactStrictMode: true,
  devIndicators: false,
  poweredByHeader: false,
  images: { unoptimized: true }
}

export default stylexPlugin({
  rsOptions: {
    aliases: { "@/*": ["./src/*"] },
    unstable_moduleResolution: { type: "commonJS" }
  }
})(nextConfig)
