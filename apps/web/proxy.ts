import { NextRequest, NextResponse } from 'next/server';

const API_URL = process.env.API_URL || 'http://localhost:8000';

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  
  const protectedRoutes = ['/dashboard', '/profile'];
  
  if (protectedRoutes.some(route => pathname.startsWith(route))) {
    const cookies = request.headers.get('cookie') || '';
    
    if (!cookies) {
      const redirectUrl = new URL('/', request.url);
      return NextResponse.redirect(redirectUrl);
    }
    
    try {
      // Verify session with backend directly
      const response = await fetch(`${API_URL}/api/auth/get-session`, {
        method: 'GET',
        headers: {
          'Cookie': cookies,
          'Content-Type': 'application/json',
        },
        // Don't cache the session check
        cache: 'no-store',
      });

      if (!response.ok || response.status === 401) {
        // Session is invalid, redirect to home
        const redirectUrl = new URL('/', request.url);
        return NextResponse.redirect(redirectUrl);
      }

      // Check if response has a valid session
      const sessionData = await response.json();
      if (!sessionData || !sessionData.user) {
        // No valid session, redirect to home
        const redirectUrl = new URL('/', request.url);
        return NextResponse.redirect(redirectUrl);
      }
    } catch (error) {
      // If backend is unreachable, redirect for security
      // (better to be safe and require re-authentication)
      console.error('Session verification failed:', error);
      const redirectUrl = new URL('/', request.url);
      return NextResponse.redirect(redirectUrl);
    }
  }
  
  return NextResponse.next();
}

export const config = {
  matcher: ['/dashboard/:path*', '/profile/:path*']
};