import { NextResponse, type NextRequest } from 'next/server';

// Routes that require authentication
const protectedRoutes = ['/student', '/mentor', '/admin', '/tpo', '/post-auth'];
const roleProtectedPrefixes: Record<string, string> = {
  '/student': 'student',
  '/mentor': 'mentor',
  '/admin': 'admin',
  '/tpo': 'tpo',
};

// Routes that should redirect to post-auth if already logged in
const authRoutes = ['/sign-in', '/sign-up'];

export function middleware(request: NextRequest) {
  const token = request.cookies.get('firebaseToken')?.value;
  const userRole = request.cookies.get('userRole')?.value;
  const pathname = request.nextUrl.pathname;

  // =========================================================================
  // 1. Session Password Check (Gate)
  // Set ENABLE_VISITOR_GATE to true if you want to re-enable visitor password protection.
  // Currently disabled (false) so visitors can browse freely.
  // =========================================================================
  const ENABLE_VISITOR_GATE = false;

  if (ENABLE_VISITOR_GATE) {
    const isPasswordVerified = request.cookies.get('visitorSessionPasswordVerified')?.value === 'true';

    if (pathname === '/visitor-password') {
      // If visitor is already verified, do not let them access the password page; redirect home
      if (isPasswordVerified) {
        return NextResponse.redirect(new URL('/', request.url));
      }
      return NextResponse.next();
    }

    // Redirect to password page if visitor session is not verified
    if (!isPasswordVerified) {
      return NextResponse.redirect(new URL('/visitor-password', request.url));
    }
  } else if (pathname === '/visitor-password') {
    // When visitor gate is disabled, redirect to home page
    return NextResponse.redirect(new URL('/', request.url));
  }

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

  const matchedRolePrefix = Object.keys(roleProtectedPrefixes).find((prefix) =>
    pathname.startsWith(prefix)
  );

  if (token && matchedRolePrefix) {
    const expectedRole = roleProtectedPrefixes[matchedRolePrefix];

    if (!userRole) {
      // Allow route access even if role cookie is temporarily missing.
      // Client pages still verify role against backend profile API.
      return NextResponse.next();
    }

    if (userRole !== expectedRole) {
      return NextResponse.redirect(new URL('/unauthorized', request.url));
    }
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

