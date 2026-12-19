import Link from 'next/link';
import Nav from '@/components/Nav';
import ContactForm from '@/components/ContactForm';
import GithubIcon from '@/components/GithubIcon';
import { ME } from '@/data/content';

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
        <p className="elsewhere">or find my code on
          <a className="gh-link" href={ME.github} target="_blank" rel="noopener noreferrer"><GithubIcon size={26} /> github.com/Awaab21</a>
        </p>
      </div></main>
    </>
  );
}
