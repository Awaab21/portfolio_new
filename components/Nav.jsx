import Link from 'next/link';

export default function Nav({ fade = false }) {
  return (
    <nav id="nav" className={fade ? 'fade' : 'scrolled'}>
      <Link className="logo" href="/">AWAAB</Link>
      <div className="links">
        <Link href="/#about">About</Link><Link href="/#process">Process</Link><Link href="/#work">Work</Link><Link href="/#contact">Contact</Link>
      </div>
      <Link className="pill dark" href="/say-hi">Let&apos;s talk ↗</Link>
    </nav>
  );
}
