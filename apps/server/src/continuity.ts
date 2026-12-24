import { Router, type Request, type Response } from 'express';
import { env } from './env';
import { requireAuth } from './auth';
import { rateLimit } from './rateLimit';
import { asyncHandler } from './asyncHandler';
import { logError } from './logSafe';
import { CONTINUITY_DOORS } from './noAiGate';
import { consumeTutorBudget, consumeGlobalTutorBudget } from './tutor';
import { askModel, type StudioAsk } from './studio';
import { CONTINUITY_MAX_TOKENS, CONTINUITY_SYSTEM, continuityMessage, readContinuityBody, readPairs } from './continuityDrops';

// CONTINUITY CHECK, its one route: POST /api/tutor/continuity, a writer's own press and never ambient (TRUST; Fable, Dec 23, part 2). It takes the road What's Missing? takes (studio.ts): behind requireAuth and the
// No AI gate (noAiGate.ts, mounted in front in index.ts), ten a minute, the Tutor's two daily budgets (one press, one unit), the one model call of studio.ts, thinking off, no second try.
// WHAT GOES: exactly `{ page: [{id,text}], cards: [string] }`, nothing else, and nothing is read from the account. Nothing is stored here: the reply is guarded (continuityDrops.ts) and the request is gone when the
// response is sent.

/** THE SWITCH. false = the route does not exist. It turns on in the same change as the notice's Continuity Check paragraph and its new date, when the screen is there to press. Not an environment value: a config
 *  change is proposed, never shipped (AGENTS.md). */
export const CONTINUITY_ON = false;

export function makeContinuityRouter(opts: { on: boolean; ask?: StudioAsk }): Router {
  const router = Router();
  if (!opts.on) return router;
  const ask = opts.ask ?? askModel;
  router.use([...CONTINUITY_DOORS], requireAuth);
  router.use([...CONTINUITY_DOORS], rateLimit(10, 60_000, (req: Request) => req.session.userId!));

  router.post(CONTINUITY_DOORS[0], asyncHandler(async (req: Request, res: Response) => {
    if (env.tutorDisabled || !env.tutorApiKey) { res.json({ configured: false }); return; }
    const body = readContinuityBody(req.body);
    if (!body) { res.status(400).json({ error: 'Invalid Continuity Check payload' }); return; }
    if (!consumeTutorBudget(req.session.userId!)) { res.status(429).json({ error: 'Daily Tutor limit reached — try again tomorrow.' }); return; }
    if (!consumeGlobalTutorBudget()) { res.status(429).json({ error: 'The Tutor has reached today\'s overall limit — try again tomorrow.' }); return; }
    try {
      const r = await ask(CONTINUITY_SYSTEM, continuityMessage(body), CONTINUITY_MAX_TOKENS);
      const pairs = r.stop === 'max_tokens' ? null : readPairs(r.text, body);
      if (!pairs) { res.status(502).json({ configured: true, error: 'The Continuity Check could not be reached right now.' }); return; }
      res.json({ configured: true, pairs });
    } catch (err) {
      logError('continuity', err);
      res.status(502).json({ configured: true, error: 'The Continuity Check could not be reached right now.' });
    }
  }));
  return router;
}
