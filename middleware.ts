import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { jwtVerify } from 'jose';

// This function can be marked `async` if using `await` inside
export async function middleware(request: NextRequest) {
  const path = request.nextUrl.pathname;

  // Define paths that are protected
  const isProtectedRoute = path.startsWith('/api/vault');

  if (isProtectedRoute) {
    const authHeader = request.headers.get('authorization');
    const token = authHeader?.split(' ')[1];

    if (!token) {
      return new NextResponse(JSON.stringify({ message: 'Authentication token not found.' }), { status: 401, headers: { 'Content-Type': 'application/json' } });
    }

    try {
      const secret = new TextEncoder().encode(process.env.JWT_SECRET);
      // The `jwtVerify` function will throw an error if the token is invalid
      const { payload } = await jwtVerify(token, secret);
      
      // You can attach the user ID to the request headers for API routes to use
      const requestHeaders = new Headers(request.headers);
      requestHeaders.set('X-User-Id', payload.userId as string);

      return NextResponse.next({
        request: {
          headers: requestHeaders,
        },
      });

    } catch (err) {
      return new NextResponse(JSON.stringify({ message: 'Invalid or expired token.' }), { status: 401, headers: { 'Content-Type': 'application/json' } });
    }
  }

  return NextResponse.next();
}

// See "Matching Paths" below to learn more
export const config = {
  matcher: '/api/vault/:path*',
};
