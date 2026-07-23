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
        source: '/profile',
        destination: 'http://localhost:5000/profile',
      },
      {
        source: '/profile/:path*',
        destination: 'http://localhost:5000/profile/:path*',
      },
      {
        source: '/ai',
        destination: 'http://localhost:5000/ai',
      },
      {
        source: '/ai/:path*',
        destination: 'http://localhost:5000/ai/:path*',
      },
      {
        source: '/study-planner',
        destination: 'http://localhost:5000/study-planner',
      },
      {
        source: '/study-planner/:path*',
        destination: 'http://localhost:5000/study-planner/:path*',
      },
      {
        source: '/prediction',
        destination: 'http://localhost:5000/prediction',
      },
      {
        source: '/prediction/:path*',
        destination: 'http://localhost:5000/prediction/:path*',
      },
      {
        source: '/gamification',
        destination: 'http://localhost:5000/gamification',
      },
      {
        source: '/gamification/:path*',
        destination: 'http://localhost:5000/gamification/:path*',
      },
      {
        source: '/assignment',
        destination: 'http://localhost:5000/assignment',
      },
      {
        source: '/assignment/:path*',
        destination: 'http://localhost:5000/assignment/:path*',
      },
      {
        source: '/dashboard',
        destination: 'http://localhost:5000/dashboard',
      },
      {
        source: '/dashboard/:path*',
        destination: 'http://localhost:5000/dashboard/:path*',
      },
      {
        source: '/marketplace',
        destination: 'http://localhost:5000/marketplace',
      },
      {
        source: '/marketplace/:path*',
        destination: 'http://localhost:5000/marketplace/:path*',
      },
      {
        source: '/community',
        destination: 'http://localhost:5000/community',
      },
      {
        source: '/community/:path*',
        destination: 'http://localhost:5000/community/:path*',
      },
      {
        source: '/live-class',
        destination: 'http://localhost:5000/live-class',
      },
      {
        source: '/live-class/:path*',
        destination: 'http://localhost:5000/live-class/:path*',
      },
      {
        source: '/proctoring',
        destination: 'http://localhost:5000/proctoring',
      },
      {
        source: '/proctoring/:path*',
        destination: 'http://localhost:5000/proctoring/:path*',
      },
      {
        source: '/question-bank',
        destination: 'http://localhost:5000/question-bank',
      },
      {
        source: '/question-bank/:path*',
        destination: 'http://localhost:5000/question-bank/:path*',
      },
      {
        source: '/crm',
        destination: 'http://localhost:5000/crm',
      },
      {
        source: '/crm/:path*',
        destination: 'http://localhost:5000/crm/:path*',
      },
      {
        source: '/erp',
        destination: 'http://localhost:5000/erp',
      },
      {
        source: '/erp/:path*',
        destination: 'http://localhost:5000/erp/:path*',
      },
      {
        source: '/website-builder',
        destination: 'http://localhost:5000/website-builder',
      },
      {
        source: '/website-builder/:path*',
        destination: 'http://localhost:5000/website-builder/:path*',
      },
      {
        source: '/api/:path*',
        destination: 'http://localhost:5000/:path*',
      },














    ];
  },
};

export default nextConfig;
