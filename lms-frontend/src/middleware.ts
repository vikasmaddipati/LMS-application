import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     */
    '/((?!api|_next/static|_next/image|favicon.ico).*)',
  ],
};

export function middleware(req: NextRequest) {
  const url = req.nextUrl.clone();
  
  // Get hostname of request (e.g. learn.institute.com, or app.yourlmsplatform.com)
  const hostname = req.headers.get('host') || '';

  // Define the base application domain
  const rootDomain = process.env.NEXT_PUBLIC_ROOT_DOMAIN || 'yourlmsplatform.com';

  let tenantSlug = 'default';

  // Extract subdomain or custom domain logic
  if (
    hostname.includes(rootDomain) &&
    hostname !== rootDomain &&
    hostname !== `www.${rootDomain}` &&
    hostname !== `app.${rootDomain}` &&
    hostname !== `admin.${rootDomain}`
  ) {
    // Subdomain logic (e.g., learn.yourlmsplatform.com -> learn)
    tenantSlug = hostname.split('.')[0];
  } else if (
    !hostname.includes(rootDomain) &&
    hostname !== 'localhost:3000' &&
    hostname !== '127.0.0.1:3000'
  ) {
    // Custom domain logic (e.g., learn.physicswallah.com -> learn.physicswallah.com)
    tenantSlug = hostname;
  }

  // Inject the parsed tenant identifier as a header for the backend to consume
  const requestHeaders = new Headers(req.headers);
  requestHeaders.set('x-tenant-slug', tenantSlug);

  // Return the next response with the injected headers
  return NextResponse.next({
    request: {
      headers: requestHeaders,
    },
  });
}
