import { useEffect, useState } from 'react';
import { choiceOf, type Choice } from '../nomad/room';
import '../styles/fugue-tile.css';

// FUGUE IN THE THEMES PANEL. Its tile is his two slashes and does not say its name until she points at it (Nick, Dec 5); the Room row stands where Page stands in the other looks, as in Nomad: her Page is the room's own light.
export function FuguePlate() {
  return (
    <svg className="wz-fugue-plate" viewBox="0 0 155 176" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <polygon className="fg-light" points="96,-6 190,-6 99,182 5,182" />
      <g className="fg-pair"><line className="fg-l" x1="86" y1="62" x2="60" y2="114" /><line className="fg-r" x1="97" y1="62" x2="71" y2="114" /></g>
    </svg>
  );
}
export function FugueRoomRow() {
  const root = document.documentElement, [, tick] = useState(0);
  useEffect(() => { const mo = new MutationObserver(() => tick((x) => x + 1)); mo.observe(root, { attributes: true, attributeFilter: ['data-room', 'data-fugue-room'] }); return () => mo.disconnect(); }, [root]);
  const value = choiceOf(root.getAttribute('data-room')), pick = (c: Choice): void => { if (c === 'clock') root.removeAttribute('data-room'); else root.setAttribute('data-room', c); };
  return (
    <div className="mode-crow fugue-theme-room">
      <span>Room</span>
      <div className="mode-seg">
        {([['light', 'Light'], ['dark', 'Dark'], ['clock', 'Automatic']] as [Choice, string][]).map(([v, txt]) => (
          <button key={v} type="button" className={value === v ? 'on' : ''} aria-pressed={value === v} onClick={() => pick(v)}>{txt}</button>
        ))}
      </div>
    </div>
  );
}
