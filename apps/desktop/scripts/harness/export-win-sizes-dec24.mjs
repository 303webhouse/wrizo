// EXPORT: "SOURCES" IN THE WINDOW AT THE SIZE OF "INCLUDE PLAN" AND "MARGINS" (Fable, Dec 24, 12:40 am; NOMAD's walk). A made Doc of two Sections, the window open, in each theme.
//   SZ1  Machina: the three words are one size
//   SZ2  Arbor: the same
//   SZ3  Flux: the same
//   SZ4  Nomad, by night and by day: the same
//   SZ5  a Section's name in the list is that size too, in each theme
//   SZ0  every page opened and every control was reached
// Run: node scripts/harness/export-win-sizes-dec24.mjs (from apps/desktop, after pnpm build:web)
import fs from 'node:fs';
import path from 'node:path';

Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');

const J = (v) => JSON.stringify(v);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const NAMES = ['SZ1', 'SZ2', 'SZ3', 'SZ4', 'SZ5', 'SZ0'];
const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : J(detail) });
const FRAMES = process.env.WS_FRAMES || (process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite', 'frames') : '');

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const until = (cond, label, timeout = 20000) => app.waitFor(cond, { label, timeout }).then(() => true, () => false);
  const shut = [];
  const frame = async (name) => { if (!FRAMES) return; const shot = await app.cdp('Page.captureScreenshot', { format: 'png' }); const data = shot.data ?? shot.result?.data; fs.mkdirSync(FRAMES, { recursive: true }); fs.writeFileSync(path.join(FRAMES, `${name}.png`), Buffer.from(data, 'base64')); };
  const fresh = async () => {
    await ev('window.__was = 1; null');
    await app.reload();
    return until("!window.__was && document.readyState === 'complete' && typeof window.wrizoCreateJournalPage === 'function' && !!localStorage.getItem('wz.owner')", 'a new document, signed in', 45000);
  };
  let n = 0;
  /** The sizes of the three words, in the window of a made Doc's Page in one theme and tone. */
  const sizes = async (theme, tone, shot) => {
    const tag = `${Date.now().toString(36)}-${++n}`;
    await app.emulateDpr(1, 2560, 1250);
    await ev("location.hash = '#/'; null"); await sleep(400);
    await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','5'); localStorage.setItem('wrizo-theme-preview','1'); localStorage.setItem('wrizo-theme', ${J(theme)}); localStorage.setItem('wrizo-theme-prefs', JSON.stringify({ voice: 'serif', page: ${J(tone)}, fade: 'on' })); null`);
    await fresh();
    const ids = [`sz-${tag}-a`, `sz-${tag}-b`];
    await ev(`(() => { const W = window, ids = ${J(ids)}; const p = W.wrizoCreateProject('Tidebreak');
      ids.forEach((id, k) => { W.wrizoCreateJournalPage({ id, text: 'The tide had gone out.', projectId: p.id, origin: 'project', source: 'page', orderIndex: k, createdAt: '2026-04-01T00:00:0' + k + '.000Z' }); W.wrizoPatchEntry(id, { pageSettings: { name: k ? 'Crossing' : 'Harbour', level: 0 } }); });
      W.wrizoFlushNow(); return null; })()`);
    await ev(`localStorage.setItem('wrizo-mode-page-${ids[0]}', 'drafting'); history.replaceState(null, '', '/?reorg=1#/page/${ids[0]}'); null`);
    await fresh();
    if (!(await until(`document.documentElement.getAttribute('data-theme') === ${J(theme)} && !!document.querySelector('.forward-only-editor') && !document.querySelector('.wz-splash')`, 'the page', 60000))) shut.push(`${theme}:${tone}:page`);
    await ev(`document.documentElement.setAttribute('data-room', ${J(tone)}); null`);
    await sleep(1200);
    await app.keyCombo('e', { shift: true }); await sleep(900);
    if (!(await until("!!document.querySelector('[data-export-window] [data-export-choose]') && !!document.querySelector('[data-export-window] [data-export-setup] .wz-page-setup-label')", 'the window', 10000))) shut.push(`${theme}:${tone}:window`);
    const got = await ev(`(() => { const w = document.querySelector('[data-export-window]'); if (!w) return null; const px = (e) => (e ? getComputedStyle(e).fontSize : null);
      const src = w.querySelector('[data-export-choose]')?.closest('.wz-export-row')?.querySelector(':scope > span:first-child');
      const plan = w.querySelector('[data-export-plan] .wz-page-setup-label');
      const margins = [...w.querySelectorAll('[data-export-setup] .wz-page-setup-label')].find((e) => /margins/i.test(e.textContent));
      const name = w.querySelector('[data-export-part] > span');
      return { sources: px(src), plan: px(plan), margins: px(margins), name: px(name), words: [src?.textContent, plan?.textContent, margins?.textContent, name?.textContent] }; })()`);
    if (shot) await frame(shot);
    for (const t of ['keyDown', 'keyUp']) await app.cdp('Input.dispatchKeyEvent', { type: t, key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 });
    await sleep(500);
    return got;
  };
  const one = (g) => !!g && !!g.sources && g.sources === g.plan && g.plan === g.margins;
  const named = [];

  for (const [name, theme, label] of [['SZ1', 'machina', 'Machina'], ['SZ2', 'plateau', 'Arbor'], ['SZ3', 'flux', 'Flux']]) {
    const g = await sizes(theme, 'dark', `export-sizes-${theme}-2560`);
    named.push({ theme, g });
    ok(`${name} ${label}: "Sources" is the size of "Include Plan" and "Margins"`, one(g), g);
  }
  const night = await sizes('nomad', 'dark', 'export-sizes-nomad-night-2560');
  const day = await sizes('nomad', 'light', 'export-sizes-nomad-day-2560');
  ok('SZ4 Nomad, by night and by day: "Sources" is the size of "Include Plan" and "Margins"', one(night) && one(day), { night, day });
  named.push({ theme: 'nomad night', g: night }, { theme: 'nomad day', g: day });
  ok('SZ5 a Section\'s name in the list is that size too, in each theme', named.length === 5 && named.every(({ g }) => !!g && !!g.name && g.name === g.plan), named.map(({ theme, g }) => ({ theme, name: g?.name, plan: g?.plan })));
  ok('SZ0 every page opened and every control was reached', shut.length === 0, { shut });
});

for (const name of NAMES) {
  const c = checks.find((x) => x.name.startsWith(name + ' '));
  if (!c) console.log(`FAIL  ${name} never ran`);
  else console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  [${c.detail.slice(0, 900)}]`}`);
}
const failed = NAMES.filter((n) => !checks.some((c) => c.name.startsWith(n + ' ') && c.pass));
console.log(failed.length ? `\nEXPORT-WIN-SIZES-DEC24 VERIFY: FAIL - ${failed.length}/${NAMES.length} failed` : `\nEXPORT-WIN-SIZES-DEC24 VERIFY: PASS (${NAMES.length} checks)`);
process.exit(failed.length ? 1 : 0);
