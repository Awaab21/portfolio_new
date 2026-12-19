import { messagesCollection } from '@/lib/mongodb';
import { ok, fail, isAdmin, toId, serialize } from '@/lib/http';
import { validateMessage } from '@/lib/validate';

export const dynamic = 'force-dynamic';

async function guard(request, params) {
  if (!isAdmin(request)) return { res: fail('Unauthorized', 401) };
  const { id } = await params;
  const _id = toId(id);
  if (!_id) return { res: fail('Invalid id', 400) };
  return { _id };
}

// GET /api/messages/:id
export async function GET(request, { params }) {
  const g = await guard(request, params); if (g.res) return g.res;
  try {
    const doc = await (await messagesCollection()).findOne({ _id: g._id });
    return doc ? ok(serialize(doc)) : fail('Not found', 404);
  } catch (e) { return fail('Database error: ' + e.message, 500); }
}

// PUT /api/messages/:id   body: any of { name, email, message, status }
export async function PUT(request, { params }) {
  const g = await guard(request, params); if (g.res) return g.res;
  let body; try { body = await request.json(); } catch { return fail('Invalid JSON'); }
  const { errors, out } = validateMessage(body, true);
  if (Object.keys(errors).length) return fail('Validation failed', 422, { fields: errors });
  try {
    const doc = await (await messagesCollection()).findOneAndUpdate(
      { _id: g._id }, { $set: { ...out, updatedAt: new Date().toISOString() } }, { returnDocument: 'after' });
    return doc ? ok(serialize(doc)) : fail('Not found', 404);
  } catch (e) { return fail('Database error: ' + e.message, 500); }
}

// DELETE /api/messages/:id
export async function DELETE(request, { params }) {
  const g = await guard(request, params); if (g.res) return g.res;
  try {
    const r = await (await messagesCollection()).deleteOne({ _id: g._id });
    return r.deletedCount ? ok({ ok: true, id: String(g._id) }) : fail('Not found', 404);
  } catch (e) { return fail('Database error: ' + e.message, 500); }
}
