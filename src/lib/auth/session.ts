import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { cookies } from 'next/headers';
import { NextRequest } from 'next/server';
import { Profile, UserRole } from '@/types';
import { APP_CONFIG } from '@/lib/config';

export interface AuthSession {
  userId: string;
  email: string;
  role: UserRole;
  fullName: string | null;
  department: string | null;
}

const COOKIE_NAME = 'campusmind_token';

export function signToken(session: AuthSession): string {
  return jwt.sign(session, APP_CONFIG.jwtSecret, { expiresIn: '7d' });
}

export function verifyToken(token: string): AuthSession | null {
  try {
    return jwt.verify(token, APP_CONFIG.jwtSecret) as AuthSession;
  } catch {
    return null;
  }
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 10);
}

export async function comparePassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export async function getSessionFromCookies(): Promise<AuthSession | null> {
  try {
    const cookieStore = cookies();
    const token = cookieStore.get(COOKIE_NAME)?.value;
    if (!token) return null;
    return verifyToken(token);
  } catch {
    return null;
  }
}

export function getSessionFromRequest(request: NextRequest): AuthSession | null {
  try {
    const authHeader = request.headers.get('authorization');
    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.substring(7);
      return verifyToken(token);
    }
    const token = request.cookies.get(COOKIE_NAME)?.value;
    if (token) {
      return verifyToken(token);
    }
    return null;
  } catch {
    return null;
  }
}

export function setSessionCookie(responseHeaders: Headers, token: string): void {
  responseHeaders.append(
    'Set-Cookie',
    `${COOKIE_NAME}=${token}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${7 * 24 * 60 * 60}`
  );
}

export function clearSessionCookie(responseHeaders: Headers): void {
  responseHeaders.append(
    'Set-Cookie',
    `${COOKIE_NAME}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0`
  );
}
