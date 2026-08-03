import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export const config = {
  matcher: [
    '/((?!api|_next/static|_next/image|favicon.ico).*)',
  ],
};

export function proxy(req: NextRequest) {
  const hostname = req.headers.get('host') || '';
  const rootDomain = process.env.NEXT_PUBLIC_ROOT_DOMAIN || 'yourlmsplatform.com';

  let tenantSlug = 'default';

  if (
    hostname.includes(rootDomain) &&
    hostname !== rootDomain &&
    hostname !== `www.${rootDomain}` &&
    hostname !== `app.${rootDomain}` &&
    hostname !== `admin.${rootDomain}`
  ) {
    tenantSlug = hostname.split('.')[0];
  } else if (
    !hostname.includes(rootDomain) &&
    hostname !== 'localhost:3000' &&
    hostname !== '127.0.0.1:3000'
  ) {
    tenantSlug = hostname;
  }

  const requestHeaders = new Headers(req.headers);
  requestHeaders.set('x-tenant-slug', tenantSlug);

  return NextResponse.next({
    request: {
      headers: requestHeaders,
    },
  });
}

export default proxy;
