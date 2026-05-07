/**
 * Vercel Serverless — Better Auth handler
 * Route: /api/auth/*
 */
import type { VercelRequest, VercelResponse } from '@vercel/node';
import { getAuth } from '../_auth';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  try {
    const auth = getAuth();
    const url = new URL(req.url!, `https://${req.headers.host}`);
    const webRequest = new Request(url.toString(), {
      method: req.method,
      headers: req.headers as Record<string, string>,
      body: req.method !== 'GET' && req.method !== 'HEAD'
        ? JSON.stringify(req.body)
        : undefined,
    });

    const response = await auth.handler(webRequest);
    res.status(response.status);
    response.headers.forEach((value, key) => res.setHeader(key, value));
    const body = await response.text();
    res.send(body);
  } catch (err: any) {
    console.error('[auth]', err);
    res.status(500).json({ error: err.message });
  }
}
