import SplitText from './SplitText';
import { WORK } from '@/data/content';

export default function Work() {
  return (
    <section className="s" id="work"><div className="wrap">
      <p className="kicker reveal" id="k-work">Selected work</p>
      <SplitText as="h2" className="hand" id="h-work" text="Things I've made." />
      <div className="cards" id="cards">
        {WORK.map((w) => {
          const inner = (
            <>
              <span className="tape" />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={w.image} alt={`${w.name} project thumbnail`} width="960" height="600" loading="lazy" />
              {w.demo ? <span className="demo-tag">DEMO</span> : null}
            </>
          );
          return (
            <article className="card reveal" id={`card-${w.id}`} key={w.id}>
              {w.link ? <a className="photo" href={w.link} target="_blank" rel="noopener noreferrer">{inner}</a> : <div className="photo">{inner}</div>}
              <h3 className="cname">{w.name}</h3>
              <p className="cline">{w.line}</p>
            </article>
          );
        })}
      </div>
    </div></section>
  );
}
