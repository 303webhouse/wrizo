// ROLL FOR IDEAS (Fable, Jan 1, 2027; Nick, Dec 31, 5:41 pm, of the dice: "I also don't really even understand what it is, how it's supposed to work, or why it's laid out like a strip menu the way it is"). It is a window now, and says what it is in one line. What
// she can roll stands at the left: a person, a place, a scene. What was rolled stands in the middle as large cards: a press on a card rolls that one again, its lock keeps it, and Roll throws the rest. A name is made in the sound of the names already in her World, or
// of the ones she types. New Person and New Place open a Note with the roll in it. Nothing is saved by rolling; what she rolled is there while this window of the app is open. No AI has a part in it.
import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { createPortal } from 'react-dom';
import { forge, readSamples } from './nameForge';
import { roll, TABLES, type Rolled, type RollSet } from './tables';
import type { DeskTermId } from '../../store/lexicon/terms';
import { DieMark } from './dieMarks';
import '../../styles/80-preset-gallery.css';
import '../../styles/86-roll-window.css';

const KINDS: ReadonlyArray<{ id: RollSet; word: DeskTermId; line: DeskTermId; d: string; make?: DeskTermId }> = [
  { id: 'person', word: 'dicePerson', line: 'rollPersonSay', make: 'rollNewPerson', d: 'M12 11.5a3.6 3.6 0 1 0 0-7.2 3.6 3.6 0 0 0 0 7.2zM5 20c.5-3.8 3.3-5.7 7-5.7s6.5 1.9 7 5.7' },
  { id: 'place', word: 'dicePlace', line: 'rollPlaceSay', make: 'rollNewPlace', d: 'M12 21s6.3-6.2 6.3-11.1a6.3 6.3 0 1 0-12.6 0C5.7 14.8 12 21 12 21zM12 12.3a2.4 2.4 0 1 0 0-4.8 2.4 2.4 0 0 0 0 4.8z' },
  { id: 'room', word: 'rollScene', line: 'rollSceneSay', d: 'M7 20V4h10v16M4 20h16M14 12h.01' },
];
const LINE_WORDS: Record<string, DeskTermId> = { name: 'rollName', size: 'diceSize', condition: 'rollAge', terrain: 'diceTerrain', weather: 'diceWeather', role: 'diceRole', manner: 'diceManner', want: 'diceWant', time: 'diceTime', light: 'diceLight', ways: 'diceWays' };
/** where her World has no names yet and she has typed none */
const SOUNDS = 'Mara, Odren, Kell, Isolde, Bram, Sefa, Tovin, Adwen';
const NAMED = new Set<RollSet>(['person', 'place']), linesOf = (set: RollSet): string[] => [...(NAMED.has(set) ? ['name'] : []), ...TABLES[set].map((l) => l.id)];

interface Kept { sounds: string | null; rolled: Partial<Record<RollSet, Rolled>>; locks: Set<string> }
const kept = new Map<string, Kept>();   // this sitting only, by World

export interface RollMake { set: 'person' | 'place'; name: string; words: Rolled }

export function RollWindow({ t, world, at, names, onMake, onShut }: {
  t: (term: DeskTermId) => string; world: string; /** where it opens: the list whose die she pressed */ at: 'person' | 'place';
  /** the names already in her World, for the sound of new ones */ names: readonly string[];
  onMake: (made: RollMake) => void; onShut: () => void;
}) {
  const was = kept.get(world) ?? { sounds: null, rolled: {}, locks: new Set<string>() };
  const [set, setSet] = useState<RollSet>(at), [sounds, setSounds] = useState(was.sounds ?? names.slice(0, 8).join(', ')), [rolled, setRolled] = useState(was.rolled), [locks, setLocks] = useState<ReadonlySet<string>>(was.locks), [turn, setTurn] = useState<Record<string, number>>({});
  useEffect(() => { kept.set(world, { sounds, rolled, locks: new Set(locks) }); }, [world, sounds, rolled, locks]);
  const nameOf = (not?: string): string => { const read = readSamples(sounds), from = read.names.length >= 2 ? read.names : readSamples(SOUNDS).names, got = forge(from, Math.random).names.filter((n) => n !== not && !names.includes(n)); return got[Math.floor(Math.random() * got.length)] ?? not ?? ''; };
  const turned = (ids: readonly string[]) => setTurn((n) => { const next = { ...n }; for (const id of ids) next[id] = (next[id] ?? 0) + 1; return next; });
  const throwAll = (kind: RollSet, keep: ReadonlySet<string>) => setRolled((r) => {
    const had = r[kind] ?? null, out = roll(kind, Math.random, had, new Set(TABLES[kind].filter((l) => keep.has(`${kind}:${l.id}`)).map((l) => l.id)));
    if (NAMED.has(kind)) out.name = had?.name && keep.has(`${kind}:name`) ? had.name : nameOf(had?.name);
    return { ...r, [kind]: out };
  });
  // she never looks at an empty window: a kind is rolled the first time it is shown
  useEffect(() => { if (!rolled[set]) throwAll(set, new Set()); }, [set]);   // eslint-disable-line react-hooks/exhaustive-deps
  const go = () => { throwAll(set, locks); turned(linesOf(set).filter((id) => !locks.has(`${set}:${id}`)).map((id) => `${set}:${id}`)); };
  const one = (id: string) => {
    setRolled((r) => { const had = r[set]; if (!had) return r; if (id === 'name') return { ...r, [set]: { ...had, name: nameOf(had.name) } }; const others = new Set(TABLES[set].filter((l) => l.id !== id).map((l) => l.id)); return { ...r, [set]: { ...had, ...roll(set, Math.random, had, others) } }; });
    turned([`${set}:${id}`]);
  };
  const lock = (id: string) => setLocks((now) => { const next = new Set(now), key = `${set}:${id}`; if (next.has(key)) next.delete(key); else next.add(key); return next; });

  const root = useRef<HTMLDivElement>(null), first = useRef<HTMLButtonElement>(null);
  useEffect(() => { const back = document.activeElement as HTMLElement | null; first.current?.focus(); return () => { if (back?.isConnected) back.focus({ preventScroll: true }); }; }, []);
  const onKey = (e: KeyboardEvent) => {
    e.stopPropagation();
    if (e.key === 'Escape') { e.preventDefault(); onShut(); return; }
    if (e.key !== 'Tab' || !root.current) return;
    const all = [...root.current.querySelectorAll<HTMLElement>('button, input')].filter((x) => x.offsetParent), end = e.shiftKey ? all[0] : all[all.length - 1];
    if (document.activeElement === end) { e.preventDefault(); (e.shiftKey ? all[all.length - 1] : all[0])?.focus(); }
  };
  const kind = KINDS.find((k) => k.id === set)!, result = rolled[set];
  return createPortal(
    <div className="wz-new-over" data-roll-window="" onPointerDown={(e) => { e.stopPropagation(); if (e.target === e.currentTarget) onShut(); }} onMouseDown={(e) => e.stopPropagation()} onClick={(e) => e.stopPropagation()}>
      <div ref={root} className="wz-new wz-roll" role="dialog" aria-modal="true" aria-label={t('rollTitle')} data-view="roll" onKeyDown={onKey}>
        <div className="wz-new-head">
          <h2>{t('rollTitle')}</h2>
          <p className="wz-roll-what">{t('rollWhat')}</p>
          <button type="button" className="wz-new-x" aria-label={t('diceClose')} title={t('diceClose')} data-roll-shut="" onClick={onShut}>×</button>
        </div>
        <div className="wz-pg">
          <nav className="wz-pg-needs" aria-label={t('rollTitle')}>
            {KINDS.map((k) => (
              <button key={k.id} type="button" className="wz-pg-need" data-roll-kind={k.id} aria-current={set === k.id ? 'true' : undefined} onClick={() => setSet(k.id)}>
                <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={k.d} /></svg>
                <span><b>{t(k.word)}</b><span>{t(k.line)}</span></span>
              </button>
            ))}
          </nav>
          <div className="wz-roll-main" data-roll-set={set}>
            <ul className="wz-roll-cards" data-count={linesOf(set).length}>
              {result && linesOf(set).map((id, i) => {
                const shut = locks.has(`${set}:${id}`), label = t(LINE_WORDS[id]), word = result[id] ?? '';
                return (
                  <li key={id} className="wz-roll-card" data-roll-card={id} data-word={word} data-shut={shut ? '' : undefined}>
                    <h3>{label}</h3>
                    <button type="button" className="wz-roll-word" data-roll-one={id} aria-label={`${label}: ${word}. ${t('rollOne')}`} title={t('rollOne')} disabled={shut} onClick={() => one(id)}><span key={turn[`${set}:${id}`] ?? 0} className={id === 'name' ? 'wz-roll-name' : undefined} style={{ animationDelay: `${i * 45}ms` }}>{word}</span></button>
                    <button type="button" className="wz-roll-lock" data-roll-lock={id} aria-pressed={shut} aria-label={`${t(shut ? 'diceUnlock' : 'diceLock')}: ${label}`} title={t(shut ? 'diceUnlock' : 'diceLock')} onClick={() => lock(id)}>
                      <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><rect x="3" y="7" width="10" height="7.5" fill={shut ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.3" /><path d={shut ? 'M5.5 7V5a2.5 2.5 0 0 1 5 0v2' : 'M5.5 7V4.6a2.5 2.5 0 0 1 4.9-.7'} fill="none" stroke="currentColor" strokeWidth="1.3" /></svg>
                    </button>
                  </li>
                );
              })}
            </ul>
            <p className="wz-roll-how">{t('rollHow')}</p>
            {NAMED.has(set) && <label className="wz-roll-sounds"><span>{t('rollSounds')}</span><input data-roll-sounds="" type="text" value={sounds} autoComplete="off" maxLength={240} placeholder={SOUNDS} onChange={(e) => setSounds(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter' && !e.nativeEvent.isComposing) { e.preventDefault(); one('name'); } }} /></label>}
            <div className="wz-roll-go">
              <button ref={first} type="button" className="wz-pg-start" data-roll-go="" onClick={go}><DieMark />{t('diceRoll')}</button>
              {kind.make && result && <button type="button" className="wz-roll-make" data-roll-make={set} onClick={() => onMake({ set: set as 'person' | 'place', name: result.name ?? '', words: result })}>{t(kind.make)}</button>}
            </div>
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
}
