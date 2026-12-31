// FIND OR DO'S DOORS, for the checks that used the top row's old Search panel (EXPORT; piece J, Dec 25). Not a check: it prints no verdict (a subfolder, as one-list/doors.mjs).
// The top row's Search (and Ctrl+K) opens the box, "Find or Do". The old panel (its field, its reaches, its Tags tab, its Replace line) opens now only from the box's "Find and Replace".
import { pressFindKey } from '../../find-door.mjs';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const byClick = (app) => (sel) => app.evalJs(`(() => { const b = document.querySelector(${JSON.stringify(sel)}); if (b) b.click(); return !!b; })()`);

/** Press the top row's Search and wait for the box. True when its field stands. `press` is the check's own way of pressing (a real press where it has one). */
export async function openBox(app, press = byClick(app)) {
  // SUCCESSOR (FIX; Nick, Dec 30, 7:14: the top row is the modes'; New Note, Export and Search left it). The old line, verbatim:
  //> await press('.reorg-top [data-top-search]');
  // SUCCESSOR (FIX; Nick, Dec 30, 10:52 pm: Search has no sign on either rail; it is Ctrl + K, and the first row behind the three dots). The old line, verbatim:
  //> await press('[data-rail-search]');
  await pressFindKey(app);
  // SUCCESSOR (FIX, Dec 31): after a second opening the box is drawn still holding the last word, and empties a moment later (a frame or so). A hand cannot type that fast; a check can, and then types onto the old word. So wait for the empty field. The old line, verbatim:
//> return app.waitFor("!!document.querySelector('[data-find-or-do] [data-find-q]')", { label: 'the box', timeout: 8000 }).then(() => true, () => false);
  return app.waitFor("document.querySelector('[data-find-or-do] [data-find-q]')?.value === ''", { label: 'the box', timeout: 8000 }).then(() => true, () => false);
}

/** Type into the box's field, as a hand does. */
export async function typeInBox(app, text) {
  await app.evalJs("document.querySelector('[data-find-q]')?.focus(); null");
  await app.cdp('Input.insertText', { text });
  await sleep(500);
}

/** Shut the box with Escape, from its field. */
export async function shutBox(app) {
  await app.evalJs("document.querySelector('[data-find-q]')?.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); null");
  await sleep(300);
}

/** The box's rows, each with its key and its words. */
export const boxRows = (app) => app.evalJs("[...document.querySelectorAll('[data-find-or-do] [data-find-row]')].map((r) => ({ key: r.getAttribute('data-find-row'), text: r.textContent.trim() }))");

/** The panel's Tags, by the box's own Tags line (Tags is a tool of the box: Fable, Dec 25, 5:13 am). */
export async function openTags(app, { press } = {}) {
  if (!(await openBox(app, press))) return false;
  const picked = await app.evalJs("(() => { const r = document.querySelector('[data-find-or-do] [data-find-row=\"tags\"]'); if (r) r.click(); return !!r; })()");
  if (!picked) return false;
  if (!(await app.waitFor("!!document.querySelector('[data-search-menu] [data-search-tags]')", { label: 'the panel on Tags', timeout: 8000 }).then(() => true, () => false))) return false;
  await sleep(300);
  return true;
}

/** The old panel, by the one door that opens it: the box, then "Find and Replace". `replace: false` shuts its replace line, so it is the plain search the top row opened before. */
export async function findAndReplace(app, { replace = true, press } = {}) {
  if (!(await openBox(app, press))) return false;
  await typeInBox(app, 'replace');
  const picked = await app.evalJs("(() => { const r = document.querySelector('[data-find-or-do] [data-find-row=\"replace\"]'); if (r) r.click(); return !!r; })()");
  if (!picked) return false;
  if (!(await app.waitFor("!!document.querySelector('[data-search-menu] [data-search-q]')", { label: 'the search panel', timeout: 8000 }).then(() => true, () => false))) return false;
  await sleep(300);
  if (!replace) { await app.evalJs("(() => { const t = document.querySelector('[data-search-menu] [data-replace-toggle]'); if (t && t.getAttribute('aria-expanded') === 'true') t.click(); return null; })()"); await sleep(300); }
  return true;
}
