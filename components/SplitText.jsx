import { Fragment } from 'react';

// Renders text as one span per character (words kept together) so the pen can "write" it letter by letter.
export default function SplitText({ as: Tag = 'span', text, ...props }) {
  const words = text.split(' ');
  return (
    <Tag aria-label={text} {...props}>
      {words.map((w, i) => (
        <Fragment key={i}>
          <span className="w">{[...w].map((ch, j) => <span key={j} className="c" aria-hidden="true">{ch}</span>)}</span>
          {i < words.length - 1 ? ' ' : null}
        </Fragment>
      ))}
    </Tag>
  );
}
