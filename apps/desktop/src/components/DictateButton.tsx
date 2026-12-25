// THE MICROPHONE IN FREE WRITE'S FOOT (TUTOR-B; Fable, Dec 24, 7:46 am). On a computer, and only where the browser can listen on the machine itself (store/dictate.ts). What it hears shows beside it and nowhere else;
// a finished phrase goes onto the page as typed words do, once, with one space. The first press, where the speech pack is not there yet, says so in one line with one button. Escape, the button, leaving the page or
// the window stops it. The page never moves and the editor is never touched but by the phrase.
import { useEffect, useRef, useState } from 'react';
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

export default function DictateButton({ words, asWord, onPhrase }: { words: DictateWords; /** Nomad says the word until Nick draws the sign */ asWord: boolean; onPhrase: (phrase: string) => void }) {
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
  return (
    <div className="wz-dictate" data-dictate={on ? 'on' : 'off'}>
      {ask && can === 'downloadable' && (
        <div className="wz-dictate-ask" data-dictate-ask="" role="group" aria-label={words.name}>
          <span>{words.pack}</span>
          <button type="button" data-dictate-get="" onClick={get}>{words.get}</button>
          <button type="button" data-dictate-shut="" aria-label={words.close} title={words.close} onClick={() => setAsk(false)}>×</button>
        </div>
      )}
      <button type="button" className="wz-dictate-mic" data-dictate-button="" aria-label={words.name} title={words.name} aria-pressed={on} disabled={can === 'downloading'} onMouseDown={(e) => e.preventDefault()} onClick={press}>
        {asWord ? words.name : (
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true">
            {on ? <><rect x="9" y="3" width="6" height="11" rx="3" fill="currentColor" /><path d="M5 11a7 7 0 0 0 14 0M12 18v3M8 21h8" /><path d="M2.5 8v4M21.5 8v4" /></>
              : <><rect x="9" y="3" width="6" height="11" rx="3" /><path d="M5 11a7 7 0 0 0 14 0M12 18v3M8 21h8" /></>}
          </svg>
        )}
      </button>
      {on && <span className="wz-dictate-hearing" data-dictate-hearing="">{hearing ? `${words.hearing} ${hearing}` : words.listening}</span>}
      {!on && note && <span className="wz-dictate-hearing" data-dictate-note="">{note}</span>}
      <span role="status" className="wz-dictate-status">{on ? words.listening : note}</span>
    </div>
  );
}
