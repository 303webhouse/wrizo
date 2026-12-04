import { Router, type Request, type Response } from 'express';
import { pool } from './db';
import { env } from './env';
import { requireAuth } from './auth';
import { asyncHandler } from './asyncHandler';
import { rateLimit } from './rateLimit';
import { alphaAnswer, alphaEnded, alphaNoteDoors, alphaState } from './alphaRecord';

// TRUST Q5 - the Alpha record's three routes (the rules are alphaRecord.ts's), each for the signed-in writer's own account only.
//   GET  /api/alpha           { invited, asked, on }
//   POST /api/alpha/consent   { yes: true | false }
//   POST /api/alpha/events    { doors: [..] }   always answers 204: whether anything was kept is not the browser's business
// The two writes share one limit of 20 a minute for each account.
const limit = rateLimit(20, 60_000, (req: Request) => String(req.session.userId));
const ended = () => alphaEnded(env.alphaEndsOn);

export const alphaRouter = Router();

alphaRouter.get('/alpha', requireAuth, asyncHandler(async (req: Request, res: Response) => {
  res.setHeader('Cache-Control', 'no-store');
  res.json(await alphaState(pool, req.session.userId as string, ended()));
}));

alphaRouter.post('/alpha/consent', requireAuth, limit, asyncHandler(async (req: Request, res: Response) => {
  if (typeof req.body?.yes !== 'boolean') {
    res.status(400).json({ error: 'bad request' });
    return;
  }
  await alphaAnswer(pool, req.session.userId as string, req.body.yes, ended());
  res.json(await alphaState(pool, req.session.userId as string, ended()));
}));

alphaRouter.post('/alpha/events', requireAuth, limit, asyncHandler(async (req: Request, res: Response) => {
  await alphaNoteDoors(pool, req.session.userId as string, req.body?.doors, ended());
  res.status(204).end();
}));
