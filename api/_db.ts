/**
 * Drizzle ORM — Supabase/Neon/Postgres adapter
 * Vercel Serverless Functions-ისთვის
 */
import { drizzle } from 'drizzle-orm/neon-serverless';
import { neon, neonConfig } from '@neondatabase/serverless';
import * as schema from '../src/api/database/schema';

// Supabase uses standard Postgres protocol — neon serverless driver works with it
neonConfig.fetchConnectionCache = true;

const getDb = () => {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error('DATABASE_URL env variable is not set');
  const sql = neon(url);
  return drizzle(sql, { schema });
};

export { getDb, schema };
