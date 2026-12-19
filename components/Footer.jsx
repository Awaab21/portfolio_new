import GithubIcon from './GithubIcon';
import { ME } from '@/data/content';

export default function Footer() {
  return (
    <footer>
      <span>© awaab · written by hand, built with Claude Code and Higgsfield</span>
      <span><a href={ME.github} target="_blank" rel="noopener noreferrer" className="gh-inline"><GithubIcon size={15} /> github</a> · scroll back up, the pen rewinds ↑</span>
    </footer>
  );
}
