import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async rewrites() {
    return [
      {
        source: '/auth/:path*',
        destination: 'http://localhost:5000/auth/:path*',
      },
      {
        source: '/users/:path*',
        destination: 'http://localhost:5000/users/:path*',
      },
      {
        source: '/courses/:path*',
        destination: 'http://localhost:5000/courses/:path*',
      },
      {
        source: '/exams/:path*',
        destination: 'http://localhost:5000/exams/:path*',
      },
      {
        source: '/tenants/:path*',
        destination: 'http://localhost:5000/tenants/:path*',
      },
      {
        source: '/api/:path*',
        destination: 'http://localhost:5000/:path*',
      },
    ];
  },
};

export default nextConfig;
