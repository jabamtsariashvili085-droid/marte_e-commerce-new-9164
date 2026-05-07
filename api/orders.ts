import type { VercelRequest, VercelResponse } from '@vercel/node';
import { getDb, schema } from './_db';
import { desc } from 'drizzle-orm';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') return res.status(200).end();

  const db = getDb();

  if (req.method === 'GET') {
    const rows = await db.select().from(schema.orders).orderBy(desc(schema.orders.createdAt));
    return res.json(rows.map(o => ({ ...o, items: JSON.parse((o.items as string) || '[]') })));
  }

  if (req.method === 'POST') {
    const body = req.body;
    const id = `ORD-${Date.now()}`;
    await db.insert(schema.orders).values({
      ...body,
      id,
      items: JSON.stringify(body.items),
      createdAt: new Date(),
      updatedAt: new Date(),
    });
    return res.json({ success: true, id });
  }

  res.status(405).json({ error: 'Method not allowed' });
}
