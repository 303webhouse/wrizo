// THE ONE MARK (MAPS; Fable's follow-a-person-brief-dec24.md): a small dotted road from one place to another, named for the person on hover, on the keyboard's focus and to a screen reader.
// While the road stands, Play (or Pause) stands beside it, in the same way.
import { useRef } from 'react';
import { InkTip } from '../../../components/ink/InkTip';
import './follow.css';

export function FollowDoor({ name, on, onPress, dress, play }: { name: string; on: boolean; onPress: () => void; /** the screen's own tool class, where it has one */ dress?: string; play?: { running: boolean; name: string; onPress: () => void } }) {
  const box = useRef<HTMLSpanElement>(null);
  return (
    <span ref={box} className="wz-follow-door">
      <button type="button" className={dress} data-follow-door="" aria-pressed={on} aria-label={name} data-tip={name} onClick={onPress}>
        <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
          <circle cx="4" cy="19" r="2.6" fill="currentColor" /><circle cx="20" cy="5" r="2.6" fill="currentColor" />
          {[[8.4, 17.6], [11.4, 14.8], [12, 11], [13.4, 7.6], [16.6, 5.6]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="1.15" fill="currentColor" />)}
        </svg>
      </button>
      {play ? (
        <button type="button" className={dress} data-follow-play="" aria-pressed={play.running} aria-label={play.name} data-tip={play.name} onClick={play.onPress}>
          <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true">{play.running ? <path d="M3.5 2.5h3v11h-3zM9.5 2.5h3v11h-3z" fill="currentColor" /> : <path d="M4 2.5 13.5 8 4 13.5Z" fill="currentColor" />}</svg>
        </button>
      ) : null}
      <InkTip root={box} />
    </span>
  );
}
