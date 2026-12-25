// STUDIO · THE FIRST PAIR, the app's two calls (TUTOR-B, Dec 14). Each is one press of hers and nothing else: the caller has checked the switch, "No AI", and that she has agreed (TutorAgree), so this file only sends.
// It lives apart from api.ts on purpose: tutor-notice-unit S1 reads api.ts for the Tutor's two addresses and must keep reading two; S7 reads this file for the Studio ones (and fails if they are used while the server's
// STUDIO_ON is false and the notice does not name Studio). What goes is exactly what the server's body check allows: Pages (`id`, `title`, `text`) and, for What's Missing?, this Board's Cards (`title`, `text`).
import { unescapeTyped, withoutFontMarks } from './markRuns';
import { stripCites } from './citeMarks';
import { forEgress } from './forEgress';

/** a Page as the AI reads it: the words, with style-span marks and the typed-literal escapes taken out, the same reading api.ts gives the Tutor at its wire call */
export function studioPlain(text: string): string {
  const orphans = (t: string) => t.replace(/\]\{\.(?:font|size)-[^}\n]{0,80}\}/g, '').replace(/(^|[^\\])\[/g, '$1');
  text = stripCites(text);   // a cite's code is not her words (store/citeMarks.ts)
  text = forEgress(text).replace(/\[((?:Table|Figure) \d+)\]/g, '($1)');   // and through the one door out: a table, a chart or a picture goes as its label and never what is in it (Rule A; Fable, Dec 24); in round brackets, since a lone square one is taken off below
  return unescapeTyped(orphans(withoutFontMarks(text)));
}

export interface StudioSentPage { id: string; title: string; text: string }
export interface StudioSentCard { title: string; text: string }
export type StudioFindAnswer =
  | { kind: 'ok'; places: Array<{ name: string; sentence: string; pageId: string }>; relations: Array<{ a: string; b: string; sentence: string; pageId: string }>; people: Array<{ name: string; sentence: string; pageId: string }>; events: Array<{ when: string; sentence: string; pageId: string }> }
  | { kind: 'off' } | { kind: 'busy' } | { kind: 'fail' };
export type StudioMissingAnswer = { kind: 'ok'; questions: string[] } | { kind: 'off' } | { kind: 'busy' } | { kind: 'fail' };

async function post(path: string, body: unknown): Promise<Response> {
  return fetch(path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, credentials: 'include', body: JSON.stringify(body) });
}

export async function apiStudioFind(pages: StudioSentPage[]): Promise<StudioFindAnswer> {
  try {
    const res = await post('/api/tutor/studio-find', { pages });
    if (res.status === 429) return { kind: 'busy' };
    if (!res.ok) return { kind: 'fail' };
    const data = (await res.json()) as { configured?: boolean; places?: Array<{ name: string; sentence: string; pageId: string }>; relations?: Array<{ a: string; b: string; sentence: string; pageId: string }> };
    if (data.configured === false) return { kind: 'off' };
    const more = data as { people?: Array<{ name: string; sentence: string; pageId: string }>; events?: Array<{ when: string; sentence: string; pageId: string }> };
    return { kind: 'ok', places: Array.isArray(data.places) ? data.places : [], relations: Array.isArray(data.relations) ? data.relations : [], people: Array.isArray(more.people) ? more.people : [], events: Array.isArray(more.events) ? more.events : [] };
  } catch {
    return { kind: 'fail' };
  }
}

export async function apiStudioMissing(pages: StudioSentPage[], cards: StudioSentCard[]): Promise<StudioMissingAnswer> {
  try {
    const res = await post('/api/tutor/studio-missing', { pages, cards });
    if (res.status === 429) return { kind: 'busy' };
    if (!res.ok) return { kind: 'fail' };
    const data = (await res.json()) as { configured?: boolean; questions?: string[] };
    if (data.configured === false) return { kind: 'off' };
    return { kind: 'ok', questions: Array.isArray(data.questions) ? data.questions.filter((q) => typeof q === 'string') : [] };
  } catch {
    return { kind: 'fail' };
  }
}

/** THE THREE THAT ONLY ASK (server questions.ts): each at her press, and only questions come back */
export async function apiQuestions(door: 'who-missing' | 'reader-asks' | 'interview', body: unknown): Promise<StudioMissingAnswer> {
  try {
    // each address written out: the notice's check reads them (tutor-notice-unit S8)
    const res = door === 'who-missing' ? await post('/api/tutor/who-missing', body) : door === 'reader-asks' ? await post('/api/tutor/reader-asks', body) : await post('/api/tutor/interview', body);
    if (res.status === 429) return { kind: 'busy' };
    if (!res.ok) return { kind: 'fail' };
    const data = (await res.json()) as { configured?: boolean; questions?: string[] };
    if (data.configured === false) return { kind: 'off' };
    return { kind: 'ok', questions: Array.isArray(data.questions) ? data.questions.filter((q) => typeof q === 'string') : [] };
  } catch {
    return { kind: 'fail' };
  }
}
