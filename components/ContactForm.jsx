'use client';
import { useState } from 'react';

// POST /api/messages
export default function ContactForm() {
  const [state, setState] = useState({ busy: false, ok: false, error: '', fields: {} });

  async function onSubmit(e) {
    e.preventDefault();
    const form = e.currentTarget;
    const body = Object.fromEntries(new FormData(form));
    setState({ busy: true, ok: false, error: '', fields: {} });
    try {
      const res = await fetch('/api/messages', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
      const data = await res.json().catch(() => ({}));
      if (res.ok) { form.reset(); setState({ busy: false, ok: true, error: '', fields: {} }); }
      else setState({ busy: false, ok: false, error: data.error || 'Something went wrong', fields: data.fields || {} });
    } catch { setState({ busy: false, ok: false, error: 'Network error, try again', fields: {} }); }
  }

  const f = state.fields;
  return (
    <form className="form" onSubmit={onSubmit} noValidate>
      <div className="field"><label htmlFor="name">Your name</label><input id="name" name="name" maxLength={80} required autoComplete="name" />{f.name && <p className="note err">{f.name}</p>}</div>
      <div className="field"><label htmlFor="email">Email</label><input id="email" name="email" type="email" maxLength={160} required autoComplete="email" />{f.email && <p className="note err">{f.email}</p>}</div>
      <div className="field"><label htmlFor="message">Message</label><textarea id="message" name="message" maxLength={2000} required />{f.message && <p className="note err">{f.message}</p>}</div>
      <input className="hp" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" />
      <div><button className="pill dark big" type="submit" disabled={state.busy}>{state.busy ? 'sending…' : 'send it ↗'}</button></div>
      {state.ok && <p className="note ok">thank you, got it! i&apos;ll write back soon ✎</p>}
      {state.error && !Object.keys(f).length && <p className="note err">{state.error}</p>}
    </form>
  );
}
