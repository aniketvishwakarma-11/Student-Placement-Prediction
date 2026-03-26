import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';

export async function POST() {
  try {
    const cookieStore = await cookies();
    cookieStore.delete('firebaseToken');
    cookieStore.delete('userRole');
    
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error clearing auth cookie:', error);
    return NextResponse.json(
      { error: 'Failed to clear auth cookie' },
      { status: 500 }
    );
  }
}
