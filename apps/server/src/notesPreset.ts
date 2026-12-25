import { Router, type Request, type Response } from 'express';
import { env } from './env';
import { requireAuth } from './auth';
import { rateLimit } from './rateLimit';
import { asyncHandler } from './asyncHandler';
import { logError } from './logSafe';
import { NOTES_DOORS } from './noAiGate';
import { consumeTutorBudget, consumeGlobalTutorBudget } from './tutor';
import { askModel, type StudioAsk } from './studio';
import { NOTES_MAX_TOKENS, NOTES_SYSTEM, notesMessage, readNotesBody, readRows } from './notesPresetDrops';

// A PRESET FROM HER NOTES, its one route: POST /api/tutor/notes-preset, a writer's own press and never ambient (TRUST; Fable, Dec 24, preset-from-notes-brief-dec24.md). The road the Continuity Check takes:
// behind requireAuth, behind the No AI gate (noAiGate.ts, mounted in front in index.ts), ten a minute, one unit of each of the Tutor's two daily budgets, the one model call of studio.ts, thinking off, no
// second try. WHAT GOES: exactly `{ notes }`, the words in that window, and nothing is read from the account. Nothing is stored here and nothing is logged but that a press failed.

/** THE SWITCH. false = the route does not exist. On since Nick's yes of Dec 24 on the notice's two sentences (part 4), in the same change as the notice's From My Notes paragraph. Not an environment value: a
 *  change is proposed, never shipped (AGENTS.md). */
export const NOTES_PRESET_ON = true;

export function makeNotesPresetRouter(opts: { on: boolean; ask?: StudioAsk }): Router {
  const router = Router();
  if (!opts.on) return router;
  const ask = opts.ask ?? askModel;
  router.use([...NOTES_DOORS], requireAuth);
  router.use([...NOTES_DOORS], rateLimit(10, 60_000, (req: Request) => req.session.userId!));

  router.post(NOTES_DOORS[0], asyncHandler(async (req: Request, res: Response) => {
    if (env.tutorDisabled || !env.tutorApiKey) { res.json({ configured: false }); return; }
    const body = readNotesBody(req.body);
    if (!body) { res.status(400).json({ error: 'Invalid From My Notes payload' }); return; }
    if (!consumeTutorBudget(req.session.userId!)) { res.status(429).json({ error: 'Daily Tutor limit reached — try again tomorrow.' }); return; }
    if (!consumeGlobalTutorBudget()) { res.status(429).json({ error: 'The Tutor has reached today\'s overall limit — try again tomorrow.' }); return; }
    try {
      const r = await ask(NOTES_SYSTEM, notesMessage(body), NOTES_MAX_TOKENS);
      const rows = r.stop === 'max_tokens' ? null : readRows(r.text, body.notes);
      if (!rows) { res.status(502).json({ configured: true, error: 'From My Notes could not be reached right now.' }); return; }
      res.json({ configured: true, rows });
    } catch (err) {
      logError('notes-preset', err);
      res.status(502).json({ configured: true, error: 'From My Notes could not be reached right now.' });
    }
  }));
  return router;
}
