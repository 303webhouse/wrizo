// WHERE THE RIGHT SIDE GETS WHAT IT SHOWS (WEAVE, Jan 1; Fable's forty lines). Her browser asks Wrizo's server, one path for each of Read's doors (TRUST's list, apps/server/src/readDoors.ts), and Wrizo asks Read. Until the server's half
// stands, the same paths are answered by standin.ts, behind the builders' key (gate.ts). NOTHING OF IT IS KEPT: the answers live in memory while the side is open, and nothing asks again by itself.
import { useCallback, useEffect, useRef, useState } from 'react';
import { circleLive } from './gate';
import { readExport, revisionOf, type ExportOf } from './readExport';
import { standIn } from './standin';
import { beginsWithTitle, lineReadingText, readPage } from './readText';
import type { Anchor } from './anchors';
import type { Charter, Circle, Comment, Desk, Glimpse, Para, Sheet, Workshop } from './shapes';

export interface Answer { status: number; body: any; /** where Read is, as Wrizo's server says it with every answer of Read's (`Read-Address`) */ address?: string | null }   // eslint-disable-line @typescript-eslint/no-explicit-any
export type Ask = (method: 'GET' | 'POST', path: string, body?: unknown) => Promise<Answer>;

/** The real road: Wrizo's own address, with her time zone so that Read prints her days. No answer at all reads as Read not being reached. */
export const live: Ask = async (method, path, body) => {
  try {
    const r = await fetch(`/api/read${path}`, { method, credentials: 'same-origin', headers: { 'Read-Time-Zone': Intl.DateTimeFormat().resolvedOptions().timeZone, ...(method === 'POST' ? { 'content-type': 'application/json' } : {}) }, body: method === 'POST' ? JSON.stringify(body ?? {}) : undefined });
    return { status: r.status, body: await r.json().catch(() => null), address: r.headers.get('Read-Address') };
  } catch { return { status: 503, body: { error: 'read_unreachable' } }; }
};

/** Why something did not go: 'out' = Read could not be reached; 'busy' = Read asks her to wait; otherwise Read's own line, where it sends one. */
export class Refused extends Error { constructor(readonly status: number, readonly why: 'out' | 'busy' | 'no', readonly said: string | null) { super(why); } }
const refusal = (a: Answer): Refused => new Refused(a.status, a.status === 429 ? 'busy' : a.status >= 500 ? 'out' : 'no', typeof a.body?.message === 'string' ? a.body.message : null);
async function want(ask: Ask, method: 'GET' | 'POST', path: string, body?: unknown): Promise<any> {   // eslint-disable-line @typescript-eslint/no-explicit-any
  const a = await ask(method, path, body);
  if (a.status >= 200 && a.status < 300) return a.body;
  throw refusal(a);
}

/** Read's own address, from the answer just had: `readPath` is joined to it (Fable, Jan 1). No setting of the browser's own. */
export const originOf = (address?: string | null): string => (address && /^https?:\/\//.test(address) ? address.replace(/\/+$/, '') : '');

/** A day of hers, from one of Read's instants. */
const dayOf = (at: string): string => { const d = new Date(at); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const NAMES = { blind: 'blind', named: 'named', readers_choose: 'choose' } as const;

/** Read's table piece as a page on the table. A blind circle sends no handle: such a page has a seat of its own and nobody's name. */
export function sheetOf(p: any, i: number, origin = ''): Sheet {   // eslint-disable-line @typescript-eslint/no-explicit-any
  const mine = p.byline?.kind === 'you';
  return {
    id: p.id, by: mine ? 'you' : p.handle ?? `seat-${i}`, title: p.title, first: p.firstLines ?? '',
    ...(p.verse ? { verse: true } : {}), ...(!mine && p.unread ? { asks: true } : {}), ...(p.done ? { done: true } : {}),
    ...(p.from?.length ? { from: p.from as string[] } : {}), ...(p.wordToReaders ? { word: p.wordToReaders } : {}),
    ...(p.readersNotice ? { notice: p.readersNotice } : {}), ...(p.pieceKind && p.pieceKind !== 'page' ? { kind: p.pieceKind, ...(p.readPath && origin ? { url: `${origin}${p.readPath}` } : {}) } : {}), ...(p.text ? { text: p.text } : {}),
  };
}

/** The circle, from Read's circle screen and its table. A class is not shown here. */
export function circleOf(g: any, table: any, origin = ''): Circle {   // eslint-disable-line @typescript-eslint/no-explicit-any
  const people = (g.members as any[]).map((m) => ({ id: m.you ? 'you' : (m.handle as string), name: m.name as string, ...(m.you ? { you: true } : {}), ...(m.state ? { state: m.state } : {}) }));   // eslint-disable-line @typescript-eslint/no-explicit-any
  return {
    id: g.id, name: g.name, names: NAMES[g.law.reviewMode as keyof typeof NAMES] ?? 'named', closes: g.round?.closesOn ?? null, leads: (g.can as string[]).includes('admit'), people,
    sheets: table ? (table.pieces as any[]).map((p, i) => sheetOf(p, i, origin)) : [], ...(g.lines ? { lines: g.lines } : {}),   // eslint-disable-line @typescript-eslint/no-explicit-any
  };
}

/** What the notes feed says of this Page: where it went, and what her readers left, in Read's order. */
export function commentsOf(notes: any[]): Comment[] {   // eslint-disable-line @typescript-eslint/no-explicit-any
  const answers = new Map<string, string>(notes.filter((n) => n.kind === 'answer').map((n) => [n.thread, n.body]));
  return notes.filter((n) => n.kind === 'comment' || n.kind === 'whole').map((n) => ({
    id: n.id, by: n.by, day: dayOf(n.at), ...(n.anchor ? { quote: n.anchor.quote as string } : {}), text: n.body,
    ...(answers.has(n.thread) ? { answer: answers.get(n.thread) } : {}), ...(n.helped ? { helped: true } : {}), ...(n.onEarlierVersion ? { earlier: true } : {}),
  }));
}

/** The Page that is open: Read knows it by the Page's id, and each Section by its own. */
export interface Here { pageId: string; sectionId: string; text: string }
export function sentOf(feed: any, here: Here, revision: string): Workshop['sent'] {   // eslint-disable-line @typescript-eslint/no-explicit-any
  const placed = (feed?.sent ?? []) as any[];   // eslint-disable-line @typescript-eslint/no-explicit-any
  const mine = placed.find((s) => s.section.id === here.sectionId) ?? placed[0];
  const at = [...(mine?.circles ?? [])].sort((a, b) => String(b.on).localeCompare(String(a.on)))[0];
  if (!at) return null;
  // the feed names one revision: the asked Page's own, or the first Section's. Only that one can be held against her words.
  const compares = here.sectionId === here.pageId || placed[0]?.section.id === here.sectionId;
  return { circle: at.id, day: at.on, changed: compares && String(feed.revision).startsWith('sha256:') && feed.revision !== revision };
}

/** Everything the side shows when it opens: who she is to Read, her circles, the shown circle's table, and this Page's comments. */
export async function loadShop(ask: Ask, here: Here, shown: number): Promise<Workshop> {
  const me = await ask('GET', '/me'), none: Workshop = { pen: null, circles: [], sent: null, comments: [] };
  if (me.status === 409 && me.body?.error === 'read_arrival_needed') return none;
  if (me.status !== 200) throw refusal(me);
  if (!me.body.displayNameChosen || !me.body.charterSeen) return none;
  const home = await want(ask, 'GET', '/home');
  // a circle that has since closed to her is dropped, not an error
  const guilds = (await Promise.all((home.guilds as { id: string }[]).map(async (g) => { const a = await ask('GET', `/guilds/${g.id}`); if (a.status === 404) return null; if (a.status !== 200) throw refusal(a); return a.body; })))
    .filter((g) => g && g.preset !== 'class');
  const at = Math.min(shown, Math.max(0, guilds.length - 1));
  const tabled = guilds[at] ? await ask('GET', `/guilds/${guilds[at].id}/table`) : null;
  if (tabled && (tabled.status < 200 || tabled.status >= 300)) throw refusal(tabled);
  const circles = guilds.map((g, i) => circleOf(g, i === at ? tabled?.body : null, originOf(tabled?.address)));
  const feed = await ask('GET', `/notes-feed?writePieceId=${encodeURIComponent(here.pageId)}`);   // 404: she never sent it
  if (feed.status !== 200 && feed.status !== 404) throw refusal(feed);
  const sent = feed.status === 200 ? sentOf(feed.body, here, await revisionOf(here.text)) : null;
  return { pen: me.body.displayName, circles, sent, comments: feed.status === 200 ? commentsOf(feed.body.notes) : [], ...(home.room ? { room: true } : {}), ...(home.byPiece ? { byPiece: true } : {}) };
}

/** A page's words as Read's desk reads them (readText.ts is Read's own reader): the lines, each with its place in the one text a comment is anchored in. A first heading that only says the title is left off, as Read leaves it. */
export function parasOf(words: string, title: string): { text: string; paras: Para[] } {
  const all = readPage(words); let from = 0, at = 0;
  if (beginsWithTitle(words, title)) { from = 1; while (from < all.length && lineReadingText(all[from]!).trim() === '') from += 1; }
  const paras = all.slice(from).map((line) => {
    const said = lineReadingText(line), p: Para = { at, text: said, runs: [...(line.indent ? [{ text: '\t'.repeat(line.indent) }] : []), ...line.spans.map((s) => ({ text: s.text, ...(s.bold ? { b: true } : {}), ...(s.italic ? { i: true } : {}), ...(s.underline ? { u: true } : {}), ...(s.strike ? { s: true } : {}) }))], ...(line.align ? { align: line.align } : {}), ...(line.heading ? { head: true } : {}) };
    at += said.length + 1; return p;
  });
  return { text: paras.map((p) => p.text).join('\n'), paras };
}

/** Read's desk payload as the reading page takes it. Other readers' comments are in it only once hers are filed: Read's seal, kept by Read. */
export function deskOf(d: any): Desk {   // eslint-disable-line @typescript-eslint/no-explicit-any
  const p = d.piece, words = parasOf(typeof p.body?.text === 'string' ? p.body.text : '', p.title);
  return {
    revision: p.viewing, ...words, choose: d.voice?.mode === 'choose', as: d.voice?.mode === 'displayName' ? null : d.voice?.name ?? null, passed: !!p.gatePassed,
    reading: d.reading ? { id: d.reading.id, filed: !!d.reading.filed, read: !!d.reading.hasRead } : null,
    notes: (d.notes as any[]).filter((n) => (n.kind === 'comment' || n.kind === 'whole') && !n.removed).map((n) => ({ id: n.id, by: n.by, text: n.body, mine: !!n.mine, ...(n.anchor ? { anchor: n.anchor as Anchor } : {}) })),   // eslint-disable-line @typescript-eslint/no-explicit-any
  };
}

/** What she files: her comments on the words, what she says of the whole, and, where readers choose, whether she signs. */
export interface Filing { comments: { anchor: Anchor; body: string }[]; whole?: string; signed?: boolean }

/** Send: one import for each Section. If one fails, what went is said, and sending again is safe. */
export async function sendSections(ask: Ask, sections: ExportOf[], circle: string, word: string): Promise<void> {
  const went: string[] = [];
  for (const s of sections) {
    const a = await ask('POST', '/import', { export: await readExport(s), destinations: [{ kind: 'guild', id: circle }], ...(word.trim() ? { wordToReaders: word.trim() } : {}) });
    if (a.status >= 300) throw Object.assign(refusal(a), { went });
    went.push(s.title);
  }
}

/** An invitation as she pastes it: the whole link, or only its key. */
export const tokenFrom = (raw: string): string | null => { const s = raw.trim(), m = /(?:[#/]join[/=]|#invite=)([A-Za-z0-9_-]{16,200})\/?$/.exec(s); return m ? m[1]! : /^[A-Za-z0-9_-]{16,200}$/.test(s) ? s : null; };
/** Wrizo's own link: the key stands after the `#`, so no log holds it. */
export const linkFor = (token: string): string => `${window.location.origin}/#invite=${token}`;

export interface Asks {
  destinations: () => Promise<string[]>;
  send: (sections: ExportOf[], circle: string, word: string) => Promise<void>;
  start: (name: string, kind: 'friends' | 'open', day: number | null) => Promise<string | null>;
  invite: (circle: string) => Promise<string | null>;
  look: (token: string) => Promise<Glimpse>;
  join: (token: string) => Promise<void>;
  leave: (circle: string) => Promise<void>;
  charter: () => Promise<Charter>;
  comeIn: (name: string) => Promise<void>;
  report: (comment: string) => Promise<void>;
  /** opening a page asks for its desk and makes no reading: looking leaves no trace on the roll */
  desk: (piece: string, circle: string) => Promise<Desk>;
  file: (piece: string, circle: string, reading: string | null, filing: Filing) => Promise<void>;
  hasRead: (piece: string, circle: string, reading: string | null) => Promise<void>;
}
export function asksFor(ask: Ask, after: () => void): Asks {
  const done = <T,>(v: T): T => { after(); return v; };
  // Read opens a reading only when she files or says she has read it
  const opened = async (piece: string, circle: string, reading: string | null, signed?: boolean): Promise<string> => reading ?? (await want(ask, 'POST', `/pieces/${piece}/readings`, { room: circle, ...(signed === undefined ? {} : { signed }) })).reading.id;
  return {
    destinations: async () => ((await want(ask, 'GET', '/me/destinations')).destinations as any[]).filter((d) => d.kind === 'guild' && d.mayPost).map((d) => d.id as string),   // eslint-disable-line @typescript-eslint/no-explicit-any
    send: async (sections, circle, word) => { await sendSections(ask, sections, circle, word); after(); },
    start: async (name, kind, day) => done((await want(ask, 'POST', '/guilds', { name, preset: kind, cadenceWeekday: day })).invite?.token ?? null),
    // the link that stands is shown again; a new one is made only when none can be, for it stops the old one
    invite: async (circle) => (await want(ask, 'GET', `/guilds/${circle}/invite`)).token ?? (await want(ask, 'POST', `/guilds/${circle}/invite`)).token ?? null,
    look: async (token) => { const g = await want(ask, 'POST', '/join/look', { token }); return { name: g.guildName, by: g.invitedBy ?? null, names: NAMES[g.law.reviewMode as keyof typeof NAMES] ?? 'named', day: g.law.cadenceWeekday ?? null, member: !!g.member }; },
    join: async (token) => done(void (await want(ask, 'POST', '/join', { token }))),
    leave: async (circle) => done(void (await want(ask, 'POST', `/guilds/${circle}/leave`))),
    charter: () => want(ask, 'GET', '/charter'),
    comeIn: async (name) => { await want(ask, 'POST', '/me/display-name', { displayName: name }); await want(ask, 'POST', '/me/charter-seen'); after(); },
    report: async (comment) => { await want(ask, 'POST', '/reports', { kind: 'note', subjectId: comment }); },
    desk: async (piece, circle) => deskOf(await want(ask, 'GET', `/pieces/${piece}/desk?room=${encodeURIComponent(circle)}`)),
    file: async (piece, circle, reading, filing) => done(void (await want(ask, 'POST', `/pieces/${piece}/readings/${await opened(piece, circle, reading, filing.signed)}/file`, filing))),
    hasRead: async (piece, circle, reading) => { await opened(piece, circle, reading); done(void (await want(ask, 'POST', `/pieces/${piece}/read`, { room: circle }))); },
  };
}

/** Nothing at all is asked until `on`: a writer who only looks is not known to Read (Fable, Jan 1). Then: under a second nothing shows; then the bare table with her Page; at eight seconds, or when Read cannot be reached, the calm line and Try Again. */
export type Phase = 'idle' | 'asking' | 'waiting' | 'slow' | 'busy' | 'in';
export function useWorkshop(here: Here, shown: number, on: boolean): { shop: Workshop | null; phase: Phase; asks: Asks; again: () => void } {
  const road = useRef<Ask | null>(null); if (!road.current) road.current = circleLive() ? live : standIn(here);
  const [shop, setShop] = useState<Workshop | null>(null), [phase, setPhase] = useState<Phase>(on ? 'asking' : 'idle'), [turn, setTurn] = useState(0);
  const now = useRef(here); now.current = here;
  const again = useCallback(() => setTurn((n) => n + 1), []);
  useEffect(() => {
    if (!on) return;
    setPhase((p) => (p === 'idle' ? 'asking' : p));
    let gone = false; const first = setTimeout(() => setPhase((p) => (p === 'asking' ? 'waiting' : p)), 1000), long = setTimeout(() => setPhase((p) => (p === 'in' ? p : 'slow')), 8000);
    const stop = (): void => { clearTimeout(first); clearTimeout(long); };
    loadShop(road.current!, now.current, shown).then((s) => { if (gone) return; stop(); setShop(s); setPhase('in'); }, (e) => { if (gone) return; stop(); setPhase(e instanceof Refused && e.why === 'busy' ? 'busy' : 'slow'); });
    return () => { gone = true; stop(); };
  }, [on, turn, shown, here.pageId, here.sectionId]);   // what she types asks nothing: only a change of place or circle, her own press, or Try Again
  const asks = useRef<Asks | null>(null); if (!asks.current) asks.current = asksFor(road.current, again);
  return { shop, phase, asks: asks.current, again };
}
