import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Enable React 19 experimental features
  experimental: {
    // Server Actions are enabled by default in Next.js 15
  },

  // Image optimization
  images: {
    formats: ["image/avif", "image/webp"],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "*.supabase.co",
      },
    ],
  },

  // Webpack config for Three.js
  webpack: (config) => {
    // Prevent Three.js from trying to require optional native modules
    config.resolve.alias = {
      ...config.resolve.alias,
    };
    return config;
  },
};

export default nextConfig;
