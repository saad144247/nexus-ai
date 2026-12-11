import jwt from 'jsonwebtoken';
import { cookies } from 'next/headers';

export interface AuthPayload {
  id: string;
  email: string;
  name: string;
  workspaceId: string;
}

const JWT_SECRET =
  process.env.JWT_SECRET ||
  'nexus_ai_super_secret_jwt_key_change_in_production_2026';

export const AUTH_COOKIE_NAME = 'nexus_token';

export function signAuthToken(payload: AuthPayload): string {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: '7d' });
}

export async function getAuthUser(req?: Request): Promise<AuthPayload | null> {
  try {
    const cookieStore = await cookies();
    const cookieToken = cookieStore.get(AUTH_COOKIE_NAME)?.value;
    const authHeader = req?.headers.get('authorization');
    const bearerToken =
      authHeader && authHeader.startsWith('Bearer ')
        ? authHeader.slice(7)
        : undefined;

    const token = cookieToken || bearerToken;
    if (!token) return null;

    return jwt.verify(token, JWT_SECRET) as AuthPayload;
  } catch {
    return null;
  }
}
