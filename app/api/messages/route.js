import { messagesCollection } from '@/lib/mongodb';
import { ok, fail, isAdmin, rateLimited, serialize } from '@/lib/http';
import { validateMessage } from '@/lib/validate';

export const dynamic = 'force-dynamic';

// GET /api/messages?status=new&q=text&page=1&limit=50   (admin only)
export async function GET(request) {
  if (!isAdmin(request)) return fail('Unauthorized', 401);
  try {
    const sp = new URL(request.url).searchParams;
    const limit = Math.min(200, Math.max(1, parseInt(sp.get('limit') || '50', 10) || 50));
    const page = Math.max(1, parseInt(sp.get('page') || '1', 10) || 1);
    const filter = {};
    if (['new', 'read', 'archived'].includes(sp.get('status'))) filter.status = sp.get('status');
    const q = (sp.get('q') || '').trim().slice(0, 80);
    if (q) { const re = { $regex: q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), $options: 'i' }; filter.$or = [{ name: re }, { email: re }, { message: re }]; }
    const col = await messagesCollection();
    const [docs, total] = await Promise.all([
      col.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).toArray(),
      col.countDocuments(filter)
    ]);
    return ok({ data: docs.map(serialize), total, page, limit });
  } catch (e) { return fail('Database error: ' + e.message, 500); }
}

// POST /api/messages   (public: the "say hi" form)
export async function POST(request) {
  if (rateLimited(request)) return fail('Too many messages, try again later', 429);
  let body; try { body = await request.json(); } catch { return fail('Invalid JSON'); }
  if (body && body.website) return ok({ ok: true }, 201); // honeypot: pretend success to bots
  const { errors, out } = validateMessage(body, false);
  if (Object.keys(errors).length) return fail('Validation failed', 422, { fields: errors });
  try {
    const now = new Date().toISOString();
    const doc = { ...out, status: 'new', createdAt: now, updatedAt: now };
    const col = await messagesCollection();
    const r = await col.insertOne(doc);
    return ok({ ok: true, id: String(r.insertedId) }, 201);
  } catch (e) { return fail('Database error: ' + e.message, 500); }
}
