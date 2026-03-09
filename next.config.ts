import type { NextConfig } from 'next';
import path from 'path';

const nextConfig: NextConfig = {
  output: 'standalone',
  outputFileTracingRoot: path.join(__dirname),
  serverExternalPackages: ['fs', 'path'],
  experimental: {
    optimizePackageImports: ['@vidstack/react'],
  },
};

export default nextConfig;
