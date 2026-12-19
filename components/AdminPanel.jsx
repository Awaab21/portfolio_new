'use client';
import { useCallback, useEffect, useState } from 'react';

// Uses all four verbs: GET (list) · PUT (status / edit) · DELETE · and POST is the public form.
export default function AdminPanel() {
  const [key, setKey] = useState('');
  const [msgs, setMsgs] = useState([]);
  const [total, setTotal] = useState(0);
  const [status, setStatus] = useState('');
  const [q, setQ] = useState('');
  const [err, setErr] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => { try { setKey(sessionStorage.getItem('adminKey') || ''); } catch {} }, []);

  const api = useCallback(async (path, opts = {}) => {
    const res = await fetch(path, { ...opts, headers: { 'Content-Type': 'application/json', 'x-admin-key': key, ...(opts.headers || {}) } });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || 'Request failed');
    return data;
  }, [key]);

  const load = useCallback(async () => {
    if (!key) return;
    setLoading(true); setErr('');
    try {
      const sp = new URLSearchParams(); if (status) sp.set('status', status); if (q) sp.set('q', q);
      const d = await api('/api/messages?' + sp);
      setMsgs(d.data); setTotal(d.total);
      try { sessionStorage.setItem('adminKey', key); } catch {}
    } catch (e) { setErr(e.message); setMsgs([]); setTotal(0); }
    setLoading(false);
  }, [api, key, status, q]);

  useEffect(() => { if (key) load(); /* eslint-disable-next-line */ }, [status]);

  async function setMsgStatus(id, s) {
    try { const u = await api('/api/messages/' + id, { method: 'PUT', body: JSON.stringify({ status: s }) }); setMsgs((m) => m.map((x) => (x.id === id ? u : x))); } catch (e) { setErr(e.message); }
  }
  async function edit(m) {
    const message = window.prompt('Edit message', m.message);
    if (message === null) return;
    try { const u = await api('/api/messages/' + m.id, { method: 'PUT', body: JSON.stringify({ message }) }); setMsgs((x) => x.map((y) => (y.id === m.id ? u : y))); } catch (e) { setErr(e.message); }
  }
  async function remove(id) {
    if (!window.confirm('Delete this message permanently?')) return;
    try { await api('/api/messages/' + id, { method: 'DELETE' }); setMsgs((m) => m.filter((x) => x.id !== id)); setTotal((t) => t - 1); } catch (e) { setErr(e.message); }
  }

  return (
    <>
      <form className="admin-bar" onSubmit={(e) => { e.preventDefault(); load(); }}>
        <input type="password" placeholder="admin key" value={key} onChange={(e) => setKey(e.target.value)} aria-label="Admin key" />
        <input placeholder="search…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search" />
        <select value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Status filter" className="pill ghost">
          <option value="">all</option><option value="new">new</option><option value="read">read</option><option value="archived">archived</option>
        </select>
        <button className="pill dark" type="submit">{loading ? 'loading…' : 'load'}</button>
      </form>
      {err && <p className="note err">{err}</p>}
      <p className="lead">{total} message{total === 1 ? '' : 's'}</p>
      <div className="msgs">
        {msgs.map((m) => (
          <article className={`msg ${m.status}`} key={m.id}>
            <h3>{m.name}<span className={`tag ${m.status}`}>{m.status}</span></h3>
            <div className="meta"><a href={`mailto:${m.email}`}>{m.email}</a> · {new Date(m.createdAt).toLocaleString()}</div>
            <p>{m.message}</p>
            <div className="row">
              {m.status !== 'read' && <button className="pill ghost" onClick={() => setMsgStatus(m.id, 'read')}>mark read</button>}
              {m.status !== 'archived' && <button className="pill ghost" onClick={() => setMsgStatus(m.id, 'archived')}>archive</button>}
              {m.status !== 'new' && <button className="pill ghost" onClick={() => setMsgStatus(m.id, 'new')}>mark new</button>}
              <button className="pill ghost" onClick={() => edit(m)}>edit</button>
              <button className="pill dark" onClick={() => remove(m.id)}>delete</button>
            </div>
          </article>
        ))}
      </div>
    </>
  );
}
