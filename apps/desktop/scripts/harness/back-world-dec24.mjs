// THE BACK MENU SAYS WHAT COMES FROM HER WORLD TOO (SCRIPT, tip 7; Fable, Dec 24, 2:12 am: "the half EXPORT left out"). Its Before You Export tab says the window's line, in the window's words and by the same
// reading (exportWorld.ts), with the same presses. The fixture is the window's own walk (export-win-world-dec24.mjs).
//   B1  the line, each count a press, and no "nothing to look at" beside it
//   B2  "3 People" leaves Publish and opens the Characters Section with What Shows
//   B3  "2 Events" goes to the Timeline Section and its tools
//   B4  on the Section itself, the left menu shut on Text, the press opens the Sections tab there
//   B5  "1 Card Has Changed" goes to the Section that holds the Card
//   B6  a Section ticked out takes its count with it
//   B7  in every room the line stands and its green words read at 4.5 to 1
// Run: node scripts/harness/back-world-dec24.mjs (from apps/desktop; a box turn, or Actions)
import fs from 'node:fs';
import path from 'node:path';

Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');

const J = (v) => JSON.stringify(v);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const NAMES = ['B1', 'B2', 'B3', 'B4', 'B5', 'B6', 'B7', 'B0'];
const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : J(detail) });
const FRAMES = process.env.WS_FRAMES || (process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite', 'frames') : '');
const AT = '2026-12-24T01:00:00.000Z';
const person = (id, i, text) => ({ id, kind: 'text', x: 40, y: 40 + i * 120, w: 240, h: 100, z: i + 1, cardKind: 'person', text });
const event = (id, i, text) => ({ id, kind: 'text', x: 40 + i * 260, y: 40, w: 240, h: 100, z: i + 1, cardKind: 'event', text });
const PEOPLE = [person('maren', 0, 'Maren\nHarbourmaster of Varn. She poisoned the well.'), person('jory', 1, 'Jory'), person('hesper', 2, 'Hesper'), person('ivo', 3, 'Ivo')];
const EVENTS = [event('flood', 0, 'The flood'), event('hook', 1, 'The hook is moved'), event('row', 2, 'Hesper rows out')];
const inIt = (line, v) => ({ who: { in: true, at: AT }, held: { line: { mine: line, at: AT } }, place: { v, at: AT } });
const CAST = { kind: 'characters', board: { id: 'ppl', at: AT }, cards: { maren: { show: { line: { on: true, at: AT } }, held: { line: { mine: 'Harbourmaster of Varn.', at: AT } } } } };
const TIMES = { kind: 'timeline', board: { id: 'times', at: AT }, cards: { flood: inIt('The flood', 0), hook: inIt('The hook is moved', 1) } };
// SUCCESSOR (FIX, Jan 1: L137 calls a Card a Note). The old line:
//> const LINE = 'From Your World: 3 People, 2 Events. 1 Card Has Changed.';
const LINE = 'From Your World: 3 People, 2 Events. 1 Note Has Changed.';

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const until = (cond, label, timeout = 20000) => app.waitFor(cond, { label, timeout }).then(() => true, () => false);
  const unreached = [];
  const at = (sel) => ev(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return null; e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(); return r.width ? { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) } : null; })()`);
  const press = async (sel, wait = 700) => { const p = await at(sel); if (!p) { unreached.push(sel); return false; } await app.mouseMove(p.x, p.y); await app.mouseDown(p.x, p.y); await app.mouseUp(p.x, p.y); await sleep(wait); return true; };
  const frame = async (name) => { if (!FRAMES) return; const shot = await app.cdp('Page.captureScreenshot', { format: 'png' }); const data = shot.data ?? shot.result?.data; fs.mkdirSync(FRAMES, { recursive: true }); fs.writeFileSync(path.join(FRAMES, `${name}.png`), Buffer.from(data, 'base64')); };
  const fresh = async () => {
    await ev('window.__was = 1; null');
    await app.reload();
    return until("!window.__was && document.readyState === 'complete' && typeof window.wrizoCreateJournalPage === 'function' && !!localStorage.getItem('wz.owner')", 'a new document, signed in', 45000);
  };
  const goto = async (id) => {
    await ev(`localStorage.setItem('wrizo-mode-page-${id}', 'drafting'); location.hash = '#/page/${id}'; null`);
    if (!(await until(`location.hash.includes(${J('/page/' + id)}) && !!document.querySelector('.wz-sliver') && !document.querySelector('.wz-splash')`, 'the page', 60000))) unreached.push(`page ${id}`);
    await sleep(1200);
  };
  const open = async () => {
    if (!(await ev("!!document.querySelector('[data-export-window]')"))) { await app.keyCombo('e', { shift: true }); await sleep(900); }
    if (!(await until("!!document.querySelector('[data-export-window] [data-export-before]')", 'the window', 10000))) unreached.push('window');
  };
  const click = async (sel, wait = 700) => { const hit = await ev(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return false; e.click(); return true; })()`); await sleep(wait); if (!hit) unreached.push(sel); return hit; };
  const PUBLISH = '.reorg-top .desk-mode-strip [data-mode-key="publish"]';
  // Publish up, the Back menu open on Before You Export (its own tab in Machina; folded into the Tutor's tab in Arbor and Flux)
  const back = async () => {
    // Nomad folds its mode strip: her pointer on the mode that is on opens it (as the themes walk does)
    if (await ev("document.documentElement.hasAttribute('data-nomad-folds')")) { const p = await at('.reorg-top .desk-mode-strip .desk-mode-tab[aria-selected="true"]'); if (p) { await app.mouseMove(p.x, p.y); await sleep(600); } }
    if (!(await ev("!!document.querySelector('[data-reorg-pub]')"))) await press(PUBLISH, 900);
    if (!(await ev("document.querySelector('.wz-tutor-panel')?.getAttribute('data-open') === 'true'"))) await click('.wz-tutor-grip', 800);
    for (const tab of ['export', 'tutor']) if (!(await ev("!!document.querySelector('[data-back-export]')"))) await ev(`document.getElementById('wz-tutor-tab-${tab}')?.click(); null`), await sleep(600);
    if (!(await until("!!document.querySelector('[data-back-export]')", 'Before You Export', 8000))) unreached.push('back menu');
  };
  const line = () => ev("(() => { const l = document.querySelector('[data-back-export] [data-bx-note=\"world\"]'); return l ? l.textContent.replace(/\\s+/g, ' ').trim() : null; })()");
  // the Section she lands on, and what its Sections tab shows
  const there = () => ev("(() => { const s = document.querySelector('.wz-sliver'); const w = s?.querySelector('[data-what-shows]'); return { hash: location.hash, publish: !!document.querySelector('[data-reorg-pub]'), open: s?.getAttribute('data-open') === 'true', title: w?.querySelector('.wz-shows-title')?.textContent ?? null, timeline: !!w?.hasAttribute('data-timeline-shows') }; })()");
  const goes = async (count, id) => {
    await press(`[data-back-export] [data-bx-world="${count}"]`, 300);
    await until(`location.hash.includes(${J('/page/' + id)}) && !!document.querySelector('.wz-sliver [data-what-shows]')`, `the ${count} press`, 12000);
    await sleep(600);
    return there();
  };
  // a tick is the publishing view's own (publishPick.ts): taken off in the window, then the window shut
  const untick = async (id) => { await app.keyCombo('e', { shift: true }); await sleep(900); await press(`[data-export-window] [data-export-part="${id}"] input`); await click('[data-export-close]', 500); };

  await app.emulateDpr(1, 2560, 1250);
  await ev("location.hash = '#/'; null"); await sleep(400);
  await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); null");
  await fresh();
  await ev(`(() => { const W = window; const p = W.wrizoCreateProject('Draft One'); const pid = p.id ?? p;
    const mk = (row, i) => W.wrizoCreateJournalPage({ createdAt: '2026-04-01T00:00:0' + i + '.000Z', origin: 'project', source: 'page', projectId: pid, ...row });
    mk({ id: 'cast', text: '', orderIndex: 0, pageType: 'manuscript' }, 0);
    mk({ id: 'ch-1', text: 'The water was in the kitchen. Maren found the tide book. "Move the hook," said Jory.', orderIndex: 1, pageType: 'manuscript' }, 1);
    mk({ id: 'ch-2', text: 'Hesper rowed him out before the bell.', orderIndex: 2, pageType: 'manuscript' }, 2);
    mk({ id: 'tl', text: '', orderIndex: 3, pageType: 'manuscript' }, 3);
    mk({ id: 'ppl', pageType: 'board', text: 'People', boxes: ${J(PEOPLE)} }, 4);
    mk({ id: 'times', pageType: 'board', text: 'Timeline', boxes: ${J(EVENTS)} }, 5);
    W.wrizoPatchEntry('cast', { orderIndex: 0, pageSettings: { name: 'Characters', builds: ${J(CAST)} } });
    W.wrizoPatchEntry('ch-1', { orderIndex: 1, pageSettings: { name: 'The Ninth Berth' } }); W.wrizoPatchEntry('ch-2', { orderIndex: 2, pageSettings: { name: 'The Count' } });
    W.wrizoPatchEntry('tl', { orderIndex: 3, pageSettings: { name: 'Timeline', builds: ${J(TIMES)} } }); W.wrizoFlushNow(); return true; })()`);
  await ev("window.wrizoTheme.set('machina'); null");
  await fresh();
  await ev("window.machina2Clock?.('23:00'); null");

  await goto('ch-1');
  await back();
  const said = await line();
  const made = await ev("[[...document.querySelectorAll('[data-back-export] [data-bx-world]')].map((b) => [b.tagName, b.getAttribute('data-bx-world')]), !!document.querySelector('[data-back-export] [data-bx-clear]')]");
  await frame('back-world-machina-2560');
  ok('B1 the Back menu says the window\'s line, each count a press, and does not say there is nothing to look at', said === LINE && J(made) === J([[['BUTTON', 'people'], ['BUTTON', 'events'], ['BUTTON', 'changed']], false]), { said, made });

  const a = await goes('people', 'cast');
  ok('B2 "3 People" leaves Publish and opens the Characters Section with What Shows', a.publish === false && a.open === true && a.title === 'Characters', a);
  await goto('ch-1'); await back();
  const b = await goes('events', 'tl');
  ok('B3 "2 Events" goes to the Timeline Section and its tools', b.publish === false && b.open === true && b.title === 'Timeline', b);

  await goto('cast');
  if (!(await ev("document.querySelector('.wz-sliver')?.getAttribute('data-open') === 'true'"))) await press('.wz-sliver-grip');
  await click('#wz-sliver-tab-text', 500);
  await press('.wz-sliver-grip');
  const shutFirst = await there();
  await back();
  const c = await goes('people', 'cast');
  ok('B4 on the Section itself, the menu shut on Text, the press opens the Sections tab there', shutFirst.open === false && c.publish === false && c.open === true && c.title === 'Characters', [shutFirst, c]);

  await goto('ch-2'); await back();
  const d = await goes('changed', 'cast');
  // SUCCESSOR (FIX, Jan 1: L137 calls a Card a Note). The old line:
  //> ok('B5 "1 Card Has Changed" goes to the Section that holds the Card', d.publish === false && d.title === 'Characters' && d.open === true, d);
  ok('B5 "1 Note Has Changed" goes to the Section that holds the Card', d.publish === false && d.title === 'Characters' && d.open === true, d);

  await goto('ch-1'); await back();
  await untick('tl'); await back();
  const less = await line();
  await untick('cast'); await back();
  const none = await ev("[!!document.querySelector('[data-back-export] [data-bx-note=\"world\"]'), !!document.querySelector('[data-back-export]')]");
  // SUCCESSOR (FIX, Jan 1: L137 calls a Card a Note). The old line:
  //> ok('B6 a Section ticked out takes its count with it, and with neither there is no line', less === 'From Your World: 3 People. 1 Card Has Changed.' && J(none) === J([false, true]), [less, none]);
  ok('B6 a Section ticked out takes its count with it, and with neither there is no line', less === 'From Your World: 3 People. 1 Note Has Changed.' && J(none) === J([false, true]), [less, none]);
  // her words in every room: the line, and the green words against what stands behind them
  const reads = () => ev(`(() => { const b = document.querySelector('[data-back-export] [data-bx-world="changed"]'); if (!b) return null;
    const rgb = (c) => { const n = (c.match(/-?[\\d.]+/g) || []).map(Number); return c.startsWith('color(') ? [n[0] * 255, n[1] * 255, n[2] * 255, n[3] ?? 1] : [n[0], n[1], n[2], n[3] ?? 1]; };
    const stack = []; for (let e = b; e; e = e.parentElement) { const c = rgb(getComputedStyle(e).backgroundColor); if (c[3] > 0) stack.unshift(c); if (c[3] >= 1) break; }
    const over = (top, under) => under.map((v, i) => (i < 3 ? top[i] * top[3] + v * (1 - top[3]) : 1));
    const back = stack.reduce((u, t) => over(t, u), [255, 255, 255, 1]), ink = over(rgb(getComputedStyle(b).color), back);
    const lum = (c) => { const f = (v) => { const x = v / 255; return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]); };
    const [a, z] = [lum(ink), lum(back)].sort((x, y) => y - x);
    return Math.round(((a + 0.05) / (z + 0.05)) * 100) / 100; })()`);
  const rooms = [];
  for (const [theme, tone] of [['machina', 'dark'], ['machina', 'light'], ['plateau', 'dark'], ['plateau', 'light'], ['flux', 'dark'], ['nomad', 'dark'], ['nomad', 'light']]) {
    await ev(`localStorage.setItem('wrizo-theme-preview', '1'); localStorage.setItem('wrizo-theme', ${J(theme)}); localStorage.setItem('wrizo-theme-prefs', JSON.stringify({ voice: 'serif', page: ${J(tone)}, fade: 'on' })); null`);
    await ev("location.hash = '#/'; null"); await sleep(400);
    await fresh();
    await ev(`window.machina2Clock?.('${tone === 'light' ? '12:00' : '23:00'}'); null`);
    await goto('ch-1');
    await ev(`document.documentElement.setAttribute('data-room', ${J(tone)}); null`); await sleep(400);
    await back();
    rooms.push({ room: `${theme} ${tone}`, theme: await ev("document.documentElement.getAttribute('data-theme')"), by: await ev("document.documentElement.getAttribute('data-arbor2-room') ?? null"), line: await line(), ratio: await reads() });
    await frame(`back-world-${theme}-${tone}-2560`);
  }
  ok('B7 in every room the line stands, and its green words read at 4.5 to 1', rooms.every((r) => r.line === LINE && r.ratio >= 4.5 && r.room.startsWith(r.theme) && (r.theme !== 'plateau' || r.by === (r.room.endsWith('light') ? 'day' : 'night'))), rooms);
  ok('B0 every page and control was reached', unreached.length === 0, unreached);
});

for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  [${c.detail.slice(0, 600)}]`}`);
const passed = checks.filter((c) => c.pass).length;
const all = checks.length === NAMES.length;
console.log(passed === checks.length && all ? `\nBACK-WORLD-DEC24 VERIFY: PASS (${checks.length} checks)` : `\nBACK-WORLD-DEC24 VERIFY: FAIL - ${NAMES.length - passed}/${NAMES.length} failed`);
process.exit(passed === checks.length && all ? 0 : 1);
