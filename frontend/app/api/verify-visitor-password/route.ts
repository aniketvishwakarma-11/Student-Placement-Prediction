import { cookies } from 'next/headers';
import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const { password } = await request.json();

    const expectedPassword = process.env.SESSION_PASSWORD || 'vppcoe2026';

    if (password !== expectedPassword) {
      return NextResponse.json(
        { error: 'Invalid password. Please try again.' },
        { status: 401 }
      );
    }

    const cookieStore = await cookies();
    
    // Set the cookie as a session cookie by omitting maxAge and expires.
    // This ensures it is automatically removed when the user closes their browser.
    cookieStore.set('visitorSessionPasswordVerified', 'true', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error verifying visitor password:', error);
    return NextResponse.json(
      { error: 'An error occurred during verification.' },
      { status: 500 }
    );
  }
}
