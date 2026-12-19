import Link from 'next/link';
import Nav from '@/components/Nav';
import AdminPanel from '@/components/AdminPanel';

export const metadata = { title: 'admin · awaab', robots: { index: false } };

export default function AdminPage() {
  return (
    <>
      <Nav />
      <main className="page"><div className="wrap">
        <Link className="back" href="/">← home</Link>
        <h1>messages.</h1>
        <p className="lead">Everyone who said hi. Enter the ADMIN_KEY from your .env.local.</p>
        <AdminPanel />
      </div></main>
    </>
  );
}
