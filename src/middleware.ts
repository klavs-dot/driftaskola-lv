import { NextResponse, type NextRequest } from 'next/server';

// Expose the request pathname to Server Components (the root layout reads it to
// set the correct <html lang> per locale — LV at root, EN/LT/ET under /en /lt /et).
export function middleware(req: NextRequest) {
  const requestHeaders = new Headers(req.headers);
  requestHeaders.set('x-pathname', req.nextUrl.pathname);
  return NextResponse.next({ request: { headers: requestHeaders } });
}

export const config = {
  // Run on page routes only — skip Next internals and any file with an extension
  // (static assets, /sitemap.xml, /robots.txt, /og-image.png, /manifest.webmanifest).
  matcher: ['/((?!_next/static|_next/image|_next/data|.*\\..*).*)'],
};
