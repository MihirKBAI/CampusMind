import { NextRequest, NextResponse } from 'next/server';
import { v4 as uuidv4 } from 'uuid';
import { db } from '@/lib/db';
import { hashPassword, signToken, setSessionCookie } from '@/lib/auth/session';
import { UserRole } from '@/types';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { email, password, fullName, role = 'student', department } = body;

    if (!email || !password) {
      return NextResponse.json({ error: 'Email and password are required' }, { status: 400 });
    }

    const existingUser = await db.getProfileByEmail(email);
    if (existingUser) {
      return NextResponse.json({ error: 'User already exists with this email' }, { status: 409 });
    }

    const passwordHash = await hashPassword(password);
    const userId = uuidv4();
    const userRole: UserRole = role === 'admin' ? 'admin' : 'student';

    const newProfile = await db.createProfile({
      id: userId,
      email,
      password_hash: passwordHash,
      full_name: fullName || email.split('@')[0],
      role: userRole,
      department: department || null,
      created_at: new Date().toISOString(),
    });

    const session = {
      userId,
      email,
      role: userRole,
      fullName: newProfile.full_name,
      department: newProfile.department,
    };

    const token = signToken(session);
    const response = NextResponse.json({ success: true, profile: newProfile, token });
    setSessionCookie(response.headers, token);
    return response;
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Signup failed' }, { status: 500 });
  }
}
