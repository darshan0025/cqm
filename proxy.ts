import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function proxy(request: NextRequest) {
  const token = request.cookies.get('token')?.value;
  const isAuthPage = request.nextUrl.pathname.startsWith('/login');

  if (!token && !isAuthPage) {
    return NextResponse.redirect(new URL('/login', request.url));
  }

  if (token && isAuthPage) {
    // Basic redirect, more nuanced role-based redirection 
    // is handled on the client-side post-login.
    return NextResponse.redirect(new URL('/', request.url));
  }

  // Basic role-based route protection
  const path = request.nextUrl.pathname;
  if (token) {
    try {
      // Decode JWT payload to check role
      // JWT parts: Header.Payload.Signature
      const payloadBase64Url = token.split('.')[1];
      if (payloadBase64Url) {
        let base64 = payloadBase64Url.replace(/-/g, '+').replace(/_/g, '/');
        while (base64.length % 4) {
          base64 += '=';
        }
        const payloadStr = atob(base64);
        const payload = JSON.parse(payloadStr);

        const role = payload.role?.toLowerCase();

        if (path.startsWith('/admin') && role !== 'admin') {
          return NextResponse.redirect(new URL('/', request.url));
        }
        if (path.startsWith('/receptionist') && role !== 'receptionist') {
          return NextResponse.redirect(new URL('/', request.url));
        }
        if (path.startsWith('/doctor') && role !== 'doctor') {
          return NextResponse.redirect(new URL('/', request.url));
        }
        if (path.startsWith('/patient') && role !== 'patient') {
          return NextResponse.redirect(new URL('/', request.url));
        }

        // If at root and has token, direct to role specific dashboard
        if (path === '/') {
          if (role === 'admin') return NextResponse.redirect(new URL('/admin/clinic', request.url));
          if (role === 'receptionist') return NextResponse.redirect(new URL('/receptionist/queue', request.url));
          if (role === 'doctor') return NextResponse.redirect(new URL('/doctor/queue', request.url));
          if (role === 'patient') return NextResponse.redirect(new URL('/patient/appointments', request.url));
        }
      }
    } catch (e) {
      console.error('Error decoding token in middleware', e);
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico, sitemap.xml, robots.txt (metadata files)
     */
    '/((?!api|_next/static|_next/image|favicon.ico|sitemap.xml|robots.txt).*)',
  ],
};
