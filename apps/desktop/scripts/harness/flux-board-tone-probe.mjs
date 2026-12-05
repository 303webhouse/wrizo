// PROBE, never merge (Fable, Dec 5, 12:53 am: "The dark set (Cards dark, the Board's ground pale): one line, with a frame of main beside it: is it so on main, and is it meant?").
// A Flux Board with two Cards, shot with the page tone set the app's own way (window.wrizoThemePrefs.set), and then, for comparison, by writing data-page alone,
// which is how my first frames were made. Run (from apps/desktop): node scripts/harness/flux-board-tone-probe.mjs
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const FRAMES = path.join(process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite') : os.tmpdir(), 'board-tone');
fs.mkdirSync(FRAMES, { recursive: true });
let fails = 0, count = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'} ${name} :: ${JSON.stringify(got)}`); };

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const shot = async (name) => fs.writeFileSync(path.join(FRAMES, `${name}.png`), Buffer.from(await app.screenshot(), 'base64'));
  await app.emulateDpr(1, 1366, 768);
  await app.goto('/');
  await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','5'); null");
  await app.reload();
  await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && !!window.wrizoCreateProject && !!window.wrizoThemePrefs", { label: 'the seams', timeout: 20000 });
  await ev(`(() => { const W = window; const mill = W.wrizoCreateProject('The Mill');
    W.wrizoCreateJournalPage({ id: 'bt-board', text: 'Chapters', pageType: 'board', projectId: mill.id, origin: 'project', source: 'page', createdAt: '2026-04-02T00:00:00.000Z',
      boxes: [{ id: 'b1', kind: 'text', x: 0.05, y: 0.06, w: 0.2, h: 0.105, z: 1, text: 'First', seq: 1 }, { id: 'b2', kind: 'text', x: 0.4, y: 0.2, w: 0.2, h: 0.105, z: 1, text: 'Second', seq: 2 }] });
    W.wrizoFlushNow(); window.wrizoTheme.set('flux'); history.replaceState(null, '', '/?reorg=1#/page/bt-board'); return true; })()`);
  const open = async () => {
    await app.reload();
    await app.waitFor("!!document.querySelector('.board-canvas') && !!window.wrizoThemePrefs", { label: 'the Board', timeout: 20000 });
    await sleep(1500);
  };
  const read = () => ev("({ theme: document.documentElement.getAttribute('data-theme'), page: document.documentElement.getAttribute('data-page'), saved: window.wrizoThemePrefs.get().page, layer: !!document.querySelector('[data-flux3-layer]') })");
  await open();
  const first = await read();
  ok('DEFAULT the page tone a fresh Flux Board wears', first.theme === 'flux' && first.layer, first);
  for (const tone of ['dark', 'light']) {
    await ev(`window.wrizoThemePrefs.set({ page: '${tone}' }); null`);
    await open();
    const got = await read();
    ok(`SAVED the ${tone} page tone, set the app's own way`, got.theme === 'flux' && got.page === tone && got.saved === tone && got.layer, got);
    await shot(`saved-${tone}`);
  }
  // and the way my first frames set it: the attribute alone, over a saved light tone
  await ev("document.documentElement.setAttribute('data-page', 'dark'); null");
  await sleep(1200);
  const raw = await read();
  ok('ATTRIBUTE ONLY dark written on <html> over a saved light', raw.page === 'dark' && raw.saved === 'light', raw);
  await shot('attribute-only-dark');
});
console.log(`FLUX-BOARD-TONE-PROBE VERIFY: ${fails ? `FAIL - ${fails}/${count} failed` : `PASS (${count}/${count} checks)`}`);
process.exit(fails ? 1 : 0);
