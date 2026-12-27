// THE PLAN'S HEAD IN A NARROW MENU (EXPORT, Dec 25; an L120 red found it). A script's right menu on a laptop is 209 px. The word and the Plan's small tools stood on one line that did not wrap: the × lay on
// the split mark and Presets was cut by the menu's edge. The head wraps now. Every tool stands whole in the menu, none under the ×, and a press on Presets opens the list; at 2560 it is one line, as before.
//
//   node apps/desktop/scripts/harness/export-plan-head-dec25.mjs     (the hosted harness)
import fs from 'node:fs';
import path from 'node:path';

Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const { oldSign } = await import('../menu-at.mjs');

const J = (v) => JSON.stringify(v);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const NAMES = ['PH1', 'PH2', 'PH3', 'PH4', 'PH5', 'PH6', 'PH0'];
const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : J(detail) });
const FRAMES = process.env.WS_FRAMES || (process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite', 'frames') : '');
const S1 = [['scene', 'INT. HARBOUR OFFICE - NIGHT'], ['action', 'Mara counts the hulls.'], ['scene', 'EXT. QUAY - DAWN'], ['action', 'Jory comes along the quay.']];
const docOf = (id, rows) => {
  const scenes = [];
  rows.forEach(([t, text], i) => { const el = { id: `${id}-${i}`, t, text }; if (t === 'scene' || !scenes.length) scenes.push({ id: el.id, heading: el, body: [] }); else scenes[scenes.length - 1].body.push(el); });
  return { v: 1, scenes };
};

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const until = (cond, label, timeout = 20000) => app.waitFor(cond, { label, timeout }).then(() => true, () => false);
  const unreached = [];
  const at = (sel) => ev(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return null; const r = e.getBoundingClientRect(); if (!r.width) return null; const x = Math.round(r.left + r.width / 2), y = Math.round(r.top + r.height / 2); const h = document.elementFromPoint(x, y); return h && (e === h || e.contains(h)) ? { x, y } : null; })()`);
  const press = async (sel, wait = 600) => { { const by = await oldSign(app, sel); if (by !== null) return by; }   /* NOMAD, Dec 26: Nomad's one floating sign (scripts/menu-at.mjs) */ const p = await at(sel); if (!p) { unreached.push(sel); return false; } await app.mouseMove(p.x, p.y); await sleep(350); await app.mouseDown(p.x, p.y); await app.mouseUp(p.x, p.y); await sleep(wait); return true; };
  const frame = async (name) => { if (!FRAMES) return; const shot = await app.cdp('Page.captureScreenshot', { format: 'png' }); const data = shot.data ?? shot.result?.data; fs.mkdirSync(FRAMES, { recursive: true }); fs.writeFileSync(path.join(FRAMES, `${name}.png`), Buffer.from(data, 'base64')); };
  const planTab = async () => {
    if (await ev("document.querySelector('.wz-tutor-panel')?.getAttribute('data-open') !== 'true'")) await press('.wz-tutor-grip', 900);
    if (await ev("document.querySelector('#wz-tutor-tab-plan')?.getAttribute('aria-selected') !== 'true'")) await press('#wz-tutor-tab-plan', 900);   // a press on the open menu's own tab shuts it
  };
  // the head as drawn: the menu, the word, the ×, and each tool, with whether a press at its middle lands on it
  const head = () => ev(`(() => { const panel = document.querySelector('.wz-tutor-panel'), x = document.querySelector('.wz-tutor-grip[aria-expanded="true"]'), word = panel && panel.querySelector('.wz-pgedge-head .wz-pgedge-word'), tools = [...document.querySelectorAll('#wz-tutor-tools .wz-plan-headtools :is(.wz-plan-icon, [data-plan-presets])')];
    const box = (e) => { if (!e) return null; const r = e.getBoundingClientRect(); return { l: Math.round(r.left), t: Math.round(r.top), r: Math.round(r.right), b: Math.round(r.bottom) }; };
    const hits = (e) => { const r = e.getBoundingClientRect(); const h = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return !!h && (e === h || e.contains(h)); };
    return { vw: innerWidth, menu: box(panel), x: box(x), word: box(word), tools: tools.map((e) => ({ is: e.hasAttribute('data-plan-presets') ? 'presets' : ['full', 'split', 'walk', 'new'].find((k) => e.hasAttribute('data-plan-' + k)) || '?', box: box(e), hit: e.disabled || hits(e) })) }; })()`);
  const over = (a, b) => !!a && !!b && a.l < b.r - 1 && b.l < a.r - 1 && a.t < b.b - 1 && b.t < a.b - 1;
  // Feedback's head (Fable, Dec 25, 10:06: its word touched the voice button at 209 wide): whole, under no ×, and clear of the word by 6 where they share a line
  const clear = (h) => !!h && !!h.menu && !!h.word && h.tools.length > 0 && h.tools.every((t) => t.box.l >= h.menu.l && t.box.r <= Math.min(h.menu.r, h.vw) && !over(t.box, h.x) && !over(t.box, h.word) && t.hit
    && (t.box.t >= h.word.b - 1 || t.box.b <= h.word.t + 1 || t.box.l >= h.word.r + 6 || t.box.r <= h.word.l - 6));
  const feedbackHead = () => ev(`(() => { const panel = document.querySelector('.wz-tutor-panel'), x = document.querySelector('.wz-tutor-grip[aria-expanded="true"]'), word = panel && panel.querySelector('.wz-pgedge-head .wz-pgedge-word'), tools = [...document.querySelectorAll('#wz-tutor-tools button')].filter((e) => e.getClientRects().length > 0 && getComputedStyle(e).visibility !== 'hidden');
    const box = (e) => { if (!e) return null; const r = e.getBoundingClientRect(); return { l: Math.round(r.left), t: Math.round(r.top), r: Math.round(r.right), b: Math.round(r.bottom) }; };
    const range = word && document.createRange(); if (range) range.selectNodeContents(word);
    const hits = (e) => { const r = e.getBoundingClientRect(); const h = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return !!h && (e === h || e.contains(h)); };
    return { vw: innerWidth, menu: box(panel), x: box(x), word: box(range || null), tools: tools.map((e) => ({ is: e.getAttribute('aria-label') || e.textContent.trim(), box: box(e), hit: e.disabled || hits(e) })) }; })()`);
  const whole = (h, want) => !!h && !!h.menu && !!h.x && h.tools.length >= want.length && want.every((k) => h.tools.some((t) => t.is === k))
    && h.tools.every((t) => t.box.l >= h.menu.l && t.box.r <= Math.min(h.menu.r, h.vw) && !over(t.box, h.x) && !over(t.box, h.word) && t.hit);

  const fresh = async () => {
    await ev('window.__was = 1; null');
    await app.reload();
    return until("!window.__was && document.readyState === 'complete' && typeof window.wrizoCreateJournalPage === 'function' && !!localStorage.getItem('wz.owner')", 'a new document, signed in', 45000);
  };
  let n = 0;
  const open = async ({ theme = 'machina', width = 1366, height = 768, prose = false } = {}) => {
    const tag = `${Date.now().toString(36)}-${++n}`;
    await app.emulateDpr(1, width, height);
    await ev("location.hash = '#/'; null"); await sleep(400);
    await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','5'); localStorage.setItem('wrizo-theme-prefs', ${J(J({ voice: 'serif', page: 'dark', fade: 'on' }))}); localStorage.setItem('wrizo-theme', ${J(theme)}); null`);
    await fresh();
    const id = `ph-${tag}`;
    await ev(`(() => { const W = window; const p = W.wrizoCreateProject('The Ninth Boat ${tag}');
      W.wrizoCreateJournalPage({ id: ${J(id)}, text: ${J(S1.map((x) => x[1]).join('\n\n'))}, ${prose ? '' : "pageType: 'script', "}projectId: p.id, origin: 'project', source: 'page', orderIndex: 0 }); ${prose ? '' : `W.wrizoPatchEntry(${J(id)}, { script: ${J(docOf(id, S1))} });`}
      W.wrizoFlushNow(); return null; })()`);
    await ev(`history.replaceState(null, '', '/?reorg=1#/page/${id}'); null`);
    await fresh();
    const there = await until(`!!document.querySelector(${J(prose ? '.forward-only-editor' : '.script-sheet .script-el')}) && !!document.querySelector('.wz-tutor-grip') && !document.querySelector('.wz-splash')`, 'the page', 60000);
    if (!there) unreached.push(`${theme} ${width}: the page`);
    await sleep(1500);
    await ev(`window.wrizoTheme?.set(${J(theme)}); null`); await sleep(400);
  };

  const THEMES = ['machina', 'plateau', 'flux', 'nomad'];
  const empty = [], opened = [], full = [], feedback = [];
  for (const theme of THEMES) {
    await open({ theme });
    await planTab();
    const h0 = await head();
    await frame(`plan-head-${theme}-1366-empty`);
    empty.push({ theme, pass: whole(h0, ['full', 'split', 'presets']), h: h0 });
    const pressed = await press('#wz-tutor-tools [data-plan-presets]', 700);
    const listed = await ev("!!document.querySelector('.wz-tutor-panel [data-plan-preset=\"three\"]')");
    if (listed) await frame(`plan-head-${theme}-1366-list`);
    if (listed) await press('.wz-tutor-panel [data-plan-preset="three"]', 1500);
    const rows = await ev("document.querySelectorAll('[data-back-plan] [data-plan-row]').length");
    opened.push({ theme, pass: pressed && listed && rows > 5, pressed, listed, rows });
    const h1 = await head();
    await frame(`plan-head-${theme}-1366-rows`);
    full.push({ theme, pass: rows > 5 && whole(h1, ['full', 'split', 'new', 'presets']), h: h1 });
    await press('#wz-tutor-tab-tutor', 900);
    const f = await feedbackHead();
    await frame(`plan-head-${theme}-1366-feedback`);
    feedback.push({ theme, pass: clear(f), h: f });
  }
  await open({ theme: 'machina', width: 2560, height: 1250 });
  await planTab();
  const wide = await head();
  await frame('plan-head-machina-2560');
  // one line at 2560: the tools' middles within 8 px of the word's
  const mid = (b) => (b.t + b.b) / 2;
  const oneLine = !!wide && !!wide.word && wide.tools.length >= 3 && wide.tools.every((t) => Math.abs(mid(t.box) - mid(wide.word)) <= 8 && t.box.r <= wide.menu.r && !over(t.box, wide.x));

  // a prose Page's menu on the same laptop is 320: its head stays one line, as it was
  await open({ theme: 'machina', prose: true });
  await planTab();
  const prose = await head();
  await frame('plan-head-machina-1366-prose');
  const proseLine = !!prose && !!prose.word && !!prose.menu && prose.menu.r - prose.menu.l >= 300 && prose.tools.length >= 2 && prose.tools.every((t) => Math.abs(mid(t.box) - mid(prose.word)) <= 8 && t.box.r <= prose.menu.r && !over(t.box, prose.x) && t.hit);

  const all = THEMES.length;
  ok('PH1 a script on a laptop, in the four looks: every tool in the Plan\'s head stands whole in the menu, none under the × or on the word', empty.length === all && empty.every((e) => e.pass), empty.filter((e) => !e.pass).slice(0, 2));
  ok('PH2 a press on the head\'s Presets opens the list there, and Three-Act makes its rows', opened.length === all && opened.every((e) => e.pass), opened);
  ok('PH3 with a Plan on the Page, the head\'s tools (the walk and + with them) stand whole too', full.length === all && full.every((e) => e.pass), full.filter((e) => !e.pass).slice(0, 2));
  ok('PH4 at 2560 the head is one line, as it was', oneLine, wide);
  ok('PH5 Feedback\'s head there: its button stands whole, under no × and clear of the word', feedback.length === all && feedback.every((e) => e.pass), feedback.filter((e) => !e.pass).slice(0, 2));
  ok('PH6 a prose Page on the same laptop keeps its head on one line', proseLine, prose);
  ok('PH0 every page opened and every control was reached by a real pointer', unreached.length === 0, { unreached: unreached.slice(0, 8) });
}, { label: 'export-plan-head' });

const failed = checks.filter((c) => !c.pass);
for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}  [${c.detail}]`);
const missing = NAMES.filter((k) => !checks.some((c) => c.name.startsWith(`${k} `)));
console.log(`EXPORT-PLAN-HEAD-DEC25 VERIFY: ${failed.length || missing.length ? `FAIL - ${failed.length}/${checks.length} failed${missing.length ? `, not reached: ${missing.join(' ')}` : ''}` : `PASS (${checks.length} checks)`}`);
process.exit(failed.length || missing.length ? 1 : 0);
