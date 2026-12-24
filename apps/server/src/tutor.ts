import { Router, type Request, type Response } from 'express';
import Anthropic from '@anthropic-ai/sdk';
import { env } from './env';
import { requireAuth } from './auth';
import { rateLimit } from './rateLimit';
import { asyncHandler } from './asyncHandler';
import { logError } from './logSafe';
import { guardReply, unfinishedReply, FALLBACK_LINE } from './tutorGuard';
import { buildSystemPrompt, buildSprintSystemPrompt, voiceForTheme, guideThemeFor, wrizoGuideBlock, withSafetyMessage, holdsSafetyMarker, wrapBible, wrapDelta, wrapSelection, wrapNotes, wrapWalkStep, WALK_KIND_LIST, CHAT_MAX_TOKENS, SPRINT_RULES, SPRINT_MAX_TOKENS, sprintAsk, type WalkStepMaterial } from './tutorPrompts';
import { notesForAsk } from './tutorNotes';
import { sqlNotesStore } from './tutorNotesRoutes';

// TU1 S5 — the Tutor's ONE new route: a writer-initiated proxy to a
// language model, key server-side only (env.tutorApiKey — never sent to,
// or configurable by, the client). Built as minimally as this codebase's
// own existing routes (auth.ts/sync.ts) — no streaming, no tool use, no
// ambient calls (this route only ever fires on a writer's own explicit
// send), no retry loop (the client below constructs the Anthropic client
// with maxRetries: 0 — one attempt, fail fast, surface a plain error
// rather than silently retrying/looping), and a hard per-request
// max_tokens cap (CHAT_MAX_TOKENS, tutorPrompts.ts). Offline/unconfigured is a
// first-class response shape, not an error path the client has to guess
// at — see the `configured: false` branch below.
//
// A13, mechanically: the system prompt binds the Tutor to speak ABOUT the
// writing, never AS it — reference atoms lawful, composition declined in
// character with a question that sends the writer back to the page. This
// is the ONLY place that system prompt is chosen; the client never sees or
// can influence it. TUTOR-B item 1: the prompt's own words now live in
// tutorPrompts.ts (the kit's v0.3: BASE + HAT + VOICE + TASK + CONTEXT), built
// the same way for the route and for the test runner; this file only picks
// the hat, the voice and the task, and sends the Tutor hat to everyone until the
// hat choice (item 4) is built.
//
// Privacy, matching the disclosure's own wording verbatim ("What you ask
// the Tutor travels to a language model; your pages stay yours."): only
// the conversation thread the writer is actively having travels here —
// never the page's own authored text, never lens results, never nudges.
// The request body is exactly `{ messages: [{ role, text }] }`.
//
// TU2 S2 amends that last line, on the brief's own word: the body may
// now ALSO carry a `delta?: string` — the writer's own new page text
// since the Tutor's cursor last advanced (never assembled ambiently,
// only at send time; see Tutor.tsx). Still exactly two top-level things,
// still nothing else — messages plus the one delimited delta.
//
// THE GUIDE'S WALK (guide-walk-spec.md section 3.8; Fable, Nov 27) is the same route with one more key, `walk`: her step. A walk's ask is `{ messages, theme?, walk }` and nothing else, so the page, the Bible and
// the selection cannot ride with it, and her notes on file are not read (R13: nothing else unless she says yes). Like every ask here it leaves only on her press: the last turn must be hers.

export const tutorRouter = Router();

// TUTOR-B ITEM 7 STEP 2: the one reader of her notes for an ask. A notes failure never stops an ask: it answers as it did before notes existed.
async function readNotesForAsk(userId: string): Promise<string[]> {
  try { return await notesForAsk(sqlNotesStore, userId); } catch { return []; }
}
tutorRouter.use(requireAuth);
// ITEM 224, ROUND 2 — keyed by ACCOUNT, not address. requireAuth (above)
// guarantees req.session.userId by the time this runs, so every caller IS
// an account — an IP key was the wrong unit once that's true (one writer
// behind many IPs, or many writers behind one NAT'd IP, each defeat an
// IP key in opposite directions). 10 requests/minute/account — a real
// model call costs real money; tighter than authRouter's own 20/min/IP
// (rateLimit.ts's existing precedent).
tutorRouter.use(rateLimit(10, 60_000, (req) => req.session.userId!));

// The chat system prompt is built per request by buildSystemPrompt (tutorPrompts.ts): the Tutor hat, the typed-question task, and the voice for the theme the client names in `theme` (voiceForTheme: one of three from a fixed list;
// anything else, or no theme, gets no voice block: the neutral BASE). `theme` is read as a plain value and never put into the prompt.

const MAX_MESSAGES = 20;
const MAX_MESSAGE_CHARS = 4000;
// TU2 S2 — the delta's own cap, deliberately much larger than a single
// conversational message: the client assembles it as ~4k tokens of the
// writer's own page text (its own disclosed ~4-chars/token approximation,
// see Tutor.tsx), which routinely runs several times MAX_MESSAGE_CHARS.
// It travels as its OWN top-level field rather than folded into
// `messages` for exactly that reason — folding it in would silently trip
// the per-message cap above the first time a real delta arrived. 17000
// covers the 4000-token/~16000-char ceiling plus the client's own short
// truncation-honesty header line, with headroom to spare.
const MAX_DELTA_CHARS = 17000;
// TU5 S4 — the book's Bible's own server backstop, mirroring the delta branch:
// the client joins the project's saved facts into ONE block capped at 8000
// chars of content (Tutor.tsx's BIBLE_CHAR_CAP) plus a short truncation-honesty
// header line if trimmed; 9000 covers that with headroom. Like the delta, the
// bible travels as its OWN top-level field, never folded into `messages`.
const MAX_BIBLE_CHARS = 9000;
// ITEM 84, TD4 — the selection ask's own backstop, mirroring the delta's. The
// client caps the selected stretch at 16000 chars plus a short truncation-honesty
// header (Tutor.tsx's SELECTION_CHAR_CAP); 17000 covers that with headroom. It
// travels as its OWN top-level field for the same reason the delta does — folding
// a stretch of prose into `messages` would trip MAX_MESSAGE_CHARS on the first
// real selection — and, more importantly here, because a counsel's payload must be
// separately visible to be separately testable: item84b.mjs asserts this key
// carries the selection and that the page never rides with it.
const MAX_SELECTION_CHARS = 17000;

interface InboundMessage {
  role: 'writer' | 'tutor';
  text: string;
}

// The walk's body, and each field's backstop in characters. wrapWalkStep cuts far lower (a name to 200, her note to 2,000, marked as cut), so these only stop what no step could be.
const WALK_BODY_KEYS = ['messages', 'theme', 'walk'];
const WALK_FIELD_CAPS: Record<keyof WalkStepMaterial, number> = { preset: 2000, structure: 2000, kind: 20, step: 2000, question: 4000, about: 4000, note: 17000, before: 2000, after: 2000 };

// `structure`, `kind`, `step` and `note` are always sent (the note may be empty); the other five may be left out. A key that is not one of the nine refuses the whole body.
function isWalkStep(walk: unknown): boolean {
  if (!walk || typeof walk !== 'object' || Array.isArray(walk)) return false;
  const fields = walk as Record<string, unknown>;
  const known = Object.keys(fields).every((k) => Object.prototype.hasOwnProperty.call(WALK_FIELD_CAPS, k)
    && typeof fields[k] === 'string' && (fields[k] as string).length <= WALK_FIELD_CAPS[k as keyof WalkStepMaterial]);
  return known
    && typeof fields.structure === 'string' && fields.structure.length > 0
    && typeof fields.step === 'string' && fields.step.length > 0
    && typeof fields.note === 'string'
    && (WALK_KIND_LIST as readonly unknown[]).includes(fields.kind);
}

function isValidBody(body: unknown): body is { messages: InboundMessage[]; delta?: string; bible?: string; selection?: string; theme?: unknown; walk?: Partial<WalkStepMaterial> } {
  if (!body || typeof body !== 'object') return false;
  const { messages, delta, bible, selection } = body as { messages?: unknown; delta?: unknown; bible?: unknown; selection?: unknown };
  if (!Array.isArray(messages) || messages.length === 0 || messages.length > MAX_MESSAGES) return false;
  const messagesValid = messages.every((m) =>
    m && typeof m === 'object'
    && (m.role === 'writer' || m.role === 'tutor')
    && typeof m.text === 'string' && m.text.length > 0 && m.text.length <= MAX_MESSAGE_CHARS,
  );
  if (!messagesValid) return false;
  // A body that names `walk` at all is a walk's ask or nothing: a bad one is refused, never answered as an ordinary ask (which would carry her notes on file).
  if ('walk' in body) {
    if (Object.keys(body).some((k) => !WALK_BODY_KEYS.includes(k))) return false;
    if (!isWalkStep((body as { walk?: unknown }).walk)) return false;
    if (messages[messages.length - 1].role !== 'writer') return false;   // walk: the aid never speaks first (R9)
  }
  // delta is optional — true silence (the brief's own words) when there is
  // no new writing since the cursor means the field is simply absent, not
  // an empty string standing in for "nothing."
  if (delta !== undefined && (typeof delta !== 'string' || delta.length === 0 || delta.length > MAX_DELTA_CHARS)) return false;
  // TU5 S4 — bible is optional on exactly the delta's terms: absent (never an
  // empty string) when the project has no facts; a real string otherwise,
  // within the server backstop cap.
  if (bible !== undefined && (typeof bible !== 'string' || bible.length === 0 || bible.length > MAX_BIBLE_CHARS)) return false;
  // ITEM 84, TD4 — selection is optional on exactly those same terms: absent
  // (never an empty string) unless the writer pressed the one chip that names it.
  if (selection !== undefined && (typeof selection !== 'string' || selection.length === 0 || selection.length > MAX_SELECTION_CHARS)) return false;
  return true;
}

// maxRetries: 0 — "no retry loops" per the brief's own invariant; one
// attempt, fail fast. Constructed lazily (not at module load) so an
// unconfigured deploy never even touches the SDK. TU2 S1 — baseURL is now
// configurable (env.tutorBaseUrl) so the SAME Anthropic-format client can
// address any Anthropic-compatible endpoint (DeepSeek by default); no
// other call site below changed shape.
export function client(): Anthropic {
  return new Anthropic({ apiKey: env.tutorApiKey!, baseURL: env.tutorBaseUrl, maxRetries: 0 });
}

// A 60-SECOND LIMIT ON EACH MODEL CALL (Fable, Nov 26): a live reply came back empty after 607 seconds, and the SDK waits ten minutes by default. It is passed as a signal, not as the SDK's `timeout`, which stops
// counting once the response's headers arrive: a signal covers the body too. A call cut off this way lands in the route's own catch, so she gets the usual "could not be reached" answer. Per call: an ask the guard
// repeats has 60 seconds each time.
export const MODEL_CALL_MS = 60_000;

// ITEM 224 — a per-person daily budget, ON TOP OF rateLimit's existing
// per-IP window above. INTERIM: in memory, no schema, resets on restart —
// named as such because it is a stopgap, not the lasting shape (a restart
// gives every writer a fresh day for free; acceptable for a pre-launch
// invite-gated tester population, not for the account-scale load this will
// eventually see). Keyed by session userId (never by IP — that is the OTHER
// limiter's job), and keyed again by a UTC date string, so a count simply
// never finds its old entry once the day turns over — no timer, no cron.
// TRUST S6a (Fable, Dec 14, 9:31 am): THE DAILY COUNT HANDED IN. The dashboard's Upkeep screen shows two totals for the whole app, no account on either: how many calls the daily budgets let through ("asked") and how many a budget
// refused ("stopped"). This file only SAYS the one word; what is done with it is handed in by index.ts (setTutorCounter), and nothing is handed in until the turn-on. It imports nothing for this, holds no database and no account,
// and a count can never stop or delay an ask: the counter's answer is not waited for, and anything it throws or rejects with is let go. Held by scripts/harness/tutor-count.mjs.
export type TutorCountKind = 'asked' | 'stopped';
let tutorCounter: ((kind: TutorCountKind) => unknown) | null = null;
export function setTutorCounter(fn: ((kind: TutorCountKind) => unknown) | null): void { tutorCounter = fn; }
function countTutor(kind: TutorCountKind): void {
  if (!tutorCounter) return;
  try {
    const r = tutorCounter(kind) as { catch?: (f: () => void) => unknown } | undefined;
    if (r && typeof r.catch === 'function') r.catch(() => {});
  } catch { /* a count never stops an ask */ }
}

const dailyTutorUsage = new Map<string, { day: string; count: number }>();
function todayKey(): string {
  return new Date().toISOString().slice(0, 10); // 'YYYY-MM-DD', UTC
}
// Returns true if the call may proceed, incrementing the count as a side
// effect — checked-and-incremented together so two requests racing the same
// millisecond cannot both read "one under budget" and both proceed.
export function consumeTutorBudget(userId: string): boolean {
  const day = todayKey();
  const entry = dailyTutorUsage.get(userId);
  if (!entry || entry.day !== day) {
    dailyTutorUsage.set(userId, { day, count: 1 });
    return true;
  }
  if (entry.count >= env.tutorDailyBudget) { countTutor('stopped'); return false; }
  entry.count += 1;
  return true;
}

// ITEM 224, ROUND 2 — a GLOBAL cap, across every account combined, on top of
// the per-person one above. The per-person budget bounds one account's own
// cost; nothing before this bounded the SUM across every account on a given
// day. Same interim shape and the same reason: in memory, no schema, resets
// on restart. One shared key ('*') rather than a second map — there is only
// ever one "whole app, today" count.
const dailyTutorGlobalUsage = { day: '', count: 0 };
export function consumeGlobalTutorBudget(): boolean {
  const day = todayKey();
  if (dailyTutorGlobalUsage.day !== day) {
    dailyTutorGlobalUsage.day = day;
    dailyTutorGlobalUsage.count = 1;
    countTutor('asked');
    return true;
  }
  if (dailyTutorGlobalUsage.count >= env.tutorGlobalDailyBudget) { countTutor('stopped'); return false; }
  dailyTutorGlobalUsage.count += 1;
  countTutor('asked');
  return true;
}

tutorRouter.post('/tutor/chat', asyncHandler(async (req: Request, res: Response) => {
  // ITEM 224, ROUND 2 — the kill switch. Answers with the EXISTING
  // "not configured" shape (never a new error shape the client would have
  // to learn) — a writer sees the same quiet state as an unset API key, and
  // an operator can pull this lever without redeploying a code change.
  if (env.tutorDisabled) {
    res.json({ configured: false });
    return;
  }
  // Offline/unconfigured is a first-class, expected state (the brief's own
  // words) — respond plainly, never a 500, never a crash at boot.
  if (!env.tutorApiKey) {
    res.json({ configured: false });
    return;
  }

  if (!isValidBody(req.body)) {
    res.status(400).json({ error: 'Invalid conversation payload' });
    return;
  }

  // ITEM 224 — the per-person daily budget. requireAuth (above, via
  // tutorRouter.use) guarantees req.session.userId by the time any handler
  // runs. Checked after validation (a malformed payload never consumes
  // budget) but before the model is actually called (a request that WILL
  // reach the model is exactly the cost this protects against).
  if (!consumeTutorBudget(req.session.userId!)) {
    res.status(429).json({ error: 'Daily Tutor limit reached — try again tomorrow.' });
    return;
  }
  // ITEM 224, ROUND 2 — the global cap, checked second (a person's own
  // budget is the more specific, more useful message when BOTH would have
  // refused the same request).
  if (!consumeGlobalTutorBudget()) {
    res.status(429).json({ error: 'The Tutor has reached today\'s overall limit — try again tomorrow.' });
    return;
  }

  const messages = req.body.messages.map((m: InboundMessage) => ({
    role: m.role === 'writer' ? ('user' as const) : ('assistant' as const),
    content: m.text,
  }));

  // TUTOR-B ITEM 7 STEP 2 — her notes on file (the facts she said yes to, tutorNotes.ts) splice as ONE wire-only user turn, FIRST of the four: the most stable context goes furthest from her words. Read by the
  // session's own id, never a value from the request; delimited, never persisted, never said as if she had said them; the system prompt does not change (CONTEXT already says her notes are material). They carry
  // across Drawers: a writer's notes are hers, not a Drawer's. With none (or a read that fails) nothing is sent and the ask is exactly what it was.
  const walk: Partial<WalkStepMaterial> | undefined = req.body.walk;
  const noteLines = walk ? [] : await readNotesForAsk(req.session.userId!);
  if (noteLines.length > 0) {
    messages.splice(messages.length - 1, 0, { role: 'user' as const, content: wrapNotes(noteLines) });
  }

  // TU5 S4 — the book's Bible splices as ONE synthetic wire-only user turn,
  // BEFORE the delta splice below: stable context (the writer's durable facts)
  // ahead of fresh context (the page delta), both ahead of the writer's own
  // latest word (still the array's last entry). Same discipline as the delta
  // exactly — delimited so the model reads it as background the writer supplied,
  // and NEVER persisted: the stored thread stays writer|tutor, this 'user' turn
  // lives only in this outbound wire mapping. S5's own Bible paragraph in the
  // system prompt is what keeps the Tutor from composing from a fact.
  const bible: string | undefined = req.body.bible;
  if (bible) {
    messages.splice(messages.length - 1, 0, {
      role: 'user' as const,
      content: wrapBible(bible),
    });
  }

  // TU2 S2 — the delta, if present, is spliced in as ONE synthetic user
  // turn immediately before the writer's own latest message (the last
  // entry in `messages`, since the client sends its full persisted
  // history including the message it just appended) — never appended AS
  // IF the writer had said it, and clearly delimited so the model reads
  // it as background the writer supplied, not a request in its own right.
  // Conduct rule 37 above is what actually keeps the Tutor from treating
  // it as an invitation to critique.
  const delta: string | undefined = req.body.delta;
  if (delta) {
    messages.splice(messages.length - 1, 0, {
      role: 'user' as const,
      content: wrapDelta(delta),
    });
  }

  // ITEM 84, TD4 — the selected stretch, spliced LAST of the three so it sits
  // immediately before the writer's own latest message: it is the most specific
  // context of the three, the one thing the writer physically pointed at, and the
  // ask that carries it reads "look at just this stretch." Same discipline as the
  // other two otherwise — delimited, never appended as if the writer had said it,
  // never persisted. It arrives ONLY when the writer pressed the chip whose own
  // words name it; the button law (lock record §10) is enforced on the client,
  // where the press happens, and this route simply never invents the key.
  const selection: string | undefined = req.body.selection;
  if (selection) {
    messages.splice(messages.length - 1, 0, {
      role: 'user' as const,
      content: wrapSelection(selection),
    });
  }

  // THE WALK'S STEP: one wire-only turn just before her latest words, and the only thing of hers beside them (the checks above refused everything else).
  if (walk) {
    messages.splice(messages.length - 1, 0, { role: 'user' as const, content: wrapWalkStep({ ...(walk as WalkStepMaterial), preset: walk.preset ?? '' }) });
  }

  try {
    const ask = () => client().messages.create({
      model: env.tutorModel,
      max_tokens: CHAT_MAX_TOKENS,
      system: buildSystemPrompt({ hat: 'tutor', voice: voiceForTheme(req.body.theme), task: walk ? 'walk' : 'ask' }) + wrizoGuideBlock(walk ? null : guideThemeFor(req.body.theme)),   // B3: the guide to Wrizo rides her typed, lens and Draft asks (tutorPrompts.ts), never the walk
      messages,
    }, { signal: AbortSignal.timeout(MODEL_CALL_MS) });   // chat
    const textOf = (r: Anthropic.Message): string => r.content
      .filter((b): b is Anthropic.TextBlock => b.type === 'text')
      .map((b) => b.text)
      .join('\n')
      .trim();
    let response = await ask();
    let text = textOf(response);
    // `input_tokens` leaves out what the model read from its cache or wrote to it, and the cache holds most of a repeated ask, so all three are what was sent.
    const inputOf = (u: Anthropic.Usage): number => u.input_tokens + (u.cache_read_input_tokens ?? 0) + (u.cache_creation_input_tokens ?? 0);
    let inputTokens = inputOf(response.usage);
    let outputTokens = response.usage.output_tokens;
    // TUTOR-B ITEM 3 — THE REPLY GUARD. A reply that says "I" or flatters (tutorGuard.ts: the kit's M1 and M2 lists) is asked for again ONCE, and if the second one fails too she sees the plain
    // fallback line instead. The retry is a second model call, so it is paid for from the SAME two daily budgets as any other (consumeTutorBudget, then consumeGlobalTutorBudget): those refuse
    // at the cap and never count past it, so a retry cannot carry a count over a cap. With no unit left the retry is not made at all and the fallback line shows. Both calls' tokens are added into
    // `usage` so the session meter stays honest. The first reply is never shown when it fails, so the writer sees one answer or the fallback, never two.
    // THE SAFETY MESSAGE (R12, Fable Nov 23, 6:14 pm): BASE tells the model to reply with one fixed marker only when she says she herself is in danger. A reply that holds the marker (alone or with other text) is NEVER guarded
    // or asked for again; at the very end it is replaced whole by Nick's exact words (tutorPrompts.ts SAFETY_MESSAGE), which the model never writes and the guard never reads. If the first reply fails the guard and the retry
    // holds the marker, she gets the words too.
    // NEVER AN EMPTY OR A CUT-OFF ANSWER (Fable, Nov 25): a reply with no text, or one stopped at the token cap, fails the same way (tutorGuard.ts unfinishedReply). A marker reply is still never asked for again.
    const failsGuard = (r: Anthropic.Message, t: string): boolean => !holdsSafetyMarker(t) && (unfinishedReply(t, r.stop_reason) || !guardReply(t).ok);
    if (failsGuard(response, text)) {
      const retryAllowed = consumeTutorBudget(req.session.userId!) && consumeGlobalTutorBudget();
      if (retryAllowed) {
        response = await ask();
        text = textOf(response);
        inputTokens += inputOf(response.usage);
        outputTokens += response.usage.output_tokens;
      }
      if (!retryAllowed || failsGuard(response, text)) text = FALLBACK_LINE;
    }
    text = withSafetyMessage(text);
    // TU2 S2 — usage threaded through now (not consumed until S5's session
    // meter) so that later, client-only slice never has to re-open this
    // closed-census file. Absent on the {configured:false}/error shapes
    // below — there is nothing to report when no model call was made.
    //
    // TU2 S5 — `model` joins `usage` here, the one addition S5 actually
    // needed to reopen this file for: S5's own static cost table (client-
    // side, store/tutorCostEstimates.ts) is keyed by model id, and without
    // SOME way to know which model produced a given turn's usage, its own
    // "unknown provider -> tokens only, never an invented dollar figure"
    // rule would have nothing to key off of and could never genuinely
    // fire. `env.tutorModel` is already server-side config (S1) — echoing
    // it back on the response is not a new secret (it names a model id,
    // never the API key) and costs nothing extra to compute.
    res.json({
      configured: true,
      reply: text,
      usage: { inputTokens, outputTokens },
      model: env.tutorModel,
    });
  } catch (err) {
    logError('tutor', err);
    res.status(502).json({ configured: true, error: 'The Tutor could not be reached right now.' });
  }
}));

// SPRINT'S PROMPTS FROM THE CONSULTANT (Fable, Nov 21, 12:35 am, FIX's queue item 6; Nick's F1, machina-stage-menus-decide.md: in SPRINT the Consultant gives ONE prompt to get her writing and keep her writing and "never
// starts a back-and-forth"). A second route beside /tutor/chat, under the same auth, the same per-account rate limit and the SAME two daily budgets. It is not a chat: the body carries NOTHING OF HER PAGE and no
// conversation, only the prompts already shown this session (`seen`, so the Consultant does not repeat itself), and the answer is ONE cleaned line, or a plain failure the client answers from its local deck.
// The strict rules are the system prompt (tutorPrompts.ts SPRINT_RULES) and the cleaning below: whatever the model says, only a single short sentence leaves this route.
// The rules that already lived on the server for this route; the kit's SPRINT task says so ("the rules already live on the server"). buildSprintSystemPrompt puts BASE, the Machina voice and the SPRINT task ahead of them.
const SPRINT_SYSTEM_PROMPT = buildSprintSystemPrompt(SPRINT_RULES);
const MAX_SEEN = 3;
const MAX_SEEN_CHARS = 300;
const MAX_SPRINT_PROMPT_CHARS = 200;

// the body is `{ seen? }` and NOTHING ELSE: a key that could carry her words (delta, messages, selection, bible) makes the whole body invalid
function isSprintBody(body: unknown): body is { seen?: string[] } {
  if (!body || typeof body !== 'object' || Array.isArray(body)) return false;
  if (Object.keys(body as object).some((k) => k !== 'seen')) return false;
  const seen = (body as { seen?: unknown }).seen;
  if (seen === undefined) return true;
  return Array.isArray(seen) && seen.length <= MAX_SEEN && seen.every((x) => typeof x === 'string' && x.length > 0 && x.length <= MAX_SEEN_CHARS);
}

// ONE line, or null (nothing a prompt can be made of): the first non-empty line, with markdown, a list marker, a "Here's a prompt:" preface and wrapping quotes removed; refused when empty, over the cap, or more than one sentence
export function cleanSprintPrompt(raw: string): string | null {
  const first = raw.split(/\r?\n/).map((l) => l.trim()).find((l) => l.length > 0);
  if (!first) return null;
  let line = first
    .replace(/[*_#`]+/g, '')
    .replace(/^\s*(?:\d+[.)]|[-\u2022])\s+/, '')
    .replace(/^(?:here(?:'|\u2019)s|here is)[^:]{0,40}:\s*/i, '')
    .replace(/^["'\u201C\u2018]+|["'\u201D\u2019]+$/g, '')
    .trim();
  if (!line || line.length > MAX_SPRINT_PROMPT_CHARS) return null;
  if (/[.?!]["\u201D']?\s+[A-Z]/.test(line)) return null;
  return line;
}

tutorRouter.post('/tutor/sprint-prompt', asyncHandler(async (req: Request, res: Response) => {
  if (env.tutorDisabled || !env.tutorApiKey) {
    res.json({ configured: false });
    return;
  }
  if (!isSprintBody(req.body)) {
    res.status(400).json({ error: 'Invalid prompt request' });
    return;
  }
  if (!consumeTutorBudget(req.session.userId!)) {
    res.status(429).json({ error: 'Daily Tutor limit reached \u2014 try again tomorrow.' });
    return;
  }
  if (!consumeGlobalTutorBudget()) {
    res.status(429).json({ error: 'The Tutor has reached today\'s overall limit \u2014 try again tomorrow.' });
    return;
  }
  const seen: string[] = req.body.seen ?? [];
  const ask = sprintAsk(seen);
  try {
    const askModel = () => client().messages.create({
      model: env.tutorModel,
      max_tokens: SPRINT_MAX_TOKENS,
      system: SPRINT_SYSTEM_PROMPT,
      messages: [{ role: 'user' as const, content: ask }],
    }, { signal: AbortSignal.timeout(MODEL_CALL_MS) });   // sprint
    const textOf = (r: Anthropic.Message): string => r.content
      .filter((b): b is Anthropic.TextBlock => b.type === 'text')
      .map((b) => b.text)
      .join('\n')
      .trim();
    const first = await askModel();
    const text = textOf(first);
    const unfinished = unfinishedReply(text, first.stop_reason);   // no text, or stopped at the cap: half a line can read like a whole one
    const prompt = cleanSprintPrompt(text);
    let line = holdsSafetyMarker(text) || unfinished ? null : prompt;   // the marker is for the chat route (her words ride only there); in SPRINT a reply that holds it is no writing prompt: the same plain failure, the client's local deck answers
    // TUTOR-B — THE REPLY GUARD, on this route too (Fable, Nov 23, call 3): the SAME guard (tutorGuard.ts) reads the one cleaned line that would leave. A line that says "I", "we" and the rest of the kit's M1 list, or
    // flatters (M2), is asked for again ONCE, paid from the same two daily budgets as any other call (both refuse at their cap and never count past it). An empty or cut-off reply is asked for again the same way
    // (Fable, Nov 25). If the second one fails too, or no unit is left to ask with, nothing is sent: the route answers its existing plain failure and the client gives her a prompt from its local deck. The chat
    // route's fallback line is never used here, because it is not a writing prompt.
    if (!holdsSafetyMarker(text) && (unfinished || (line && !guardReply(line).ok))) {
      const retryAllowed = consumeTutorBudget(req.session.userId!) && consumeGlobalTutorBudget();
      const again = retryAllowed ? await askModel() : null;
      const retryText = again ? textOf(again) : '';
      line = again && !holdsSafetyMarker(retryText) && !unfinishedReply(retryText, again.stop_reason) ? cleanSprintPrompt(retryText) : null;
      if (line && !guardReply(line).ok) line = null;
    }
    if (!line) {
      res.status(502).json({ configured: true, error: 'The Consultant could not give a prompt right now.' });
      return;
    }
    res.json({ configured: true, prompt: line });
  } catch (err) {
    logError('tutor-sprint', err);
    res.status(502).json({ configured: true, error: 'The Consultant could not be reached right now.' });
  }
}));
