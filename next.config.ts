import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'sperx.s3.ap-southeast-1.amazonaws.com',
      },
    ],
  },
};

export default nextConfig;
