// READ ALOUD ON THE PHONE (MOBILE-B; Fable, next-wave-3-brief-dec24.md, part 7: "the same voices rule (only those that speak on the device itself), a play mark at the head of a Section, the sentence lit. It is where
// people listen."). What is said and who says it are TRUST's (reorg/readAloud/spoken.ts, reorg/readVoices.ts); here are the mark, its row, and the light on the phone's page. It reads from the top of the Section to its
// end, one sentence to an utterance; it stops at Close and when she leaves. Nothing is saved, and not a character of the page changes. Loaded with the app, so the first word is spoken inside her own press.
import { useEffect, useState, type ReactNode, type RefObject } from 'react';
import type { DeskTermId } from '../store/deskLexicon';
import { getJournalEntry } from '../store/persistence';
import { buildsContents, buildsItself, withBuilt } from '../store/builtSources';
import { exportPageFiles } from '../store/pageExport';
import { scriptElements } from '../store/scriptWhole';
import { isTreeSection } from '../store/worldTreeOut';
import { castVoices, narratorOf, onVoices, voicesNow } from '../reorg/readVoices';
import { proseSentences, scriptSentences } from '../reorg/readAloud/spoken';
import { scrollPageBy } from './panes';

type T = (term: DeskTermId) => string;
interface Item { text: string; heading?: boolean; speaker: string | null }
interface Run { items: Item[]; names: string[] }

/** A Section with words to say: not a Contents' list, not a drawn family. */
export function readable(id: string): boolean {
  const e = getJournalEntry(id);
  return !!e && !buildsContents(e) && !isTreeSection(e);
}

/** What there is to say, asked once, at her press. */
function collect(id: string): Run {
  const e = getJournalEntry(id);
  if (!e) return { items: [], names: [] };
  if (e.pageType === 'script') {
    const lines = scriptSentences(scriptElements(e).map((el, index) => ({ index, type: el.t, text: el.text })));
    return { names: [...new Set(lines.flatMap((l) => (l.speaker ? [l.speaker] : [])))], items: lines.map((l) => ({ text: l.text, heading: l.heading, speaker: l.speaker })) };
  }
  const builds = buildsItself(e);
  const text = builds ? withBuilt(e).text ?? '' : e.pageSettings?.template ? exportPageFiles(e).txt : e.text ?? '';
  return { names: [], items: proseSentences(text, null).list.map((s) => ({ text: s.text, heading: s.heading, speaker: null })) };
}

// ---- the light -------------------------------------------------------------------------------------------------------------------

/** Where each sentence stands in the page's words, in turn. A cite or a note number inside one prints otherwise, so its first and last words are looked for, each after the sentence before. */
function places(root: HTMLElement | null, items: readonly Item[]): Array<[number, number] | null> {
  const full = root ? textNodes(root).map((n) => n.data).join('') : '';
  let cursor = 0;
  return items.map(({ text }) => {
    const head = text.slice(0, 24), tail = text.slice(-24);
    let a = full.indexOf(head, cursor);
    if (a < 0) a = full.indexOf(head);
    if (a < 0) return null;
    const z = full.indexOf(tail, a + Math.max(0, head.length - tail.length));
    const end = z < 0 ? a + head.length : z + tail.length;
    cursor = end;
    return [a, end];
  });
}
function textNodes(root: Node): Text[] {
  const walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const out: Text[] = [];
  for (let n = walk.nextNode(); n; n = walk.nextNode()) out.push(n as Text);
  return out;
}
function rangeAt(root: HTMLElement | null, at: [number, number] | null | undefined): Range | null {
  if (!root || !at) return null;
  const range = document.createRange();
  let off = 0, started = false;
  for (const node of textNodes(root)) {
    const next = off + node.data.length;
    if (!started && at[0] < next) { range.setStart(node, at[0] - off); started = true; }
    if (started && at[1] <= next) { range.setEnd(node, at[1] - off); return range; }
    off = next;
  }
  return null;
}

type Registry = { set(name: string, lit: unknown): void; delete(name: string): boolean };
const NAMES = ['wz-read', 'wz-read-pale'] as const;
/** Light the sentence being read (the desk's green), and bring it into sight when it has left the screen. A phone that can't light a stretch of text still reads. */
function light(range: Range | null): void {
  const lit = (CSS as unknown as { highlights?: Registry }).highlights, Lit = (window as unknown as { Highlight?: new (r: Range) => unknown }).Highlight;
  if (!lit || !Lit) return;
  for (const name of NAMES) lit.delete(name);
  if (!range) return;
  // the phone's page is dark in Flux's dress, unless the phone is set to light (mobile.css)
  const pale = document.documentElement.getAttribute('data-dress') === 'flux' && !window.matchMedia('(prefers-color-scheme: light)').matches;
  lit.set(pale ? NAMES[1] : NAMES[0], new Lit(range));
  const r = range.getBoundingClientRect();
  if (r.height && (r.top < 130 || r.bottom > window.innerHeight - 100)) scrollPageBy(r.top - window.innerHeight * 0.3);
}

// ---- the mark and its row ----------------------------------------------------------------------------------------------------------

const RATES = [0.8, 1, 1.2, 1.4];
const REST = 350;   // after a heading
let visitRate = 1;   // this visit only: nothing is stored

const Icon = ({ d }: { d: string }) => <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" strokeLinecap="round"><path d={d} /></svg>;

function Reading({ t, run, root, onClose }: { t: T; run: Run; root: RefObject<HTMLDivElement | null>; onClose: () => void }): ReactNode {
  const [at, setAt] = useState(0);
  const [rate, setRate] = useState(visitRate);
  const [paused, setPaused] = useState(false);
  const [stand] = useState(() => places(root.current, run.items));
  useEffect(() => () => { window.speechSynthesis.cancel(); light(null); }, []);
  useEffect(() => {
    const synth = window.speechSynthesis, item = run.items[at];
    const local = voicesNow(), narrator = narratorOf(local, navigator.language, null);
    if (!item || !narrator) { onClose(); return undefined; }
    light(rangeAt(root.current, stand[at]));
    if (paused) return undefined;   // held: nothing is spoken until she goes on (a phone's own pause is not to be trusted)
    let live = true, rest = 0;
    const as = item.speaker ? castVoices(run.names, local, narrator, {}).get(item.speaker) : undefined;
    const u = new SpeechSynthesisUtterance(item.text);
    u.voice = as?.voice ?? narrator;   // always set: left unset, a browser speaks with its own default, which may send the words away
    u.lang = u.voice.lang;
    u.rate = rate;
    u.pitch = as?.pitch ?? 1;
    const next = () => { if (live) setAt((n) => n + 1); };
    u.onend = () => { if (!live) return; if (item.heading) rest = window.setTimeout(next, REST); else next(); };
    u.onerror = () => { if (live) onClose(); };
    synth.cancel();
    synth.resume();
    synth.speak(u);
    return () => { live = false; window.clearTimeout(rest); synth.cancel(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- the run and its places are fixed at her press
  }, [at, rate, paused]);
  const step = (by: number) => { visitRate = RATES[Math.min(RATES.length - 1, Math.max(0, RATES.indexOf(rate) + by))]!; setRate(visitRate); };
  const button = (what: string, name: string, d: string, press: () => void, off = false) => <button type="button" className="mc-ib" data-mc-read={what} aria-label={name} disabled={off} onClick={press}><Icon d={d} /></button>;
  return (
    <div className="mc-aloud mc-aloud-row" role="group" aria-label={t('readAloud')}>
      {button('back', t('readBack'), 'M7 6v12M18 6l-8 6 8 6z', () => setAt((n) => Math.max(0, n - 1)), at <= 0)}
      {button('pause', paused ? t('readGoOn') : t('readPause'), paused ? 'M8 5l11 7-11 7z' : 'M8 5v14M16 5v14', () => setPaused((p) => !p))}
      {button('forward', t('readForward'), 'M17 6v12M6 6l8 6-8 6z', () => setAt((n) => n + 1))}
      {button('slower', t('readSlower'), 'M6 12h12', () => step(-1), rate <= RATES[0]!)}
      <span className="mc-aloud-rate">{`${rate}×`}</span>
      {button('faster', t('readFaster'), 'M6 12h12M12 6v12', () => step(1), rate >= RATES[RATES.length - 1]!)}
      {button('close', t('readClose'), 'M7 7l10 10M17 7L7 17', onClose)}
    </div>
  );
}

export function PhoneAloud({ t, id, root, beside }: { t: T; id: string; root: RefObject<HTMLDivElement | null>; /** another mark that stands with it */ beside?: ReactNode }): ReactNode {
  const [has, setHas] = useState(() => !!window.speechSynthesis && voicesNow().length > 0);
  useEffect(() => { const ask = () => setHas(!!window.speechSynthesis && voicesNow().length > 0); ask(); return onVoices(ask); }, []);
  const [run, setRun] = useState<Run | null>(null);
  const [said, setSaid] = useState(false);
  if (run) return <Reading t={t} run={run} root={root} onClose={() => setRun(null)} />;
  const name = !has ? t('readNoVoices') : getJournalEntry(id)?.pageType === 'script' ? t('tableRead') : t('readAloud');
  return (
    <>
      <div className="mc-aloud">
        {beside}
        <button type="button" className="mc-ib mc-aloud-mark" data-mc-aloud="" aria-label={name} aria-disabled={has ? undefined : true} onClick={() => { if (!has) { setSaid(true); return; } const next = collect(id); if (next.items.length) setRun(next); }}>
          <Icon d="M4 9h4l5-4v14l-5-4H4zM16.5 9a4 4 0 0 1 0 6M19 6.5a7.5 7.5 0 0 1 0 11" />
        </button>
      </div>
      {said && !has && <p className="mc-oncomputer" data-mc-aloud-none="">{t('readNoVoices')}</p>}
    </>
  );
}
