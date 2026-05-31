/** @type {import('next').NextConfig} */
const nextConfig = {
  transpilePackages: ['@portfolio/shared'],
  async rewrites() {
    return [
      { source: '/trpc/:path*', destination: 'http://localhost:3100/trpc/:path*' },
      { source: '/health/:path*', destination: 'http://localhost:3100/health/:path*' },
    ];
  },
};
export default nextConfig;
