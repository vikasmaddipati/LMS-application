import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async rewrites() {
    return [
      {
        source: '/auth',
        destination: 'http://localhost:5000/auth',
      },
      {
        source: '/auth/:path*',
        destination: 'http://localhost:5000/auth/:path*',
      },
      {
        source: '/users',
        destination: 'http://localhost:5000/users',
      },
      {
        source: '/users/:path*',
        destination: 'http://localhost:5000/users/:path*',
      },
      {
        source: '/courses',
        destination: 'http://localhost:5000/courses',
      },
      {
        source: '/courses/:path*',
        destination: 'http://localhost:5000/courses/:path*',
      },
      {
        source: '/exams',
        destination: 'http://localhost:5000/exams',
      },
      {
        source: '/exams/:path*',
        destination: 'http://localhost:5000/exams/:path*',
      },
      {
        source: '/tenants',
        destination: 'http://localhost:5000/tenants',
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
