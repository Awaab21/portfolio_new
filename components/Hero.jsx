import Link from 'next/link';
import SplitText from './SplitText';
import Bottle from './Bottle';
import { ME } from '@/data/content';

export default function Hero() {
  const [before, after] = ME.headline.split(ME.headlineItalic);
  return (
    <section className="hero" id="top">
      <canvas id="doodle" aria-hidden="true" />
      <SplitText as="p" id="hi" className="hand" text={`hi, i'm ${ME.name}`} />
      <canvas id="word" role="img" aria-label="portfolio, handwritten" />
      <h1 id="headline" className="fade">{before}<em>{ME.headlineItalic}</em>{after}</h1>
      <p id="subline" className="fade">{ME.subline}</p>
      <div className="btns fade" id="heroBtns">
        <a className="pill dark" href="#work">See my work</a>
        <Link className="pill ghost" href="/say-hi">Let&apos;s talk ↗</Link>
      </div>
      <p className="hint fade" id="hint">
        <span className="fine">psst… draw anywhere up here, then scroll. the pen keeps going ✎</span>
        <span className="coarse">scroll down. the pen keeps writing ✎</span>
      </p>
      <button className="clear" id="clear" type="button">clear ✕</button>
      <Bottle />
    </section>
  );
}
