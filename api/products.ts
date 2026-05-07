import type { VercelRequest, VercelResponse } from '@vercel/node';
import { getDb, schema } from './_db';
import { eq, like, or } from 'drizzle-orm';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') return res.status(200).end();

  const db = getDb();

  if (req.method === 'GET') {
    const { q, category } = req.query as Record<string, string>;
    let rows;
    if (q) {
      rows = await db.select().from(schema.products).where(
        or(like(schema.products.name, `%${q}%`), like(schema.products.brand, `%${q}%`))
      );
    } else if (category) {
      rows = await db.select().from(schema.products).where(eq(schema.products.category, category));
    } else {
      rows = await db.select().from(schema.products);
    }
    const parsed = rows.map(p => ({
      ...p,
      images: JSON.parse((p.images as string) || '[]'),
      specs: JSON.parse((p.specs as string) || '{}'),
    }));
    return res.json(parsed);
  }

  if (req.method === 'POST') {
    const body = req.body;
    const now = new Date();
    await db.insert(schema.products).values({
      ...body,
      images: JSON.stringify(body.images || [body.image]),
      specs: JSON.stringify(body.specs || {}),
      createdAt: now,
      updatedAt: now,
    });
    return res.json({ success: true, id: body.id });
  }

  res.status(405).json({ error: 'Method not allowed' });
}
