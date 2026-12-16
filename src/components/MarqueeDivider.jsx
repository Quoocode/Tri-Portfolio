import { Fragment } from 'react';

const EMOTES = ['✦', '🔥', '😂', '♥', '🤯', '✨', '😎', '🎬', '🚀', '👀', '💯', '🤓'];

const ITEMS = EMOTES.map((emote) => (
  <Fragment key={emote}>
    <b>AnhLonTriVo</b><span>{emote}</span>
  </Fragment>
));

export default function MarqueeDivider() {
  return (
    <div className="marq" aria-hidden="true">
      <div className="marq__t">{ITEMS}</div>
      <div className="marq__t">{ITEMS}</div>
    </div>
  );
}
