import SplitText from './SplitText';
import { ME, SKILLS } from '@/data/content';

export default function About() {
  return (
    <section className="s" id="about"><div className="wrap">
      <p className="kicker reveal" id="k-about">About me</p>
      <SplitText as="h2" className="hand" id="h-about" text={ME.aboutHeading} />
      <div className="reveal" id="about-body">
        <p id="about-text">{ME.about}</p>
        <ul className="pills" id="skills">{SKILLS.map((s) => <li key={s}>{s}</li>)}</ul>
      </div>
    </div></section>
  );
}
