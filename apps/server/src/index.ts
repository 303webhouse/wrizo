import express, { type Request, type Response, type NextFunction } from 'express';
import { join, resolve } from 'path';
import { env } from './env';
import { runMigrations } from './migrate';
import { sessionMiddleware } from './session';
import { authRouter, requireAuth } from './auth';
import { syncRouter, watchPurges } from './sync';
import { filesRouter, releaseOnPurge } from './fileRoutes';
import { railRouter } from './railRoutes';
import { prefsRouter, sqlPrefsStore } from './prefsRoutes';
import { makeNoAiGate } from './noAiGate';
import { accountRouter } from './accountRoutes';
import { resetRouter } from './resetRoutes';
import { contactRouter } from './contactRoutes';
import { startAccountPurge } from './accountPurgeJob';
import { alphaRouter } from './alphaRoutes';
import { totalsOutRouter } from './totalsOutRoutes';
import { staffActionsRouter } from './staffActions';
import { supportCopyRouter } from './supportCopies';
import { cardHeldRouter } from './cardHeldRoutes';
import { tutorNotesRouter } from './tutorNotesRoutes';
import { firstStepsRouter } from './firstStepsRoutes';
import { signerFromEnv, signerPublicRouter } from './signer';
import { signInFromEnv, signerSignInRouter } from './signerSignIn';
import { readDoorsFromEnv, readDoorsRouter } from './readDoors';
import { tutorRouter, setTutorCounter } from './tutor';
import { TUTOR_COUNT_ON, noteTutorCount } from './tutorCount';
import { makeStudioRouter, STUDIO_ON } from './studio';
import { makeContinuityRouter, CONTINUITY_ON } from './continuity';
import { makeQuestionsRouter, QUESTIONS_ON } from './questions';
import { makeNotesPresetRouter, NOTES_PRESET_ON } from './notesPreset';
import { pool } from './db';
import { signedInDayWatch } from './signedInDay';
import { dashDoorRouter } from './dashDoor';
import { buildWallAtBoot } from './dashWall';
import { startDashJob } from './dashJob';
import { logError } from './logSafe';
import { getServerBuild } from './build';

const distWeb = resolve(__dirname, '../../desktop/dist-web');

const app = express();
// ITEM 224, ROUND 2 — don't name the framework. A single, free header that
// tells nothing useful to a writer and one more thing an attacker doesn't
// have to guess.
app.disable('x-powered-by');

// Trust Railway's proxy so secure cookies and req.ip work behind it.
if (env.isProd) {
  app.set('trust proxy', 1);
}

// ITEM 224 — basic response headers, on every response. No CSP yet (its own
// measured ticket) — these four are each a single, uncontroversial default
// with no app behaviour to break:
//   - nosniff: the browser never second-guesses a response's declared
//     Content-Type (blocks a classic MIME-sniffing-to-script vector).
//   - X-Frame-Options: DENY — this app is never meant to render inside
//     another site's frame (no embed feature exists).
//   - Referrer-Policy: only the origin crosses a navigation to another
//     site; the full path (which can carry a page id) never leaks.
//   - Strict-Transport-Security: tells a browser that has already reached
//     this host over HTTPS to never try plain HTTP again. Set ONLY in
//     production — Railway terminates TLS; local dev is plain HTTP, and a
//     browser ignores HSTS on a non-HTTPS response anyway, so this is
//     belt-and-suspenders, not load-bearing, in dev.
app.use((_req: Request, res: Response, next: NextFunction) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  if (env.isProd) {
    res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  }
  next();
});

// ITEM 224, ROUND 2 — reject a state-changing request whose Origin isn't
// this app's own. The session cookie is already `sameSite: 'lax'`
// (session.ts), which blocks a cookie from riding a cross-site POST at
// all in a modern browser — this is a second, explicit line, for an older
// browser or any other path that first line doesn't cover. GET/HEAD/OPTIONS
// are exempt (nothing state-changing ever rides one in this app). An
// ABSENT Origin header fails OPEN — some legitimate same-origin requests
// and most non-browser clients never send one, and this app sets no CORS
// headers anywhere, so a cross-origin browser request already cannot read
// the response either way; a MISMATCHED Origin, which a forged cross-site
// request WILL carry, fails closed.
app.use((req: Request, res: Response, next: NextFunction) => {
  if (req.method === 'GET' || req.method === 'HEAD' || req.method === 'OPTIONS') { next(); return; }
  const origin = req.headers.origin;
  if (!origin) { next(); return; }
  const expected = `${req.protocol}://${req.get('host')}`;
  if (origin !== expected) {
    res.status(403).json({ error: 'Forbidden' });
    return;
  }
  next();
});

// ITEM 203 - the limit is a NUMBER the error handler can hand back, and the client mirrors it (store/sync.ts).
// 'bytes' parses '5mb' as 5 * 1024 * 1024 = 5,242,880 - the boundary measured on this very middleware.
const BODY_LIMIT = '5mb';
const BODY_LIMIT_BYTES = 5 * 1024 * 1024;
// ITEM 203 (P3) - /api/sync ALONE may carry more, so ONE record over 5 MiB (a dense ink page) can finally reach another
// device. Measured, not guessed (docs/evidence/item203/):
//   * the EDGE is not the ceiling - production carried bodies up to 64 MiB to Express (proxy-ceiling-probe);
//   * the COST is ~7x the body in peak server memory (parse-cost-probe: 25 MiB -> ~195 MiB), because express.json buffers,
//     JSON.parse builds the tree, and the handler stringifies `strokes` again for the database parameter. 16 MiB is ~117 MiB
//     for the one request - and the client sends a body that big only for a LONE fat record (everything else is chunked to ~1 MB).
// So the larger limit is scoped and modest, and it is only ever granted to someone who has AUTHENTICATED: the parser for
// this route runs AFTER requireAuth (below), so an anonymous request is answered 401 without the server buffering a byte
// of it. (Before this, ANY anonymous POST made the server buffer and parse up to 5 MiB before it was refused - the probe
// that measured the edge relied on the refusal happening earlier than that.) Every other route keeps 5 MiB, before auth, as ever.
const SYNC_BODY_LIMIT = '16mb';
const SYNC_BODY_LIMIT_BYTES = 16 * 1024 * 1024;
const smallJson = express.json({ limit: BODY_LIMIT });
app.use((req: Request, res: Response, next: NextFunction) => (req.path === '/api/sync' || req.path.startsWith('/api/read/') ? next() : smallJson(req, res, next)));

// Health check — no DB, no session, always cheap.
app.get('/healthz', (_req: Request, res: Response) => {
  // B10.1 - the served build rides along, so a deploy smoke can compare it with the stamped one without a session.
  const build = getServerBuild();
  res.status(200).json(build ? { ok: true, build } : { ok: true });
});

// TRUST S5: First Steps counts a visit before any account exists (FIRST_STEPS_ON). Mounted BEFORE the session middleware so no session or cookie touches it.
app.use('/api', firstStepsRouter());

// TRUST, the signer (signer.ts): the public key and the discovery page Read reads. Before the session, so no cookie touches them. They follow the SETTINGS, not the switch: Read checks a deleted-account
// event against this key (signerEvents.ts). Nothing without the settings.
app.use(signerPublicRouter(signerFromEnv(true)));

app.use(sessionMiddleware);
// TRUST, the signer's sign-in (signerSignIn.ts): Read's way in, /oauth/*. After the session (it asks who is signed in); nothing while SIGNER_ON is false.
app.use(signerSignInRouter(signInFromEnv(pool)));

// TRUST: the day last signed in, noted from outside the two routes; does nothing until SIGNED_IN_DAY_ON (signedInDay.ts)
app.use('/auth', signedInDayWatch(pool));
app.use('/auth', authRouter);
// TRUST T5: POST /auth/forgot and /auth/reset (password reset by email), public, each with its own limit.
app.use('/auth', resetRouter);
// TRUST T4: GET /auth/contact, public: the address the privacy notice and the terms tell writers to write to (the CONTACT_EMAIL setting).
app.use('/auth', contactRouter);
// TRUST, the doors (readDoors.ts): Wrizo's server calling Read for the signed-in writer. They parse their own bodies, after the sign-in check. Nothing while DOORS_ON is false.
app.use('/api/read', readDoorsRouter(readDoorsFromEnv(pool)));

// TRUST stage F: the owner's dashboard. No route at all until DASH_DOOR_ON is true and both of its Railway settings exist (dashDoor.ts); to anyone but the owner it is not there.
app.use('/api/owner', dashDoorRouter({ pool }));

// ITEM 203 (P3): authenticate FIRST, then read the larger body.
app.use('/api/sync', requireAuth, express.json({ limit: SYNC_BODY_LIMIT }));
app.use('/api', syncRouter);
// The reorg's rail, saved with the account (POLISH; Nick, Nov 18): GET/PUT /api/rail and /api/box-picture/:drawerId, each behind requireAuth.
app.use('/api', railRouter);
// The reorg's account preferences (Fable, Nov 19): GET/PUT /api/prefs, its own door and its own column, behind requireAuth.
app.use('/api', prefsRouter);
// TRUST T2 (Fable, Dec 1, 2:38 pm): GET /api/account/export, "Download everything", behind requireAuth. T3 adds its delete to the same router.
app.use('/api', accountRouter);
// The file store (INK; Nick, Nov 30): PUT/GET/DELETE /api/file/:id, each behind requireAuth. A Page or Project deleted for good takes the files it alone named.
app.use('/api', filesRouter);
watchPurges(releaseOnPurge);
// TRUST Q5 (the Alpha record): GET /api/alpha, POST /api/alpha/consent and /api/alpha/events, each behind requireAuth.
app.use('/api', alphaRouter);
// TRUST S7a: "Leave me out of the totals" (Q12): two routes for her own account, there only after the turn-on (TOTALS_OUT_ON in totalsOutRoutes.ts)
app.use('/api', totalsOutRouter());
// TRUST S7c: the list of what staff did on her account (Q14), her own rows only, there only after the turn-on (STAFF_LIST_ON in staffActions.ts)
app.use('/api', staffActionsRouter());
// TRUST S7d: "send this Page or Board to Wrizo" (Q15): one route, no route to read a copy back, there only after the turn-on (SUPPORT_COPY_ON in supportCopies.ts)
app.use('/api', supportCopyRouter());
// The phone companion's one question (MOBILE-B): GET /api/card-held/:id, yes or no for her own account, behind requireAuth.
app.use('/api', cardHeldRouter);
// The Tutor's notes on file (item 7): /api/tutor/notes, each behind requireAuth, mounted BEFORE tutorRouter so the chat's 10-a-minute model limit never throttles her own notes screen.
app.use('/api', tutorNotesRouter);
// THE "NO AI" SWITCH (TUTOR-B; PANEL D6): in front of the Tutor's two model doors, so a writer who has turned it on never reaches a model (noAiGate.ts).
const noAiGate = makeNoAiGate(sqlPrefsStore);
app.use('/api', noAiGate);
// TU1 S5 — the Tutor's one new route (POST /api/tutor/chat).
// TRUST S6a: the Tutor's daily count (two totals for the whole app, no account on either) is handed to the Tutor only at the turn-on.
if (TUTOR_COUNT_ON) setTutorCounter(noteTutorCount);
app.use('/api', tutorRouter);
// STUDIO's two routes (Find Places, What's Missing?): an EMPTY router while STUDIO_ON is false (studio.ts). Behind the same No AI gate, which already names both doors.
app.use('/api', makeStudioRouter({ on: STUDIO_ON }));
// THE CONTINUITY CHECK (TRUST, Dec 23): one door, an EMPTY router while CONTINUITY_ON is false (continuity.ts); behind the same No AI gate.
app.use('/api', makeContinuityRouter({ on: CONTINUITY_ON }));
// THE THREE THAT ONLY ASK (TUTOR-B, Dec 24): an EMPTY router while QUESTIONS_ON is false (questions.ts); behind the same No AI gate, which already names their doors.
app.use('/api', makeQuestionsRouter({ on: QUESTIONS_ON }));
// FROM MY NOTES (TRUST, Dec 24): one door, an EMPTY router while NOTES_PRESET_ON is false (notesPreset.ts), until Nick's yes on its two sentences; behind the same No AI gate.
app.use('/api', makeNotesPresetRouter({ on: NOTES_PRESET_ON }));

// Static app + SPA fallback. API/auth paths never fall through to index.html.
// (Express 5 rejects the bare '*' route pattern, so use a path-less middleware.)
//
// Caching: index.html MUST revalidate every load (no-cache) so a new deploy is
// picked up immediately — otherwise a stale index.html keeps pointing browsers
// at the previous content-hashed bundle. The /assets/* files are content-hashed
// (their name changes when the content does), so they're safe to cache forever.
app.use(express.static(distWeb, {
  setHeaders: (res: Response, filePath: string) => {
    if (filePath.endsWith('index.html')) {
      res.setHeader('Cache-Control', 'no-cache');
    } else if (/[\\/]assets[\\/]/.test(filePath)) {
      res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
    }
  },
}));
app.use((req: Request, res: Response) => {
  if (req.method !== 'GET' || req.path.startsWith('/api') || req.path.startsWith('/auth') || req.path === '/healthz') {
    res.status(404).json({ error: 'Not found' });
    return;
  }
  res.setHeader('Cache-Control', 'no-cache'); // SPA fallback also serves index.html
  res.sendFile(join(distWeb, 'index.html'));
});

// eslint-disable-next-line @typescript-eslint/no-unused-vars
app.use((err: unknown, req: Request, res: Response, _next: NextFunction) => {
  // ITEM 203 (P1) - THIS HANDLER USED TO DISCARD err.status AND ANSWER 500 FOR EVERYTHING. body-parser raises
  // PayloadTooLargeError (status 413, type 'entity.too.large') for an over-limit push, and a 413 is exactly what a
  // client needs to tell 'this push is too big' from 'the server is down'. It is honoured now, with the limit in the
  // body. Any OTHER client error the framework marks `expose` (malformed JSON is a 400) keeps its own status too,
  // instead of masquerading as a server fault; everything else is still a logged 500.
  const e = err as { status?: number; statusCode?: number; type?: string; expose?: boolean };
  const status = e.status ?? e.statusCode;
  if (status === 413 || e.type === 'entity.too.large') {
    // eslint-disable-next-line no-console
    console.error('[server] refused a request body over the limit (413)');
    // the limit that applied to THIS request: /api/sync's is larger than everyone else's
    res.status(413).json({ error: 'payload too large', limitBytes: req.path === '/api/sync' ? SYNC_BODY_LIMIT_BYTES : BODY_LIMIT_BYTES });
    return;
  }
  if (typeof status === 'number' && status >= 400 && status < 500 && e.expose) {
    res.status(status).json({ error: 'bad request' });
    return;
  }
  logError('server', err);
  res.status(500).json({ error: 'Internal server error' });
});

runMigrations()
  // TRUST, the dashboard (turn-on list C1): the wall is built after the migrations and before the app serves; a failure logs its code and the app still starts
  .then(() => buildWallAtBoot(pool))
  .then(() => {
    app.listen(env.port, () => {
      // eslint-disable-next-line no-console
      console.log(`Writer Studio server listening on :${env.port}`);
    });
    // TRUST T3: the daily purge of accounts deleted more than DELETE_GRACE_DAYS ago, started only after the migrations (it reads users.account_deleted_at)
    startAccountPurge();
    // TRUST, the dashboard (D3): the nightly totals
    startDashJob(pool);
  })
  .catch((err) => {
    logError('server-boot', err);
    process.exit(1);
  });
