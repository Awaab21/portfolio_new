import SplitText from './SplitText';
import { STEPS } from '@/data/content';

export default function Process() {
  return (
    <section className="s" id="process"><div className="wrap">
      <p className="kicker reveal" id="k-process">How I build</p>
      <SplitText as="h2" className="hand" id="h-process" text="Talk, sketch, build, launch." />
      <div className="steps" id="steps">
        {STEPS.map((s, i) => (
          <div className="step" key={s.title}>
            <div className="step-main">
              <div className="num">{i + 1}</div>
              <SplitText as="h3" className="sname" text={s.title} />
              <p className="sline reveal">{s.line}</p>
            </div>
            <div className="iconbox" data-icon={s.icon} />
          </div>
        ))}
      </div>
    </div></section>
  );
}
