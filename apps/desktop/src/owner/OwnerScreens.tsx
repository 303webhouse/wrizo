// THE OWNER'S SEVEN SCREENS (NOMAD, F3 slice 3), drawn from what /api/owner/screen/<name> answers (TRUST-door-routes-for-NOMAD-dec15.md), after the skeleton Fable accepted (ops/dash-ui-skeleton/).
// Every count is a cell { kind, value, of, text }. These screens show a cell's words and work nothing out: no floor, no share, no total. What they do is format (digit grouping, bytes, dates) and size a bar or a line from the exact cells.
// This file asks for nothing itself: OwnerDoor.tsx does the asking, once per screen opened and once per press of the lookup's button.
import { useRef, useState, type ReactNode } from 'react';

/** What the account lookup can come back as: TRUST's two answers, or a sentence for a refusal. */
export type LookupAnswer =
  | { kind: 'found'; madeOn: string; alpha: string; leftOut: boolean; state: string; lastSignedInOn: string | null }
  | { kind: 'none' }
  | { kind: 'say'; words: string };
type Look = (email: string) => Promise<LookupAnswer | null>;

interface Cell { kind: 'exact' | 'none' | 'under5' | 'atleast' | 'soon'; value: number | null; of: number | null; text: string }
interface Line { cell: Cell; trend: Cell[] }
interface ThisWeek { accounts: { open: Cell }; joined: { weeks: Array<{ start: string; cell: Cell }>; thisWeek: Cell }; deleted: { count: Cell }; wrote: { writers: Cell; trend: Cell[] }; minutes: { total: Cell; trend: Cell[] }; words: { total: Cell; trend: Cell[] } }
interface ComingBack { cohorts: Array<{ start: string; joined: Cell; back: Cell[] }> }
interface Valued { value: Cell; trend: Cell[] }
interface Writing { weeks: Array<{ start: string; shape: string; bands: Array<{ label: string; cell: Cell }> }>; sitting: Valued; words: Valued; first: Valued }
interface Group { group: number; rows: Array<{ word: string; name: string; cell: Cell }> }
interface Doors { doors: Group; modes: Group; surfaces: Group }
interface FirstSteps { steps: Array<Line & { step: string }>; madeAccount: Line }
interface Upkeep { asks: { day: string; asks: { asked: Line; stopped: Line } } | null; storage: { day: string; files: Line; db: Line } | null; copies: { bytes: number; text: string } | null }
interface Support { opened: Array<{ at: string; who: string; screen: string }>; lookup?: boolean }

export const OWNER_SCREENS = [
  { id: 'this_week', name: 'This Week', ask: 'Is Wrizo alive and healthy?' },
  { id: 'coming_back', name: 'Coming Back', ask: 'Do new writers return?' },
  { id: 'writing', name: 'Writing', ask: 'How often, how long, how soon they start.' },
  { id: 'doors', name: 'Doors', ask: 'What is used, and what never is.' },
  { id: 'first_steps', name: 'First Steps', ask: 'Where do newcomers stop?' },
  { id: 'upkeep', name: 'Upkeep', ask: 'Is the Tutor’s use in hand, and is Wrizo safe tonight?' },
  { id: 'support', name: 'Support and Access', ask: 'Who opened the dashboard?' },
];

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const day = (iso: string): string => {
  const m = /^\d{4}-(\d\d)-(\d\d)/.exec(iso);
  return m ? `${MONTHS[Number(m[1]) - 1]} ${Number(m[2])}` : iso;
};
const stamp = (at: string): string => {
  const m = /^\d{4}-\d\d-\d\dT(\d\d:\d\d)/.exec(at);
  return m ? `${day(at)} · ${m[1]} UTC` : at;
};
const exact = (c: Cell): boolean => c.kind === 'exact' && typeof c.value === 'number';
const shown = (c: Cell): string => (exact(c) ? String(c.value).replace(/\B(?=(\d{3})+(?!\d))/g, ',') : c.text);
const bytes = (c: Cell): string => {
  if (!exact(c)) return c.text;
  const n = c.value as number;
  return n >= 1e9 ? `${(n / 1e9).toFixed(1)} GB` : n >= 1e6 ? `${Math.round(n / 1e6)} MB` : `${Math.round(n / 1e3)} KB`;
};

/** A line over cells: an exact cell is a point; a hidden or not-yet one is a gap. */
function Spark({ cells }: { cells: Cell[] }) {
  const w = 160, h = 40, pad = 5;
  const vals = cells.map((c) => (exact(c) ? (c.value as number) : null));
  const known = vals.filter((v): v is number => v !== null);
  if (known.length === 0) return null;
  const lo = Math.min(...known), span = Math.max(...known) - lo || 1, n = Math.max(cells.length - 1, 1);
  const runs: string[][] = [[]];
  const dots: Array<[number, number]> = [];
  vals.forEach((v, i) => {
    if (v === null) { runs.push([]); return; }
    const x = pad + (i * (w - 2 * pad)) / n, y = h - pad - ((v - lo) / span) * (h - 2 * pad);
    runs[runs.length - 1].push(`${x.toFixed(1)},${y.toFixed(1)}`);
    dots.push([x, y]);
  });
  return (
    <svg className="od-spark" viewBox={`0 0 ${w} ${h}`} aria-hidden="true">
      {runs.filter((r) => r.length > 1).map((r, i) => <polyline key={i} points={r.join(' ')} />)}
      {dots.map(([x, y], i) => <circle key={i} cx={x} cy={y} r={2} />)}
    </svg>
  );
}

function Tile({ title, wide, children }: { title: string; wide?: boolean; children: ReactNode }) {
  return <section className={`od-tile${wide ? ' wide' : ''}`}><h2>{title}</h2>{children}</section>;
}
function Big({ cell, line, trend }: { cell: Cell; line: string; trend?: Cell[] }) {
  return <><div className={`od-big${exact(cell) ? '' : ' words'}`}>{shown(cell)}</div><p>{line}</p>{trend && <Spark cells={trend} />}</>;
}
function Rows({ rows }: { rows: Array<{ key: string; name: string; cell: Cell }> }) {
  return <ul className="od-rows">{rows.map((r) => <li key={r.key}><span>{r.name}</span><b>{shown(r.cell)}</b></li>)}</ul>;
}

function thisWeek(b: ThisWeek) {
  return <>
    <Tile title="Accounts open"><Big cell={b.accounts.open} line="at the end of the week" /></Tile>
    <Tile title="Joined"><Big cell={b.joined.thisWeek} line="new accounts this week" /><Rows rows={b.joined.weeks.map((w) => ({ key: w.start, name: day(w.start), cell: w.cell }))} /></Tile>
    <Tile title="Asked to be deleted"><Big cell={b.deleted.count} line="this week" /></Tile>
    <Tile title="Wrote"><Big cell={b.wrote.writers} line="writers who wrote this week" trend={b.wrote.trend} /></Tile>
    <Tile title="Minutes written"><Big cell={b.minutes.total} line="all writers together" trend={b.minutes.trend} /></Tile>
    <Tile title="Words written"><Big cell={b.words.total} line="all writers together" trend={b.words.trend} /></Tile>
  </>;
}
const BACK = ['Back the next day', 'Back in week 1', 'Back in week 4'];
function comingBack(b: ComingBack) {
  if (b.cohorts.length === 0) return <Tile title="Joined" wide><p>not counted yet</p></Tile>;
  return <>{b.cohorts.map((c) => (
    <Tile key={c.start} title={`Joined in ${MONTHS[Number(c.start.slice(5, 7)) - 1] ?? c.start}`}>
      <Big cell={c.joined} line="joined" />
      <Rows rows={c.back.map((cell, i) => ({ key: String(i), name: BACK[i] ?? '', cell }))} />
    </Tile>
  ))}</>;
}
function writing(b: Writing) {
  return <>
    <Tile title="Days they wrote" wide>{b.weeks.map((w) => (
      <div className="od-week" key={w.start}>
        <h3>Week of {day(w.start)}</h3>
        {w.bands.length > 0 ? <Rows rows={w.bands.map((x) => ({ key: x.label, name: x.label, cell: x.cell }))} /> : <p>{w.shape === 'soon' ? 'not counted yet' : 'under 5'}</p>}
      </div>
    ))}</Tile>
    <Tile title="A sitting"><Big cell={b.sitting.value} line="minutes, in the middle" trend={b.sitting.trend} /></Tile>
    <Tile title="Words in a sitting"><Big cell={b.words.value} line="words, in the middle" trend={b.words.trend} /></Tile>
    <Tile title="To the first key"><Big cell={b.first.value} line="seconds, in the middle" trend={b.first.trend} /></Tile>
  </>;
}
function doors(b: Doors) {
  const group = (title: string, g: Group) => <Tile title={title}><Rows rows={g.rows.map((r) => ({ key: r.word, name: r.name, cell: r.cell }))} /></Tile>;
  return <>{group('Doors opened this week', b.doors)}{group('Where they wrote this week', b.surfaces)}{group('Modes used this week', b.modes)}</>;
}
const STEP_NAMES: Record<string, string> = { started: 'Started the 100 words', reached: 'Reached 100 words', theme: 'Picked a theme' };
function firstSteps(b: FirstSteps) {
  const rows = [...b.steps.map((s) => ({ key: s.step, name: STEP_NAMES[s.step] ?? s.step, cell: s.cell, trend: s.trend })), { key: 'account', name: 'Made an account', cell: b.madeAccount.cell, trend: b.madeAccount.trend }];
  return <Tile title="Where newcomers stop" wide>
    <ol className="od-steps">{rows.map((r) => <li key={r.key}><span>{r.name}</span><Spark cells={r.trend} /><b>{shown(r.cell)}</b></li>)}</ol>
    <p>Visits in the week, before any account exists.</p>
  </Tile>;
}
function upkeep(b: Upkeep) {
  return <>
    <Tile title="Tutor asks, a day" wide>{b.asks
      ? <div className="od-pair"><div><Big cell={b.asks.asks.asked.cell} line={`asks on ${day(b.asks.day)}`} trend={b.asks.asks.asked.trend} /></div><div><Big cell={b.asks.asks.stopped.cell} line="stopped by a daily limit" trend={b.asks.asks.stopped.trend} /></div></div>
      : <p>not counted yet</p>}</Tile>
    <Tile title="Last night’s copy">{b.copies ? <div className="od-big words">{b.copies.text}</div> : <p>no copy written down</p>}</Tile>
    <Tile title="Storage used">{b.storage ? <>
      <div className="od-big">{bytes(b.storage.db.cell)}</div><p>the database</p><Spark cells={b.storage.db.trend} />
      <div className="od-big">{bytes(b.storage.files.cell)}</div><p>files writers keep</p><Spark cells={b.storage.files.trend} />
    </> : <p>not counted yet</p>}</Tile>
  </>;
}
const STATE_NAMES: Record<string, string> = { open: 'Open', deleted: 'Deleted', 'waiting to be purged': 'Waiting to be deleted' };
function answered(a: LookupAnswer): ReactNode {
  if (a.kind === 'say') return <p>{a.words}</p>;
  if (a.kind !== 'found') return <p>No account found</p>;
  const facts = [
    ['Account', STATE_NAMES[a.state] ?? a.state],
    ['Made', day(a.madeOn)],
    ['Last signed in', a.lastSignedInOn ? day(a.lastSignedInOn) : 'No sign-in day kept yet'],
    ['Alpha', a.alpha],
    ['Totals', a.leftOut ? 'Left out of the totals' : 'Counted in the totals'],
  ];
  return <dl className="od-facts">{facts.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>;
}

/** The address is held here while this screen is up and nowhere else; leaving the screen unmounts it. */
function Lookup({ look }: { look: Look }) {
  const [email, setEmail] = useState('');
  const [answer, setAnswer] = useState<LookupAnswer | null>(null);
  const [asking, setAsking] = useState(false);
  const flying = useRef(false);
  const edits = useRef(0);
  const ask = async () => {
    if (flying.current || !email.trim()) return;
    flying.current = true;
    setAsking(true);
    setAnswer(null);
    const mine = edits.current;
    const got = await look(email);
    flying.current = false;
    setAsking(false);
    // an address changed while the answer was on its way: the answer is about the old one
    if (edits.current === mine) setAnswer(got);
  };
  return <Tile title="Is an account active?">
    <form className="od-look" onSubmit={(e) => { e.preventDefault(); void ask(); }}>
      <label>
        <span>The email the writer wrote from</span>
        <input data-owner-email value={email} inputMode="email" autoComplete="off"
          onChange={(e) => { edits.current += 1; setEmail(e.target.value); setAnswer(null); }} />
      </label>
      <button type="submit" data-owner-look disabled={asking || !email.trim()}>Look up</button>
    </form>
    <div aria-live="polite">{answer && <div data-owner-answer>{answered(answer)}</div>}</div>
  </Tile>;
}

function support(b: Support, look: Look) {
  // the server says when there is no lookup to ask: no box for an address then, and the record takes the width
  const there = b.lookup !== false;
  return <>{there && <Lookup look={look} />}<section className={`od-tile ${there ? 'two' : 'wide'}`}><h2>Who opened the dashboard</h2>
    {b.opened.length === 0 ? <p>No one has opened it yet</p> : (
      <ul className="od-log">{b.opened.map((r, i) => <li key={`${r.at}-${i}`}><span>{stamp(r.at)}</span><b>{r.who}</b><span>{OWNER_SCREENS.find((s) => s.id === r.screen)?.name ?? (r.screen === 'sign_in' ? 'Sign-in' : r.screen)}</span></li>)}</ul>
    )}
    <p>Every sign-in and every screen opened. Added to, never changed.</p>
  </section></>;
}

function body(screen: string, b: unknown, look: Look): ReactNode {
  if (b === null || b === undefined) return <Tile title="This screen" wide><p>not counted yet</p></Tile>;
  switch (screen) {
    case 'this_week': return thisWeek(b as ThisWeek);
    case 'coming_back': return comingBack(b as ComingBack);
    case 'writing': return writing(b as Writing);
    case 'doors': return doors(b as Doors);
    case 'first_steps': return firstSteps(b as FirstSteps);
    case 'upkeep': return upkeep(b as Upkeep);
    case 'support': return support(b as Support, look);
    default: return null;
  }
}

const STYLE = `
.owner-door[data-owner-door="open"] { display: flex; place-items: stretch; }
.od-rail { width: 210px; flex: none; box-sizing: border-box; padding: 20px 12px; background: var(--od-rail); border-right: 1px solid var(--od-hair); display: flex; flex-direction: column; gap: 4px; }
.od-brand { font-weight: 650; font-size: 14px; padding: 0 10px 18px; }
.od-rail button { display: flex; align-items: center; gap: 10px; min-height: 36px; padding: 6px 10px; border: 1px solid transparent; border-radius: 10px; background: transparent; color: var(--od-body); font: inherit; font-size: 14px; text-align: left; cursor: pointer; }
.od-rail button[aria-current="page"] { background: var(--od-card); border-color: var(--od-hair); color: var(--od-big); }
.od-rail button:focus-visible { outline: 2px solid var(--od-blue); outline-offset: 1px; }
.od-rail .od-num { width: 14px; font-size: 11px; color: var(--od-quiet); }
.od-main { flex: 1; min-width: 0; overflow-y: auto; box-sizing: border-box; padding: 0 26px 32px; }
.od-top { display: flex; align-items: baseline; gap: 14px; padding: 16px 0; }
.od-top h1 { margin: 0; font-size: 22px; font-weight: 650; }
.od-top span { font-size: 13px; color: var(--od-quiet); }
.od-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 16px; }
.od-tile { background: var(--od-card); border: 1px solid var(--od-hair); border-radius: 14px; padding: 16px 18px; min-width: 0; }
.od-tile.wide { grid-column: 1 / -1; }
.od-tile.two { grid-column: span 2; }
.od-look { display: grid; gap: 10px; }
.od-look label { display: grid; gap: 6px; font-size: 12px; color: var(--od-quiet); }
.od-look input { box-sizing: border-box; width: 100%; height: 38px; padding: 0 10px; border: 1px solid var(--od-line); border-radius: 10px; background: transparent; color: var(--od-big); font: inherit; font-size: 14px; }
.od-look button { height: 38px; border: 0; border-radius: 10px; background: var(--od-big); color: var(--od-card); font: inherit; font-size: 14px; font-weight: 600; cursor: pointer; }
.od-look button:disabled { opacity: 0.4; cursor: default; }
.od-facts { margin: 14px 0 0; }
.od-facts div { display: flex; justify-content: space-between; gap: 12px; padding: 8px 0; border-top: 1px solid var(--od-hair); font-size: 13px; }
.od-facts dt { color: var(--od-quiet); }
.od-facts dd { margin: 0; font-weight: 600; text-align: right; }
.od-tile h2 { margin: 0 0 12px; font-size: 13px; font-weight: 500; color: var(--od-quiet); }
.od-tile h3 { margin: 14px 0 2px; font-size: 13px; font-weight: 600; }
.od-tile p { margin: 6px 0; font-size: 12px; color: var(--od-quiet); }
.od-big { font-size: 32px; font-weight: 700; font-variant-numeric: tabular-nums; line-height: 1.15; margin-top: 4px; }
.od-big.words { font-size: 19px; font-weight: 600; }
.od-spark { display: block; width: 160px; height: 40px; margin-top: 6px; }
.od-spark polyline { fill: none; stroke: var(--od-blue); stroke-width: 1.6; }
.od-spark circle { fill: var(--od-blue); }
.od-rows, .od-log, .od-steps { list-style: none; margin: 8px 0 0; padding: 0; }
.od-rows li, .od-log li, .od-steps li { display: grid; gap: 12px; align-items: center; padding: 8px 0; border-top: 1px solid var(--od-hair); font-size: 13px; }
.od-rows li { grid-template-columns: 1fr auto; }
.od-log li { grid-template-columns: 150px 70px 1fr; }
.od-steps li { grid-template-columns: 1fr 160px 110px; }
.od-rows b, .od-steps b { font-weight: 600; text-align: right; font-variant-numeric: tabular-nums; }
.od-pair { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
@media (max-width: 900px) { .od-grid { grid-template-columns: minmax(0, 1fr); } .od-tile.two { grid-column: auto; } .od-rail { width: 172px; } }
/* his own screen is 2048 wide: the same page, a quarter larger (Fable, Dec 30) */
@media (min-width: 1600px) { .od-rail, .od-main { zoom: 1.25; } }
/* on a phone the seven names lie in one row along the top and slide sideways; the moon stands beside the screen's name, where its question was */
@media (max-width: 700px) {
  .owner-door[data-owner-door="open"] { flex-direction: column; }
  .od-rail { width: auto; flex-direction: row; gap: 6px; padding: 12px 14px 10px; border-right: 0; border-bottom: 1px solid var(--od-hair); overflow-x: auto; }
  .od-rail button { flex: none; } .od-brand, .od-rail .od-num, .od-top span { display: none; }
  .owner-door[data-owner-door="open"] .od-tone { top: 66px; } .od-main { padding: 0 14px 28px; } .od-steps li { grid-template-columns: 1fr 90px; } .od-steps .od-spark { display: none; }
}
`;

export function OwnerScreens({ screen, data, onGo, look }: { screen: string; data: unknown; onGo: (screen: string) => void; look: Look }) {
  const here = OWNER_SCREENS.find((s) => s.id === screen) ?? OWNER_SCREENS[0];
  return <>
    <style>{STYLE}</style>
    <nav className="od-rail" aria-label="Dashboard">
      <div className="od-brand">Wrizo · Owner</div>
      {OWNER_SCREENS.map((s, i) => (
        <button key={s.id} type="button" data-owner-go={s.id} aria-current={s.id === screen ? 'page' : undefined} onClick={() => onGo(s.id)}>
          <span className="od-num" aria-hidden="true">{i + 1}</span>{s.name}
        </button>
      ))}
    </nav>
    <main className="od-main" data-owner-screen={screen}>
      <div className="od-top"><h1>{here.name}</h1><span>{here.ask}</span></div>
      <div className="od-grid">{body(screen, data, look)}</div>
    </main>
  </>;
}
