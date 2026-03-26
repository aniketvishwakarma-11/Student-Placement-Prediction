import { NextResponse, type NextRequest } from 'next/server';

// Routes that require authentication
const protectedRoutes = ['/student', '/mentor', '/admin', '/tpo', '/post-auth'];

// Routes that should redirect to post-auth if already logged in
const authRoutes = ['/sign-in', '/sign-up'];

export function middleware(request: NextRequest) {
  const token = request.cookies.get('firebaseToken')?.value;
  const pathname = request.nextUrl.pathname;

  // If user is trying to access auth routes without token, allow access
  if (authRoutes.some(route => pathname.startsWith(route)) && !token) {
    return NextResponse.next();
  }

  // If user is logged in and tries to access auth routes, redirect to post-auth for role check
  if (authRoutes.some(route => pathname.startsWith(route)) && token) {
    return NextResponse.redirect(new URL('/post-auth', request.url));
  }

  // If user is trying to access protected routes without token
  if (protectedRoutes.some(route => pathname.startsWith(route)) && !token) {
    return NextResponse.redirect(new URL('/sign-in', request.url));
  }

  // Allow all other requests
  return NextResponse.next();
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public folder
     */
    '/((?!api|_next/static|_next/image|favicon.ico|public).*)',
  ],
};

