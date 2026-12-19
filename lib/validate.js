export const STATUSES = ['new', 'read', 'archived'];
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

// partial=false -> every field required (POST). partial=true -> only validate the fields present (PUT).
export function validateMessage(body, partial = false) {
  const errors = {}, out = {};
  if (!body || typeof body !== 'object') return { errors: { body: 'Send a JSON object' }, out };
  const text = (k, min, max) => {
    if (body[k] === undefined) { if (!partial) errors[k] = 'Required'; return; }
    const v = String(body[k]).trim();
    if (v.length < min || v.length > max) errors[k] = `Must be ${min}-${max} characters`; else out[k] = v;
  };
  text('name', 1, 80); text('message', 1, 2000);
  if (body.email === undefined) { if (!partial) errors.email = 'Required'; }
  else { const e = String(body.email).trim().toLowerCase(); if (!EMAIL.test(e) || e.length > 160) errors.email = 'Invalid email'; else out.email = e; }
  if (body.status !== undefined) { if (!STATUSES.includes(body.status)) errors.status = 'Must be one of ' + STATUSES.join(', '); else out.status = body.status; }
  if (partial && !Object.keys(out).length && !Object.keys(errors).length) errors.body = 'Nothing to update';
  return { errors, out };
}
