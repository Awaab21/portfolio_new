import { NextResponse } from 'next/server';
import { ObjectId } from 'mongodb';
import { timingSafeEqual } from 'node:crypto';

export const ok = (data, status = 200) => NextResponse.json(data, { status });
export const fail = (message, status = 400, extra = {}) => NextResponse.json({ error: message, ...extra }, { status });

export const toId = (id) => (ObjectId.isValid(id) && String(new ObjectId(id)) === id ? new ObjectId(id) : null);
export const serialize = (d) => ({ id: String(d._id), name: d.name, email: d.email, message: d.message, status: d.status, createdAt: d.createdAt, updatedAt: d.updatedAt });

// Admin = request carries the secret from .env.local in the x-admin-key header.
export function isAdmin(request) {
  const key = process.env.ADMIN_KEY || '';
  const sent = request.headers.get('x-admin-key') || '';
  if (!key || key.length !== sent.length) return false;
  return timingSafeEqual(Buffer.from(key), Buffer.from(sent));
}

// Tiny in-memory rate limit for the public POST (5 per 10 minutes per IP).
const hits = new Map();
export function rateLimited(request) {
  const ip = (request.headers.get('x-forwarded-for') || 'local').split(',')[0].trim();
  const now = Date.now(), recent = (hits.get(ip) || []).filter((t) => now - t < 600000);
  recent.push(now); hits.set(ip, recent);
  return recent.length > 5;
}
