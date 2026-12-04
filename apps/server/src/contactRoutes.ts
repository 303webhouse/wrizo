import { Router, type Request, type Response } from 'express';
import { env } from './env';
import { contactFromSetting, contactReply } from './contactAddress';

// TRUST T4: GET /auth/contact, public (the privacy notice and the terms are read signed out), answering { contact } and nothing else. It is mounted under /auth on purpose: every router under /api demands a sign-in. Cached for five minutes.
export const contactRouter = Router();

contactRouter.get('/contact', (_req: Request, res: Response) => {
  res.setHeader('Cache-Control', 'public, max-age=300');
  res.json(contactReply(contactFromSetting(env.contactEmail)));
});
