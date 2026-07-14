import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { isClerkConfigured } from '@/lib/clerk';

const protectedRoutes = [
  '/dashboard(.*)',
  '/subjects(.*)',
  '/topics(.*)',
  '/lessons(.*)',
  '/study(.*)',
  '/quiz(.*)',
  '/revision(.*)',
  '/analytics(.*)',
  '/tutor(.*)',
  '/profile(.*)',
  '/settings(.*)',
  '/api(.*)',
];

export default async function middleware(req: NextRequest, ev: any) {
  // In development without Clerk configured, allow all requests
  if (!isClerkConfigured()) {
    // Set a dev user token for API requests
    const requestHeaders = new Headers(req.headers);
    requestHeaders.set('x-dev-user', 'dev_user');
    
    return NextResponse.next({
      request: {
        headers: requestHeaders,
      },
    });
  }

  const { clerkMiddleware, createRouteMatcher } = await import('@clerk/nextjs/server');
  const isProtectedRoute = createRouteMatcher(protectedRoutes);

  const clerkMiddlewareHandler = clerkMiddleware(async (auth, request) => {
    if (isProtectedRoute(request)) {
      const { protect } = await auth();
      await protect();
    }
  });

  return clerkMiddlewareHandler(req, ev);
}

export const config = {
  matcher: ['/((?!.+\\.[\\w]+$|_next).*)', '/', '/(api|trpc)(.*)', '/__clerk/:path*'],
};
