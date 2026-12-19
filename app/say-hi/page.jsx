import Link from 'next/link';
import Nav from '@/components/Nav';
import ContactForm from '@/components/ContactForm';

export const metadata = { title: 'say hi · awaab' };

export default function SayHiPage() {
  return (
    <>
      <Nav />
      <main className="page"><div className="wrap">
        <Link className="back" href="/">← back to the pen</Link>
        <h1>say hi.</h1>
        <p className="lead">Tell me about your idea. Your message is saved to my database and I read every one.</p>
        <ContactForm />
      </div></main>
    </>
  );
}
