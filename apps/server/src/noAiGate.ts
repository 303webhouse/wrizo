import type { Request, Response, NextFunction } from 'express';

// THE "NO AI" SWITCH, the server's half (TUTOR-B; PANEL D6, Nick's yes Dec 1, 2:10 pm: "When it's on, no text of hers goes to any AI"). The switch is one preference fact, `noAi: { on, at }`,
// in users.prefs (prefs.ts: a new preference needs no server change and no new column). The model is reached from exactly two doors, both in tutor.ts: POST /tutor/chat and
// POST /tutor/sprint-prompt. This gate sits in front of them (index.ts mounts it before the Tutor's router): a signed-in writer whose record says on gets the EXISTING
// `{ configured: false }` answer (the shape the client already treats as "the AI is off", never a new error), the model is not called, and her notes on file are not read, because the
// route behind the gate never runs. It is a gate and not a line inside tutor.ts so the guarantee does not depend on what those routes later learn to do.
//
// CLOSED, NEVER OPEN: if her record cannot be read, the gate answers as if she had turned it on. A privacy switch that fails open would send her words exactly when something is wrong.
// Not signed in: passed on untouched, for requireAuth (inside the Tutor's router) to answer. Her notes' own routes and everything else are never gated: they send nothing to a model.
//
// The store is handed in (prefsRoutes.ts's sqlPrefsStore at the mount), so the check (scripts/harness/no-ai-server.mjs) runs this gate unchanged against an in-memory one.

/** The two doors to a model. Anything else a writer does reaches no AI. */
export const NO_AI_DOORS: readonly string[] = ['/tutor/chat', '/tutor/sprint-prompt'];

/** STUDIO's two doors (studio.ts; TUTOR-B, Dec 14): Find Places and What's Missing?. They exist only while studio.ts's STUDIO_ON is true, and the gate stands in front of them always, so the day they open they are already behind No AI. Kept apart from NO_AI_DOORS so the notice check that reads that list still reads the Tutor's two. */
export const STUDIO_DOORS: readonly string[] = ['/tutor/studio-find', '/tutor/studio-missing'];

/** THE CONTINUITY CHECK's door (continuity.ts; TRUST, Dec 23): it exists only while CONTINUITY_ON is true, and the gate stands in front of it always. */
export const CONTINUITY_DOORS: readonly string[] = ['/tutor/continuity'];

/** FROM MY NOTES' door (notesPreset.ts; TRUST, Dec 24): it exists only while NOTES_PRESET_ON is true, and the gate stands in front of it always. */
export const NOTES_DOORS: readonly string[] = ['/tutor/notes-preset'];

/** WHO'S MISSING?, WHAT WILL A READER ASK? and INTERVIEW (questions.ts; TUTOR-B, Dec 24): they exist only while questions.ts's QUESTIONS_ON is true, and the gate stands in front of them always. */
export const QUESTION_DOORS: readonly string[] = ['/tutor/who-missing', '/tutor/reader-asks', '/tutor/interview'];

/** The door a request path names, the way Express's own router reads it: case does not matter and one trailing slash makes no difference, so the gate must not either (Fable, Dec 1, 10:19 pm: "/tutor/chat/" reached the route past an exact compare). */
export const doorOf = (path: string): string => path.toLowerCase().replace(/\/+$/, '');

const isMap = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v);

/** Does her saved record say No AI is on? Only an explicit `on: true` does; a missing fact, `on: false` or any other shape means off. */
export function prefsSayNoAi(prefs: unknown): boolean {
  return isMap(prefs) && isMap(prefs.noAi) && prefs.noAi.on === true;
}

export interface NoAiStore {
  getPrefs(userId: string): Promise<unknown | null>;
}

export function makeNoAiGate(store: NoAiStore) {
  return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    if (req.method !== 'POST' || !(NO_AI_DOORS.includes(doorOf(req.path)) || STUDIO_DOORS.includes(doorOf(req.path)) || CONTINUITY_DOORS.includes(doorOf(req.path)) || NOTES_DOORS.includes(doorOf(req.path)) || QUESTION_DOORS.includes(doorOf(req.path)))) { next(); return; }
    const userId = req.session?.userId;
    if (!userId) { next(); return; }
    let said = true;   // closed until her record has been read
    try { said = prefsSayNoAi(await store.getPrefs(userId)); } catch { said = true; }
    if (said) { res.json({ configured: false }); return; }
    next();
  };
}
