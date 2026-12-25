import { Router, type Request, type Response } from 'express';
import type Anthropic from '@anthropic-ai/sdk';
import { env } from './env';
import { requireAuth } from './auth';
import { rateLimit } from './rateLimit';
import { asyncHandler } from './asyncHandler';
import { logError } from './logSafe';
import { STUDIO_DOORS } from './noAiGate';
import { client, consumeTutorBudget, consumeGlobalTutorBudget, MODEL_CALL_MS } from './tutor';
import {
  FIND_PLACES_SYSTEM, WHATS_MISSING_SYSTEM, FIND_MAX_TOKENS, MISSING_MAX_TOKENS, MAX_PAGES, MAX_TOTAL_CHARS, MAX_CARDS, MAX_CARD_CHARS, PIECE_CHARS,
  type StudioPage, type StudioCard, findMessage, missingMessage, piecesOf, parseFind, verifyFind, verifyMissing,
} from './studioDrops';

// STUDIO · THE FIRST PAIR, the server's two routes (TUTOR-B; Fable, Dec 14, 2:28 am: "build the first pair, behind ?studio=1, OFF by default"). FIND PLACES (POST /api/tutor/studio-find) and WHAT'S MISSING?
// (POST /api/tutor/studio-missing), each a writer's own press, never ambient. THE SERVER'S SWITCH: `STUDIO_ON` below, true since Dec 16 (with the notice's sentence 12, in one change). While it is false, `makeStudioRouter` returns an EMPTY router: the two paths do not exist, no model
// is reached from this file, and the Tutor's two routes are exactly as they were. Turning it on is a one-word change that rides the same change as the notice's Studio paragraph (tutor-notice-unit S7 goes red
// if STUDIO_ON is true and the notice does not name Studio); it was turned on with Nick's yes to TRUST's sentence 12.
//
// THE ROUTES, once on, are the Tutor's own shape: behind requireAuth, behind the No AI gate (noAiGate.ts names STUDIO_DOORS, mounted in front in index.ts; a writer who is on gets the existing `{ configured: false }`),
// the same per-account limit of ten a minute, and the SAME two daily budgets (tutor.ts consumeTutorBudget and consumeGlobalTutorBudget): one model call, one unit, so a Find press on a Page that fits one piece is one unit
// of her 50 a day and one of the app's 500. A long press goes in pieces (studioDrops.piecesOf), one unit each. A press that cannot pay for a piece is refused whole.
// NO RETRY, NO SECOND TRY BY ITSELF: a failed or unreadable call answers `{ configured: true, error }` and she sees the built-in line. Thinking is switched off for the ask (the measure's thinking-on run came back empty).
// WHAT GOES: exactly `{ pages: [{id,title,text}] }` for Find Places and `{ pages, cards: [{title,text}] }` for What's Missing?, nothing else (a body with any other key is refused), and nothing is read from the account:
// not her notes on file, not her Bible, not another Board (R13). Nothing is stored here: the answer is the drops' output and the request is gone when the response is sent.

/** THE SWITCH. false = the routes do not exist. Not an environment value on purpose: a config change is proposed, never shipped (AGENTS.md). */
export const STUDIO_ON = true;

export interface StudioReply { text: string; stop: string | null }
export type StudioAsk = (system: string, user: string, maxTokens: number) => Promise<StudioReply>;

/** the one model call of this file */
export const askModel: StudioAsk = async (system, user, maxTokens) => {
  const r = await client().messages.create({
    model: env.tutorModel,
    max_tokens: maxTokens,
    system,
    messages: [{ role: 'user', content: user }],
    ...({ thinking: { type: 'disabled' } } as object),
  }, { signal: AbortSignal.timeout(MODEL_CALL_MS) });
  const text = r.content.filter((b): b is Anthropic.TextBlock => b.type === 'text').map((b) => b.text).join('\n').trim();
  return { text, stop: r.stop_reason ?? null };
};

const isObj = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v);
const onlyKeys = (o: Record<string, unknown>, keys: string[]): boolean => Object.keys(o).every((k) => keys.includes(k));

/** the body of a press: the keys named and nothing else, every string a string, the caps held. null = refuse (400). */
export function readStudioBody(body: unknown, withCards: boolean): { pages: StudioPage[]; cards: StudioCard[] } | null {
  if (!isObj(body) || !onlyKeys(body, withCards ? ['pages', 'cards'] : ['pages'])) return null;
  const rawPages = body.pages;
  if (!Array.isArray(rawPages) || rawPages.length === 0 || rawPages.length > MAX_PAGES) return null;
  const pages: StudioPage[] = [];
  let total = 0;
  for (const p of rawPages) {
    if (!isObj(p) || !onlyKeys(p, ['id', 'title', 'text'])) return null;
    if (typeof p.id !== 'string' || !p.id || p.id.length > 80 || typeof p.title !== 'string' || p.title.length > 300 || typeof p.text !== 'string' || p.text.trim().length === 0) return null;
    total += p.text.length;
    pages.push({ id: p.id, title: p.title, text: p.text });
  }
  if (total > MAX_TOTAL_CHARS) return null;
  let cards: StudioCard[] = [];
  if (withCards) {
    const rawCards = body.cards;
    if (!Array.isArray(rawCards) || rawCards.length > MAX_CARDS) return null;
    for (const c of rawCards) {
      if (!isObj(c) || !onlyKeys(c, ['title', 'text'])) return null;
      if (typeof c.title !== 'string' || typeof c.text !== 'string' || c.title.length > MAX_CARD_CHARS || c.text.length > MAX_CARD_CHARS) return null;
      cards.push({ title: c.title, text: c.text });
    }
    if (pages.reduce((n, p) => n + p.text.length, 0) > PIECE_CHARS) return null;   // What's Missing? reads in one piece or not at all
  } else cards = [];
  return { pages, cards };
}

export function makeStudioRouter(opts: { on: boolean; ask?: StudioAsk }): Router {
  const router = Router();
  if (!opts.on) return router;
  const ask = opts.ask ?? askModel;
  router.use([...STUDIO_DOORS], requireAuth);   // only its own two paths: nothing else that reaches this router is touched
  router.use([...STUDIO_DOORS], rateLimit(10, 60_000, (req: Request) => req.session.userId!));

  /** the model's answer is not wanted at all if the call cannot be paid for; both budgets are the Tutor's */
  const pay = (req: Request, res: Response): boolean => {
    if (!consumeTutorBudget(req.session.userId!)) { res.status(429).json({ error: 'Daily Tutor limit reached — try again tomorrow.' }); return false; }
    if (!consumeGlobalTutorBudget()) { res.status(429).json({ error: 'The Tutor has reached today\'s overall limit — try again tomorrow.' }); return false; }
    return true;
  };
  const off = (res: Response): boolean => {
    if (env.tutorDisabled || !env.tutorApiKey) { res.json({ configured: false }); return true; }
    return false;
  };

  router.post(STUDIO_DOORS[0], asyncHandler(async (req: Request, res: Response) => {
    if (off(res)) return;
    const body = readStudioBody(req.body, false);
    if (!body) { res.status(400).json({ error: 'Invalid Studio payload' }); return; }
    try {
      const reads: Array<ReturnType<typeof parseFind>> = [];
      const pieces = piecesOf(body.pages);
      for (const piece of pieces) {
        if (!pay(req, res)) return;
        const r = await ask(FIND_PLACES_SYSTEM, findMessage(piece), FIND_MAX_TOKENS);
        const read = parseFind(r.text);
        if (!read.ok || r.stop === 'max_tokens') { res.status(502).json({ configured: true, error: 'Studio could not be reached right now.' }); return; }
        reads.push(read);
      }
      const merged = { ok: true, places: reads.flatMap((x) => x.places), relations: reads.flatMap((x) => x.relations), people: reads.flatMap((x) => x.people ?? []), events: reads.flatMap((x) => x.events ?? []) };
      const v = verifyFind(body.pages, merged);
      res.json({ configured: true, places: v.places, relations: v.relations, people: v.people, events: v.events, read: body.pages.map((p) => ({ id: p.id, title: p.title })) });
    } catch (err) {
      logError('studio', err);
      res.status(502).json({ configured: true, error: 'Studio could not be reached right now.' });
    }
  }));

  router.post(STUDIO_DOORS[1], asyncHandler(async (req: Request, res: Response) => {
    if (off(res)) return;
    const body = readStudioBody(req.body, true);
    if (!body) { res.status(400).json({ error: 'Invalid Studio payload' }); return; }
    try {
      if (!pay(req, res)) return;
      const r = await ask(WHATS_MISSING_SYSTEM, missingMessage(body.cards, body.pages), MISSING_MAX_TOKENS);
      const v = verifyMissing(r.text, body.pages, body.cards);
      res.json({ configured: true, questions: v.questions, read: body.pages.map((p) => ({ id: p.id, title: p.title })) });
    } catch (err) {
      logError('studio', err);
      res.status(502).json({ configured: true, error: 'Studio could not be reached right now.' });
    }
  }));

  return router;
}
