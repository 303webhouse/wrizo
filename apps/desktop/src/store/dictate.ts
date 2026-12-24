// DICTATE (TUTOR-B, from FIX's plan of Dec 22, 8:09 am, Step 1; Nick's yes to VOICE's defaults; Fable, Dec 24, 7:46 am). The browser's own speech recognition, ON HER MACHINE ONLY: `processLocally` is set true before
// a word is heard and is never set false, and a browser that cannot listen on the machine has no button at all. No sound is kept, nothing is saved but her words, nothing goes to any server of ours or anyone's. The one
// thing that comes in from outside is the browser's own speech pack, once, when she asks for it. Pure of React and of the page: the page decides what to do with what is heard.
export type Availability = 'none' | 'available' | 'downloadable' | 'downloading';
interface Result { isFinal: boolean; 0: { transcript: string } }
interface Recognition {
  lang: string; continuous: boolean; interimResults: boolean; processLocally: boolean;
  onresult: ((e: { resultIndex: number; results: ArrayLike<Result> }) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
  start(): void; stop(): void; abort(): void;
}
interface Engine {
  new (): Recognition;
  available(o: { langs: string[]; processLocally: boolean }): Promise<string>;
  install?(o: { langs: string[]; processLocally: boolean }): Promise<boolean>;
}
/** the engine that can listen on the machine; a browser without `available` cannot say that it does, so it is not one */
const engine = (): Engine | null => {
  const E = (window as unknown as { SpeechRecognition?: Engine }).SpeechRecognition;
  return typeof E === 'function' && typeof E.available === 'function' ? E : null;
};
export const speechLang = (): string => navigator.language || 'en-US';
const HERE = (lang: string) => ({ langs: [lang], processLocally: true });

export async function availability(lang: string): Promise<Availability> {
  const E = engine();
  if (!E) return 'none';
  try {
    const a = await E.available(HERE(lang));
    return a === 'available' || a === 'downloadable' || a === 'downloading' ? a : 'none';
  } catch { return 'none'; }
}
/** the browser's own speech pack, at her press */
export async function getPack(lang: string): Promise<boolean> {
  const E = engine();
  if (!E?.install) return false;
  try { return await E.install(HERE(lang)); } catch { return false; }
}

export interface Listener { stop(): void }
/** listen until she stops it, a long silence, or a fault. `phrase` gets each finished phrase once; `interim` what is still being heard */
export function listen(lang: string, on: { interim: (text: string) => void; phrase: (text: string) => void; ended: () => void }): Listener | null {
  const E = engine();
  if (!E) return null;
  const r = new E();
  r.lang = lang; r.continuous = true; r.interimResults = true;
  r.processLocally = true;
  if (r.processLocally !== true) return null;   // a browser that will not take the word never hears her
  let wanted = true, over = false;
  const finish = () => { if (over) return; over = true; wanted = false; r.onresult = null; r.onerror = null; r.onend = null; on.interim(''); on.ended(); };
  r.onresult = (e) => {
    let hearing = '';
    for (let i = e.resultIndex; i < e.results.length; i += 1) {
      const said = e.results[i][0].transcript;
      if (e.results[i].isFinal) { const phrase = said.trim(); if (phrase) on.phrase(phrase); } else hearing += said;
    }
    on.interim(hearing.trim());
  };
  // silence, no microphone, no leave: it stops, and she presses again when she likes
  r.onerror = () => { wanted = false; };
  r.onend = () => { if (!wanted) { finish(); return; } try { r.start(); } catch { finish(); } };
  try { r.start(); } catch { return null; }
  return { stop: () => { try { r.abort(); } catch { /* it has ended of itself */ } finish(); } };
}
