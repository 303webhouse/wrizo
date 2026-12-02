import { Router, type Request, type Response } from 'express';
import { pool } from './db';
import { env } from './env';
import { rateLimit } from './rateLimit';
import { asyncHandler } from './asyncHandler';
import { hashPassword, MIN_PASSWORD_LENGTH } from './passwordHash';
import { resendSender } from './mailer';
import { requestReset, completeReset } from './passwordReset';

// TRUST T5 - PASSWORD RESET BY EMAIL, the two doors (the rules are passwordReset.ts's). Both are public: she cannot sign in. Mounted at /auth, each with its own limit on top of authRouter's.
//   POST /auth/forgot { email }          always 202 { ok: true }, before anything else happens, whether or not the address has an account, whether or not a mail service is set. Nothing about the account leaks, in the words or the timing.
//   POST /auth/reset { token, password } 204 and her old sign-ins end; or 400 with one plain line.
// The mail goes only when RESEND_API_KEY, MAIL_FROM and APP_BASE_URL are all set; the link's address is APP_BASE_URL and nothing from the request.
const send = env.resendApiKey && env.mailFrom ? resendSender({ apiKey: env.resendApiKey, from: env.mailFrom }) : null;

export const resetRouter = Router();

resetRouter.post('/forgot', rateLimit(10, 60_000), (req: Request, res: Response) => {
  res.status(202).json({ ok: true });
  if (!send || !env.appBaseUrl) return;
  void requestReset(pool, send, env.appBaseUrl, String(req.body?.email ?? ''))
    .catch((err: { code?: string } | null) => console.error(`password reset: could not finish (${err?.code ?? 'error'})`));
});

resetRouter.post('/reset', rateLimit(10, 60_000), asyncHandler(async (req: Request, res: Response) => {
  const result = await completeReset(pool, String(req.body?.token ?? ''), String(req.body?.password ?? ''), hashPassword);
  if (result === 'ok') { res.status(204).end(); return; }
  if (result === 'weak') { res.status(400).json({ error: `Password must be at least ${MIN_PASSWORD_LENGTH} characters` }); return; }
  res.status(400).json({ error: 'This link has expired or was already used.' });
}));
