// STUDIO'S DICE: THE TRAY (TUTOR-B; Fable, Dec 22, 12:05 pm; STUDIO's draft 4, frame 4). A strip along the foot of a Board with three marks: Roll, Room, Names. What is rolled stays in the tray, grey, tagged
// "rolled" in words; nothing is saved by rolling, nothing is offered before she presses, and nothing here can be selected or dragged, so no rolled word travels to a Page.
// A press writes in two places only, through the host: a name into an empty selected Card or a new one; a word into the selected Card's empty field of that name. Each with its own Undo.
import { useEffect, lazy, Suspense, useState, type KeyboardEvent, type MouseEvent, useRef } from 'react';
import { forge, forgeLine, readSamples, type ForgeLine } from './nameForge';
import { roll, TABLES, type Rolled, type RollSet } from './tables';
import type { DeskTermId } from '../../store/lexicon/terms';
import type { DiceHost, DiceKeep, DiceUndo } from './host';
import { DieMark, DoorMark, FaceMark, NamesMark, PeopleMark } from './dieMarks';
import { useClearOfMenus } from '../useClearOfMenus';
import { askFaces } from '../faces/askFaces';
import { FACES_DOORS, SIL_DOORS } from '../../store/facesGate';

type Tool = 'roll' | 'room' | 'names' | 'people';
// the Silhouettes tool (INK): its drawing, its shapes and its colours are fetched on the first press of its mark and not before; a Page loads none of it
type PeopleProps = { t: (term: DeskTermId) => string; active: boolean; onShut: () => void; keep?: DiceKeep };
const PeopleTray = lazy(() => import('../people/PeopleTray').catch(() => ({ default: (_: PeopleProps): null => null })));
const TOOLS: ReadonlyArray<{ id: Exclude<Tool, 'people'>; word: DeskTermId }> = [{ id: 'roll', word: 'diceRoll' }, { id: 'room', word: 'diceRoom' }, { id: 'names', word: 'diceNames' }];
const LINE_WORDS: Record<string, DeskTermId> = {
  size: 'diceSize', condition: 'diceCondition', terrain: 'diceTerrain', weather: 'diceWeather', role: 'diceRole', manner: 'diceManner', want: 'diceWant', time: 'diceTime', light: 'diceLight', ways: 'diceWays',
};

// a press on a word keeps the focus where it was: the Board's selected Card stays selected, and her keys stay hers
const holdFocus = (e: MouseEvent) => e.preventDefault();

const Lock = ({ shut }: { shut: boolean }) => (
  <svg viewBox="0 0 16 16" width="12" height="12" aria-hidden="true">
    <rect x="3" y="7" width="10" height="7.5" rx="1" fill={shut ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.4" />
    <path d={shut ? 'M5.5 7V5a2.5 2.5 0 0 1 5 0v2' : 'M5.5 7V5a2.5 2.5 0 0 1 5 0'} fill="none" stroke="currentColor" strokeWidth="1.4" />
  </svg>
);
const ICONS: Record<Exclude<Tool, 'people'>, () => JSX.Element> = { roll: DieMark, room: DoorMark, names: NamesMark };

interface Done { said: DeskTermId; undo: DiceUndo }

export default function StudioDice({ host, open, zTop, onShut, silhouettes = 0 }: { host: DiceHost; open: boolean; zTop: number; onShut: () => void; silhouettes?: number }) {
  const t = host.t;
  const [tool, setTool] = useState<Tool>('names');   // the Name Forge leads (Fable, Dec 22, 7:08 am)
  const [who, setWho] = useState<'place' | 'person'>('place');
  const [results, setResults] = useState<Partial<Record<RollSet, Rolled>>>({});
  const [locks, setLocks] = useState<ReadonlySet<string>>(new Set());   // "set:line"
  const [sounds, setSounds] = useState('');
  const [names, setNames] = useState<string[]>([]);
  const [line, setLine] = useState<ForgeLine>(null);
  const [done, setDone] = useState<Done | null>(null);
  const [peopleSeen, setPeopleSeen] = useState(false);   // once fetched, the Silhouettes tool stays mounted (hidden) so what she rolled is there when she comes back

  // asked for from a Person Card (studio/people/askTray.ts): the fifth tool
  useEffect(() => { if (silhouettes > 0) { setPeopleSeen(true); setTool('people'); } }, [silhouettes]);
  const set: RollSet = tool === 'room' ? 'room' : who;
  const people = tool === 'people';
  const result = tool === 'names' ? undefined : results[set];
  const rolled = tool === 'names' ? names.length > 0 : !!result;

  const go = () => {
    if (tool === 'names') {
      const read = readSamples(sounds);
      const out = forge(read.names, Math.random);
      setNames(out.names);
      setLine(forgeLine(read, out));
      return;
    }
    const locked = new Set(TABLES[set].filter((l) => locks.has(`${set}:${l.id}`)).map((l) => l.id));
    setResults((r) => ({ ...r, [set]: roll(set, Math.random, r[set] ?? null, locked) }));
  };
  const lock = (id: string) => setLocks((now) => { const next = new Set(now); const key = `${set}:${id}`; if (next.has(key)) next.delete(key); else next.add(key); return next; });
  const pressName = (word: string) => setDone({ said: 'diceNameAdded', undo: host.name(word) });
  const pressWord = (label: string, word: string) => { const undo = host.fill(label, word); if (undo) setDone({ said: 'diceFilled', undo }); };
  const canFill = (label: string): boolean => !!host.card?.fields.some((f) => f.empty && f.name.trim().toLowerCase() === label.toLowerCase());

  // an open side menu lies over the Board: the tray begins where it ends, or its first tools would be under it
  const tray = useRef<HTMLDivElement>(null);
  const covered = useClearOfMenus(tray);
  // the tray's keys are its own: Backspace and Delete never reach the Card she has selected, and Escape shuts the tray only
  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'Escape') { e.stopPropagation(); onShut(); return; }
    if (e.key === 'Delete' || e.key === 'Backspace') e.stopPropagation();
  };

  return (
    <div ref={tray} className="wz-dice-tray" data-dice-tray="" data-dice-active={tool} hidden={!open} style={{ zIndex: zTop, ...(covered.left ? { left: covered.left + 10 } : {}), ...(covered.right ? { right: covered.right + 10 } : {}) }} role="group" aria-label={t('diceDice')} onKeyDown={onKey}>
      <div className="wz-dice-tools">
        {TOOLS.map(({ id, word }) => {
          const Icon = ICONS[id];
          return (
            <button key={id} type="button" className="wz-dice-tool" data-dice-tool={id} aria-pressed={tool === id} aria-label={t(word)} title={t(word)} onMouseDown={holdFocus} onClick={() => setTool(id)}>
              <Icon />
            </button>
          );
        })}
        {host.terrain && (
          <button type="button" className="wz-dice-tool" data-dice-tool="terrain" aria-label={t('terrainTab')} title={t('terrainTab')} onMouseDown={holdFocus} onClick={() => { onShut(); host.terrain!(); }}>
            <svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true"><path d="M2.2 9.4C1.6 6 4.4 2.8 7.9 2.6c3.9-.2 6.2 2 6 4.9-.3 3.3-3.6 6-7 5.9-2.6-.1-4.3-1.6-4.7-4Z M5.2 8.6c-.2-1.8 1.2-3.3 3-3.3 2 0 3 1 2.8 2.5-.2 1.6-1.9 2.9-3.6 2.7-1.3-.1-2.1-.8-2.2-1.9Z" /></svg>
          </button>
        )}
        {SIL_DOORS && <button type="button" className="wz-dice-tool" data-dice-tool="people" aria-pressed={people} aria-label={t('diceSil')} title={t('diceSil')} onMouseDown={holdFocus} onClick={() => { setPeopleSeen(true); setTool('people'); }}>
          <PeopleMark />
        </button>}
        {/* FACES (INK; Fable, Dec 26): its own mark, which opens its window (store/facesGate.ts says which of the two stand) */}
        {FACES_DOORS && <button type="button" className="wz-dice-tool" data-dice-tool="faces" aria-label={t('facesDoor')} title={t('facesDoor')} onMouseDown={holdFocus} onClick={() => askFaces()}>
          <FaceMark />
        </button>}
      </div>

      <div className="wz-dice-body" data-dice-view={tool} hidden={people}>
        {tool === 'names' ? (<>
          <label className="wz-dice-sounds">
            <span className="wz-dice-over">{t('diceSounds')}</span>
            <input data-dice-samples="" type="text" value={sounds} autoComplete="off" maxLength={240}
              onChange={(e) => setSounds(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); go(); } }} />
          </label>
          <div className="wz-dice-names">
            {names.map((n) => (
              <button key={n} type="button" className="wz-dice-name" data-dice-name="" title={t('diceAdd').replace('{name}', n)} onMouseDown={holdFocus} onClick={() => pressName(n)}>{n}</button>
            ))}
          </div>
          {rolled && <span className="wz-dice-tag" data-dice-rolled="">{t('diceRolled')}</span>}
          {line && <p className="wz-dice-note" data-dice-note="">{line === 'two' ? t('diceTwo') : line === 'vowel' ? t('diceVowel') : t('diceFew').replace('{n}', String(names.length))}</p>}
        </>) : (<>
          {tool === 'roll' && (
            <div className="wz-dice-who">
              {(['place', 'person'] as const).map((w) => (
                <button key={w} type="button" data-dice-set={w} aria-pressed={who === w} onMouseDown={holdFocus} onClick={() => setWho(w)}>{t(w === 'place' ? 'dicePlace' : 'dicePerson')}</button>
              ))}
            </div>
          )}
          <div className="wz-dice-lines">
            {result && TABLES[set].map((l) => {
              const shut = locks.has(`${set}:${l.id}`);
              const word = result[l.id];
              const label = t(LINE_WORDS[l.id]);
              return (
                <div key={l.id} className="wz-dice-line" data-dice-line={l.id} data-word={word}>
                  <span className="wz-dice-label">{label}</span>
                  {canFill(l.label)
                    ? <button type="button" className="wz-dice-word" data-dice-word={l.id} title={t('diceFill').replace('{field}', label)} onMouseDown={holdFocus} onClick={() => pressWord(l.label, word)}>{word}</button>
                    : <span className="wz-dice-word">{word}</span>}
                  <button type="button" className="wz-dice-lock" data-dice-lock={l.id} aria-pressed={shut} aria-label={t(shut ? 'diceUnlock' : 'diceLock')} title={t(shut ? 'diceUnlock' : 'diceLock')} onMouseDown={holdFocus} onClick={() => lock(l.id)}>
                    <Lock shut={shut} />
                  </button>
                </div>
              );
            })}
          </div>
          {rolled && <span className="wz-dice-tag" data-dice-rolled="">{t('diceRolled')}</span>}
        </>)}
      </div>

      <div className="wz-dice-end" hidden={people}>
        <button type="button" className="wz-dice-shut" data-dice-shut="" aria-label={t('diceClose')} title={t('diceClose')} onClick={onShut}>{'×'}</button>
        <button type="button" className="wz-dice-go" data-dice-go="" disabled={tool === 'names' && !sounds.trim()} onMouseDown={holdFocus} onClick={go}>
          <DieMark /><span>{t(rolled ? 'diceAgain' : 'diceRoll')}</span>
        </button>
        {done && (
          <span className="wz-dice-done" data-dice-done="">
            {t(done.said)}<span aria-hidden="true"> · </span>
            <button type="button" data-dice-undo="" onMouseDown={holdFocus} onClick={() => { done.undo(); setDone(null); }}>{t('diceUndo')}</button>
          </span>
        )}
      </div>
      {peopleSeen && <Suspense fallback={null}><PeopleTray t={t} active={people && open} onShut={onShut} keep={host.keep} /></Suspense>}   {/* after the others, so a first match of theirs is never this tool's hidden one */}
    </div>
  );
}
