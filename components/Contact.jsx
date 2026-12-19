import Link from 'next/link';
import SplitText from './SplitText';
import Seal from './Seal';
import GithubIcon from './GithubIcon';
import { ME } from '@/data/content';

export default function Contact() {
  return (
    <section className="s" id="contact"><div className="wrap">
      <p className="kicker reveal" id="k-contact">Contact</p>
      <SplitText as="h2" className="hand" id="h-contact" text="Let's make something people want to touch." />
      <div className="contact-row">
        <Link className="pill dark big" id="mailBtn" href="/say-hi">{`say hi to ${ME.name} ↗`}</Link>
        <span className="heart-slot" id="heartSlot" />
        <span className="seal-slot" id="sealSlot" aria-hidden="true"><Seal /></span>
      </div>
      <div className="contact-links reveal" id="contactLinks">
        <a href={ME.instagram} target="_blank" rel="noopener noreferrer">instagram</a>
        <a href={`mailto:${ME.email}`}>{ME.email}</a>
        <a href={ME.github} target="_blank" rel="noopener noreferrer" className="gh-inline"><GithubIcon size={24} /> github</a>
        <a href={ME.whatsapp} target="_blank" rel="noopener noreferrer">whatsapp</a>
      </div>
    </div></section>
  );
}
