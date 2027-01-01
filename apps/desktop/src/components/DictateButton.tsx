// THE MICROPHONE OF FREE WRITE (TUTOR-B; Fable, Dec 24, 7:46 am). Nick, Jan 1: "let's move that over to being an icon next to the other two in the bottom right corner": the third round button there, in their look, coming and going with them (flux3/FluxJackedHints.tsx LeaveX); while it listens it stays. On a computer, and only where the browser can listen on the machine itself (store/dictate.ts). What it hears shows beside it and nowhere else;
// a finished phrase goes onto the page as typed words do, once, with one space. The first press, where the speech pack is not there yet, says so in one line with one button. Escape, the button, leaving the page or
// the window stops it. The page never moves and the editor is never touched but by the phrase.
import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { availability, getPack, listen, speechLang, type Availability, type Listener } from '../store/dictate';

export interface DictateWords { name: string; listening: string; hearing: string; pack: string; get: string; close: string; getting: string; failed: string }

/** a computer whose browser cannot listen on the machine: Settings says why Free Write has no microphone (a phone's keyboard has its own, so nothing is said there) */
export function useNoDictate(): boolean {
  const [none, setNone] = useState(false);
  useEffect(() => {
    let live = true;
    if (!window.matchMedia?.('(pointer: coarse)').matches) void availability(speechLang()).then((a) => { if (live) setNone(a === 'none'); });
    return () => { live = false; };
  }, []);
  return none;
}

export default function DictateButton({ words, onPhrase }: { words: DictateWords; onPhrase: (phrase: string) => void }) {
  const [can, setCan] = useState<Availability>('none');
  const [ask, setAsk] = useState(false);
  const [on, setOn] = useState(false);
  const [hearing, setHearing] = useState('');
  const [failed, setFailed] = useState(false);   // the speech pack did not come down: said, until she presses again
  const getting = useRef(false);
  const listener = useRef<Listener | null>(null);
  const phrase = useRef(onPhrase);
  phrase.current = onPhrase;
  const lang = speechLang();
  useEffect(() => {
    let live = true;
    // a computer's button: a phone's keyboard has its own microphone
    if (window.matchMedia?.('(pointer: coarse)').matches) return undefined;
    void availability(lang).then((a) => { if (live) setCan(a); });
    return () => { live = false; };
  }, [lang]);
  const stop = () => { listener.current?.stop(); listener.current = null; };
  useEffect(() => () => stop(), []);
  useEffect(() => {
    if (!on) return undefined;
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); stop(); } };
    const away = () => stop();
    window.addEventListener('keydown', key, true); window.addEventListener('blur', away); document.addEventListener('visibilitychange', away);
    return () => { window.removeEventListener('keydown', key, true); window.removeEventListener('blur', away); document.removeEventListener('visibilitychange', away); };
  }, [on]);
  const start = () => {
    listener.current = listen(lang, { interim: setHearing, phrase: (p) => phrase.current(p), ended: () => { listener.current = null; setOn(false); setHearing(''); } });
    setOn(!!listener.current);
  };
  const press = () => {
    if (on) { stop(); return; }
    if (can === 'available') { start(); return; }
    if (failed) { get(); return; }   // she has said yes to the pack already
    setAsk((was) => !was);
  };
  const get = () => {
    setAsk(false); setFailed(false); setCan('downloading'); getting.current = true;
    void getPack(lang).then(async (ok) => {
      const a = await availability(lang);
      getting.current = false; setCan(a);
      if (ok && a === 'available') start(); else if (a !== 'available') setFailed(true);
    });
  };
  // a pack already on its way when the page opens (asked for in another window): looked at again until it is here
  useEffect(() => {
    if (can !== 'downloading' || getting.current) return undefined;
    const look = window.setInterval(() => { void availability(lang).then((a) => { if (a !== 'downloading') setCan(a); }); }, 2000);
    return () => window.clearInterval(look);
  }, [can, lang]);
  const note = can === 'downloading' ? words.getting : failed && !on ? words.failed : '';
  if (can === 'none') return null;
  return createPortal(
    <div className="wz-dictate" data-dictate={on ? 'on' : 'off'} data-dictate-says={on || ask || note ? '' : undefined}>
      {ask && can === 'downloadable' && (
        <div className="wz-dictate-ask" data-dictate-ask="" role="group" aria-label={words.name}>
          <span>{words.pack}</span>
          <button type="button" data-dictate-get="" onClick={get}>{words.get}</button>
          <button type="button" data-dictate-shut="" aria-label={words.close} title={words.close} onClick={() => setAsk(false)}>×</button>
        </div>
      )}
      <button type="button" className="wz-dictate-mic" data-dictate-button="" aria-label={words.name} title={words.name} aria-pressed={on} disabled={can === 'downloading'} onMouseDown={(e) => e.preventDefault()} onClick={press}>
        <svg viewBox="0 0 40 40" width="40" height="40" aria-hidden="true" focusable="false"><circle cx="20" cy="20" r="19" />
          <path d="M17 14a3 3 0 0 1 6 0v5a3 3 0 0 1 -6 0Z" fill={on ? 'currentColor' : 'none'} /><path d="M13.5 18.5a6.5 6.5 0 0 0 13 0M20 25v3.5M16.5 28.5h7" fill="none" />{on && <path d="M10 16.5v4M30 16.5v4" fill="none" />}</svg>
      </button>
      {on && <span className="wz-dictate-hearing" data-dictate-hearing="">{hearing ? `${words.hearing} ${hearing}` : words.listening}</span>}
      {!on && note && <span className="wz-dictate-hearing" data-dictate-note="">{note}</span>}
      <span role="status" className="wz-dictate-status">{on ? words.listening : note}</span>
    </div>,
    document.body,
  );
}
