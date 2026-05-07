/**
 * Better Auth — Supabase Postgres adapter for Vercel
 */
import { betterAuth } from 'better-auth';
import { drizzleAdapter } from 'better-auth/adapters/drizzle';
import { getDb, schema } from './_db';

let _auth: ReturnType<typeof betterAuth> | null = null;

export const getAuth = () => {
  if (_auth) return _auth;

  const db = getDb();
  _auth = betterAuth({
    database: drizzleAdapter(db, { provider: 'pg' }),
    emailAndPassword: { enabled: true },
    secret: process.env.BETTER_AUTH_SECRET || 'marte-dev-secret-2025',
    baseURL: process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000',
    advanced: {
      useSecureCookies: process.env.NODE_ENV === 'production',
      defaultCookieAttributes: {
        sameSite: 'lax',
        httpOnly: false,
      },
    },
    trustedOrigins: [process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'],
  });

  return _auth;
};
