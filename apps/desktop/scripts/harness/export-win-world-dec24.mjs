// EXPORT: BEFORE YOU EXPORT SAYS WHAT COMES FROM HER WORLD, AND EACH PART OF IT GOES THERE (Fable, Dec 24, 12:55 am; world-sections-build-brief-dec23.md section 3, picture 12). A Doc with a Characters
// Section (one line let in, its Card since changed), two chapters and a Timeline Section with two events in.
//   L1  the window says it: "From Your World: 3 People, 2 Events. 1 Card Has Changed."
//   L2  each of the three is a press, and the export button still stands (it never stops her)
//   L3  "3 People" closes the window and opens the Characters Section with its own tools up (What Shows)
//   L4  "2 Events" goes to the Timeline Section and its tools
//   L5  on the Section itself, with the menu shut, the press opens the Sections tab there
//   L6  "1 Card Has Changed" goes to the Section that holds the Card
//   L7  a Section ticked out takes its count with it, and with neither there is no line
//   L8  in every room (Machina, Arbor and Nomad by night and by day, Flux) the line stands, and its green words read at 4.5 to 1 against the window
//   L9  the file's own page shows the file's beginning when its first Section builds itself: the title, "Characters" and the people in it
//   L10 a Glossary's words are counted as words, "2 Words", and that press goes to the Glossary (Fable, Dec 24, 12:43 pm)
//   L0  every page and control was reached
// Run: node scripts/harness/export-win-world-dec24.mjs (from apps/desktop, after pnpm build:web; or Actions)
import fs from 'node:fs';
import path from 'node:path';

Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');

const J = (v) => JSON.stringify(v);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const NAMES = ['L1', 'L2', 'L3', 'L4', 'L5', 'L6', 'L7', 'L8', 'L9', 'L10', 'L0'];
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
const LINE = 'From Your World: 3 People, 2 Events. 1 Card Has Changed.';
// her Words, two of them said in the chapters, and the Glossary that lists them
const word = (id, i) => ({ id: `w-${id}`, kind: 'text', x: 40, y: 40 + i * 120, w: 240, h: 100, z: i + 1, cardKind: 'word', text: id });
const WORDS = [word('bell', 0), word('hook', 1), word('scrip', 2)];
const GLOSSARY = { kind: 'glossary', board: { id: 'words', at: AT } };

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
  const line = () => ev("(() => { const l = document.querySelector('[data-export-window] [data-bx-line=\"world\"]'); return l ? l.textContent.replace(/\\s+/g, ' ').trim() : null; })()");
  // the Section she lands on, and what its Sections tab shows
  const there = () => ev("(() => { const s = document.querySelector('.wz-sliver'); const w = s?.querySelector('[data-what-shows]'); return { hash: location.hash, window: !!document.querySelector('[data-export-window]'), open: s?.getAttribute('data-open') === 'true', title: w?.querySelector('.wz-shows-title')?.textContent ?? null, timeline: !!w?.hasAttribute('data-timeline-shows') }; })()");
  const goes = async (count, id) => {
    await press(`[data-export-window] [data-bx-world="${count}"]`, 300);
    await until(`location.hash.includes(${J('/page/' + id)}) && !!document.querySelector('.wz-sliver [data-what-shows]')`, `the ${count} press`, 12000);
    await sleep(600);
    return there();
  };

  await app.emulateDpr(1, 2560, 1250);
  await ev("location.hash = '#/'; null"); await sleep(400);
  await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); null");
  await fresh();
  const pid = await ev(`(() => { const W = window; const p = W.wrizoCreateProject('Draft One'); const pid = p.id ?? p;
    const mk = (row, i) => W.wrizoCreateJournalPage({ createdAt: '2026-04-01T00:00:0' + i + '.000Z', origin: 'project', source: 'page', projectId: pid, ...row });
    mk({ id: 'cast', text: '', orderIndex: 0, pageType: 'manuscript' }, 0);
    mk({ id: 'ch-1', text: 'The water was in the kitchen. Maren found the tide book. "Move the hook," said Jory.', orderIndex: 1, pageType: 'manuscript' }, 1);
    mk({ id: 'ch-2', text: 'Hesper rowed him out before the bell.', orderIndex: 2, pageType: 'manuscript' }, 2);
    mk({ id: 'tl', text: '', orderIndex: 3, pageType: 'manuscript' }, 3);
    mk({ id: 'ppl', pageType: 'board', text: 'People', boxes: ${J(PEOPLE)} }, 4);
    mk({ id: 'times', pageType: 'board', text: 'Timeline', boxes: ${J(EVENTS)} }, 5);
    W.wrizoPatchEntry('cast', { orderIndex: 0, pageSettings: { name: 'Characters', builds: ${J(CAST)} } });
    W.wrizoPatchEntry('ch-1', { orderIndex: 1, pageSettings: { name: 'The Ninth Berth' } }); W.wrizoPatchEntry('ch-2', { orderIndex: 2, pageSettings: { name: 'The Count' } });
    W.wrizoPatchEntry('tl', { orderIndex: 3, pageSettings: { name: 'Timeline', builds: ${J(TIMES)} } }); W.wrizoFlushNow(); return pid; })()`);
  await ev("window.wrizoTheme.set('machina'); null");
  await fresh();
  await ev("window.machina2Clock?.('23:00'); null");

  await goto('ch-1');
  await open();
  const said = await line();
  await frame('export-world-window-machina-2560');
  ok('L1 the window says what comes from her World', said === LINE, said);
  const page = await ev("document.querySelector('[data-export-window] [data-export-sheet]')?.textContent.replace(/\\s+/g, ' ').trim() ?? null");
  ok('L9 the file\'s own page shows its beginning when the first Section builds itself', !!page && ['Draft One', 'Characters', 'Harbourmaster of Varn.', 'Jory'].every((w) => page.includes(w)) && !page.includes('poisoned'), page && page.slice(0, 300));
  const made = await ev("[[...document.querySelectorAll('[data-export-window] [data-bx-world]')].map((b) => [b.tagName, b.getAttribute('data-bx-world')]), !!document.querySelector('[data-export-window] [data-export-go]')]");
  ok('L2 each of the three is a press, and the export button stands', J(made) === J([[['BUTTON', 'people'], ['BUTTON', 'events'], ['BUTTON', 'changed']], true]), made);

  const a = await goes('people', 'cast');
  await frame('export-world-what-shows-machina-2560');
  ok('L3 "3 People" closes the window and opens the Characters Section with What Shows', a.window === false && a.open === true && a.title === 'Characters' && !a.timeline, a);
  await open();
  const b = await goes('events', 'tl');
  await frame('export-world-timeline-machina-2560');
  ok('L4 "2 Events" goes to the Timeline Section and its tools', b.window === false && b.open === true && b.title === 'Timeline' && b.timeline, b);

  await goto('cast');
  if (await ev("document.querySelector('.wz-sliver')?.getAttribute('data-open') === 'true'")) await press('.wz-sliver-grip');
  const shutFirst = await there();
  await open();
  const c = await goes('people', 'cast');
  ok('L5 on the Section itself, the menu shut, the press opens the Sections tab there', shutFirst.open === false && c.window === false && c.open === true && c.title === 'Characters', [shutFirst, c]);

  await goto('ch-2');
  await open();
  const d = await goes('changed', 'cast');
  ok('L6 "1 Card Has Changed" goes to the Section that holds the Card', d.window === false && d.title === 'Characters' && d.open === true, d);

  await goto('ch-1');
  await open();
  await press('[data-export-window] [data-export-part="tl"] input');
  const less = await line();
  await press('[data-export-window] [data-export-part="cast"] input');
  const none = await ev("[!!document.querySelector('[data-export-window] [data-bx-line=\"world\"]'), !!document.querySelector('[data-export-window] [data-export-before]')]");
  ok('L7 a Section ticked out takes its count with it, and with neither there is no line', less === 'From Your World: 3 People. 1 Card Has Changed.' && J(none) === J([false, true]), [less, none]);
  // her words in every room: the line, and the green words against what stands behind them
  const reads = () => ev(`(() => { const b = document.querySelector('[data-export-window] [data-bx-world="changed"]'); if (!b) return null;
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
    await open();
    rooms.push({ room: `${theme} ${tone}`, theme: await ev("document.documentElement.getAttribute('data-theme')"), by: await ev("document.documentElement.getAttribute('data-arbor2-room') ?? null"), line: await line(), ratio: await reads() });
    await frame(`export-world-window-${theme}-${tone}-2560`);
  }
  ok('L8 in every room the line stands, and its green words read at 4.5 to 1', rooms.every((r) => r.line === LINE && r.ratio >= 4.5 && r.room.startsWith(r.theme) && (r.theme !== 'plateau' || r.by === (r.room.endsWith('light') ? 'day' : 'night'))), rooms);
  // the Words Board and its Glossary join the Doc
  await ev("localStorage.removeItem('wrizo-theme-preview'); localStorage.removeItem('wrizo-theme-prefs'); location.hash = '#/'; null"); await sleep(400);
  await ev("window.wrizoTheme.set('machina'); null");
  await ev(`(() => { const W = window; const pid = ${J(pid)};
    W.wrizoCreateJournalPage({ id: 'words', createdAt: '2026-04-01T00:00:06.000Z', origin: 'project', source: 'page', projectId: pid, pageType: 'board', text: 'Words', boxes: ${J(WORDS)} });
    W.wrizoCreateJournalPage({ id: 'gl', createdAt: '2026-04-01T00:00:07.000Z', origin: 'project', source: 'page', projectId: pid, pageType: 'manuscript', text: '', orderIndex: 4 });
    W.wrizoPatchEntry('gl', { orderIndex: 4, pageSettings: { name: 'Glossary', builds: ${J(GLOSSARY)} } }); W.wrizoFlushNow(); return true; })()`);
  await fresh();
  await ev("window.machina2Clock?.('23:00'); null");
  await goto('ch-1');
  await open();
  const withWords = await line();
  await frame('export-world-window-words-machina-2560');
  const e = withWords && withWords.includes('Words') ? await goes('words', 'gl') : null;
  ok('L10 a Glossary\'s words are counted as words, and "2 Words" goes to the Glossary', withWords === 'From Your World: 3 People, 2 Words, 2 Events. 1 Card Has Changed.' && !!e && e.window === false && e.open === true && e.title === 'Glossary', [withWords, e]);
  ok('L0 every page and control was reached', unreached.length === 0, unreached);
});

for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  [${c.detail.slice(0, 600)}]`}`);
const passed = checks.filter((c) => c.pass).length;
const all = checks.length === NAMES.length;
console.log(passed === checks.length && all ? `\nEXPORT-WIN-WORLD-DEC24 VERIFY: PASS (${checks.length} checks)` : `\nEXPORT-WIN-WORLD-DEC24 VERIFY: FAIL - ${NAMES.length - passed}/${NAMES.length} failed`);
process.exit(passed === checks.length && all ? 0 : 1);
