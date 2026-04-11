import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';

export async function POST() {
  try {
    const cookieStore = await cookies();
    
    // Clear all auth-related cookies and data
    cookieStore.delete('firebaseToken');
    cookieStore.delete('userRole');
    cookieStore.delete('userEmail');
    cookieStore.delete('userProfile');
    
    // Set response headers to prevent caching of logged-out state
    const response = NextResponse.json({ success: true });
    response.headers.set('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
    response.headers.set('Pragma', 'no-cache');
    response.headers.set('Expires', '0');
    
    return response;
  } catch (error) {
    console.error('Error clearing auth cookie:', error);
    return NextResponse.json(
      { error: 'Failed to clear auth cookie' },
      { status: 500 }
    );
  }
}
