import type { NextConfig } from 'next';

const config: NextConfig = {
  devIndicators: false,
  async headers() {
    return [{
      source: '/motion/:path*',
      headers: [{key: 'Cache-Control', value: 'public, max-age=3600'}],
    }];
  },
};
export default config;
