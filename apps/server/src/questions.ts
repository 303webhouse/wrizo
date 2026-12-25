// WHO'S MISSING?, WHAT WILL A READER ASK?, INTERVIEW: the three that only ask (TUTOR-B; Nick's yes, Dec 24, 1:54 pm; reports/TUTOR-B-questions-plan-dec24.md; Fable's answers, 7:22 am: the fields travel, the
// Timeline's stretch is "from" and "to" on the panel, one notice sentence for all three). The server's three doors, open since the measure passed its bars; behind the sign-in, the limits and the No AI gate.
// Each is a writer's own press, never ambient. Only a question ever comes back, and only one that holds (questionDrops.ts). Nothing is kept: no database, no record of the reply.
import { Router, type Request, type Response } from 'express';
import { asyncHandler } from './asyncHandler';
import { requireAuth } from './auth';
import { rateLimit } from './rateLimit';
import { env } from './env';
import { logError } from './logSafe';
import { askModel, type StudioAsk } from './studio';
import { consumeGlobalTutorBudget, consumeTutorBudget } from './tutor';
import { QUESTION_DOORS } from './noAiGate';
import { unasked, verifyAsked, type Asker } from './questionDrops';
import { MAX_CARDS, MAX_CARD_CHARS, MAX_PAGES, MAX_TOTAL_CHARS, type StudioPage } from './studioDrops';

export const QUESTIONS_ON = true;   // Dec 24: the measure passed its bars (reports/TUTOR-B.md) and the buttons came in the same change (desktop store/questionsDoor.ts)
export const QUESTION_MAX_TOKENS = 600;
const MAX_TURNS = 20;
const SHAPE = 'Each question is one line, ends with a question mark, and opens with Who, Whose, What, When, Where, Why, How, Is, Does or Has. Offer no answer and no choice; never write "or". Name no person, place or thing that is not already in the material, and use her own words for it. Reply with the questions only.';
export const SYSTEMS: Record<Asker, string> = {
  who: [
    'You read the writer\'s Cards about the people of her story, each with its fields, and any Pages she ticked. Ask her who is missing: a parent nobody has named, a seat with no one in it, a person a Page speaks of who has no Card.',
    'Never ask what a Card or a Page already says.',
    `Ask at most five questions. ${SHAPE}`,
  ].join('\n'),
  reader: [
    'You read the writer\'s Cards about the rules of her world, or the events of a stretch of her Timeline. Ask her what a reader would ask on reading them: what a rule costs, what happens between two events, what two of them say against each other.',
    `Ask at most five questions. ${SHAPE}`,
  ].join('\n'),
  interview: [
    'You read one of the writer\'s Cards about a person, with its fields, and the questions already asked and answered. Ask her one new question about this person, about something her own material leaves unsaid.',
    `Ask exactly one question, of 25 words at most, and never one already asked. ${SHAPE}`,
  ].join('\n'),
};

export interface AskedCard { title: string; text: string; fields: Array<[string, string]> }
export interface Turn { q: string; a: string }
export interface QuestionBody { cards: AskedCard[]; pages: StudioPage[]; said: Turn[] }

const str = (v: unknown, most: number): string | null => (typeof v === 'string' && v.length <= most ? v : null);
const readCard = (v: unknown): AskedCard | null => {
  const c = v as { title?: unknown; text?: unknown; fields?: unknown } | null;
  const title = str(c?.title, MAX_CARD_CHARS), text = str(c?.text, MAX_CARD_CHARS);
  if (title === null || text === null || !Array.isArray(c?.fields) || c.fields.length > 24) return null;
  const fields: Array<[string, string]> = [];
  for (const f of c.fields) {
    if (!Array.isArray(f) || str(f[0], 200) === null || str(f[1], MAX_CARD_CHARS) === null) return null;
    fields.push([f[0] as string, f[1] as string]);
  }
  return { title, text, fields };
};

/** exactly what each door may be sent: nothing more is read, and anything else is refused */
export function readQuestionBody(body: unknown, asker: Asker): QuestionBody | null {
  const b = body as Record<string, unknown> | null;
  if (!b || typeof b !== 'object' || Array.isArray(b)) return null;
  const allowed = asker === 'who' ? ['cards', 'pages'] : asker === 'reader' ? ['cards'] : ['cards', 'said'];
  if (Object.keys(b).some((k) => !allowed.includes(k))) return null;
  if (!Array.isArray(b.cards) || b.cards.length === 0 || b.cards.length > (asker === 'interview' ? 1 : MAX_CARDS)) return null;
  const cards: AskedCard[] = [];
  for (const c of b.cards) { const card = readCard(c); if (!card) return null; cards.push(card); }
  const pages: StudioPage[] = [];
  let total = 0;
  if (b.pages !== undefined) {
    if (!Array.isArray(b.pages) || b.pages.length > MAX_PAGES) return null;
    for (const p of b.pages as Array<Record<string, unknown>>) {
      const id = str(p?.id, 200), title = str(p?.title, 500), text = str(p?.text, MAX_TOTAL_CHARS);
      if (id === null || title === null || text === null) return null;
      total += text.length;
      pages.push({ id, title, text });
    }
  }
  if (total > MAX_TOTAL_CHARS) return null;
  const said: Turn[] = [];
  if (b.said !== undefined) {
    if (!Array.isArray(b.said) || b.said.length > MAX_TURNS) return null;
    for (const t of b.said as Array<Record<string, unknown>>) {
      const q = str(t?.q, 500), a = str(t?.a, MAX_CARD_CHARS);
      if (q === null || a === null) return null;
      said.push({ q, a });
    }
  }
  return { cards, pages, said };
}

const cardBlock = (c: AskedCard): string => [`=== Card: ${c.title} ===`, c.text, ...c.fields.map(([name, value]) => `${name}: ${value}`)].filter(Boolean).join('\n');
/** what goes to the model, and what a question's words are held to: the Cards with their fields, the Pages, her own answers */
export const questionMessage = (b: QuestionBody): string => [
  ...b.cards.map(cardBlock),
  ...b.pages.map((p) => `=== Page: ${p.title} ===\n${p.text}`),
  ...(b.said.length ? ['=== Already asked ===', ...b.said.map((t) => `${t.q}\n${t.a}`)] : []),
].join('\n\n');

/** what the model is sent: the same, but Interview leaves out the Card's lines she has already been asked about (questionDrops.ts). A question is still read against everything of hers */
export const modelMessage = (b: QuestionBody, asker: Asker): string =>
  questionMessage(asker === 'interview' && b.said.length ? { ...b, cards: b.cards.map((c) => unasked(c, b.said.map((t) => t.q))) } : b);

export function makeQuestionsRouter(opts: { on: boolean; ask?: StudioAsk }): Router {
  const router = Router();
  if (!opts.on) return router;
  const ask = opts.ask ?? askModel;
  router.use([...QUESTION_DOORS], requireAuth);
  router.use([...QUESTION_DOORS], rateLimit(10, 60_000, (req: Request) => req.session.userId!));

  const pay = (req: Request, res: Response): boolean => {
    if (!consumeTutorBudget(req.session.userId!)) { res.status(429).json({ error: 'Daily Tutor limit reached — try again tomorrow.' }); return false; }
    if (!consumeGlobalTutorBudget()) { res.status(429).json({ error: 'The Tutor has reached today\'s overall limit — try again tomorrow.' }); return false; }
    return true;
  };
  const door = (path: string, asker: Asker) => router.post(path, asyncHandler(async (req: Request, res: Response) => {
    if (env.tutorDisabled || !env.tutorApiKey) { res.json({ configured: false }); return; }
    const body = readQuestionBody(req.body, asker);
    if (!body) { res.status(400).json({ error: 'Invalid question payload' }); return; }
    const sent = questionMessage(body), heard = modelMessage(body, asker);
    try {
      // Interview shows one question: where the first reply holds none, it is asked once more, and then "no question this time" (an empty list)
      for (let go = 0; go < (asker === 'interview' ? 2 : 1); go += 1) {
        if (!pay(req, res)) return;
        const r = await ask(SYSTEMS[asker], heard, QUESTION_MAX_TOKENS);
        if (r.stop === 'max_tokens') continue;
        const { questions } = verifyAsked(r.text, sent, asker);
        if (questions.length) { res.json({ configured: true, questions }); return; }
      }
      res.json({ configured: true, questions: [] });
    } catch (err) {
      logError('questions', err);
      res.status(502).json({ configured: true, error: 'The questions could not be reached right now.' });
    }
  }));
  door(QUESTION_DOORS[0], 'who');
  door(QUESTION_DOORS[1], 'reader');
  door(QUESTION_DOORS[2], 'interview');
  return router;
}
