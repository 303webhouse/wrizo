// HER MARKS ON A SCREENPLAY, BY HAND (Fable, Dec 25, 11:45 pm). Revise is on for a script; over what she has chosen stand the three highlights and Comment; a mark belongs to its words.
//   SS1  Revise stands on a script; words chosen in a line bring the bar; Blue marks them, kept with their line, and drawn
//   SS2  typing before them, and Enter that splits their line, carry the mark
//   SS3  Undo takes the mark back with the act, and Redo puts it again
//   SS4  its words deleted, it goes; Undo brings words and mark
//   SS5  words over two lines, a passage: Rose covers both
//   SS6  Comment: her words on a mark are kept, the list in Feedback shows it, and a press on the row goes to the line
//   SS7  she leaves and comes back: the marks stand on their lines
//   SS8  in a long script (2,600 lines, about 120 pages) a key with 150 marks costs about what it costs with none
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms)), J = JSON.stringify;
const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : J(detail) }); };
const EXPECTED = 9;
const ROWS = [['scene', 'INT. LANDING - DAY'], ['action', 'The ferry has not run since the spring tides.'], ['character', 'MARA'], ['dialogue', 'We wait for the water.'], ...Array.from({ length: 6 }, (_, k) => ['action', `(${k}) The keeper writes in the book.`])];
const SCRIPT = { v: 1, scenes: [{ id: 'm-0', heading: { id: 'm-0', t: 'scene', text: ROWS[0][1] }, body: ROWS.slice(1).map(([t, text], i) => ({ id: `m-${i + 1}`, t, text })) }] };

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js), soft = async (e, timeout = 9000) => { try { await app.waitFor(e, { label: e.slice(0, 60), timeout }); return true; } catch { return false; } };
  const mouse = (type, x, y, { held = false, shift = false } = {}) => app.cdp('Input.dispatchMouseEvent', { type, x: Math.round(x), y: Math.round(y), button: type === 'mouseMoved' && !held ? 'none' : 'left', buttons: held || type === 'mousePressed' ? 1 : 0, clickCount: 1, modifiers: shift ? 8 : 0 });
  const spot = (i, n) => ev(`(() => { const e = [...document.querySelectorAll('.script-sheet .script-el')][${i}], w = document.createTreeWalker(e, NodeFilter.SHOW_TEXT); let left = ${n}, t = w.nextNode(); while (t && left > t.length) { left -= t.length; t = w.nextNode(); } if (!t) return null; const r = document.createRange(); r.setStart(t, left); r.setEnd(t, left); const b = r.getBoundingClientRect(); return [b.left, b.top + b.height / 2]; })()`);
  const click = async (i, n) => { const [x, y] = await spot(i, n); await mouse('mouseMoved', x, y); await mouse('mousePressed', x, y); await mouse('mouseReleased', x, y); await sleep(300); };
  const drag = async (i, n, j, m) => { const a = await spot(i, n), b = await spot(j, m); await mouse('mouseMoved', ...a); await sleep(40); await mouse('mousePressed', ...a); for (let k = 1; k <= 8; k += 1) { await mouse('mouseMoved', a[0] + ((b[0] - a[0]) * k) / 8, a[1] + ((b[1] - a[1]) * k) / 8, { held: true }); await sleep(12); } await mouse('mouseReleased', ...b); await sleep(500); };
  const press = async (sel, wait = 700) => { const at = await ev(`(() => { const e = document.querySelector(${J(sel)}); if (!e || e.disabled) return null; const r = e.getBoundingClientRect(); return r.width ? [r.left + r.width / 2, r.top + r.height / 2] : null; })()`); if (!at) return false; await mouse('mouseMoved', ...at); await mouse('mousePressed', ...at); await mouse('mouseReleased', ...at); await sleep(wait); return true; };
  const key = async (k, { code = k, vk = 0, mod = 0, text } = {}) => { await app.cdp('Input.dispatchKeyEvent', { type: text ? 'keyDown' : 'rawKeyDown', key: k, code, windowsVirtualKeyCode: vk, modifiers: mod, ...(text ? { text } : {}) }); await app.cdp('Input.dispatchKeyEvent', { type: 'keyUp', key: k, code, windowsVirtualKeyCode: vk, modifiers: mod }); await sleep(250); };
  const ctrl = (l, shift = false) => key(l, { code: `Key${l.toUpperCase()}`, vk: l.toUpperCase().charCodeAt(0), mod: shift ? 10 : 2 });
  const kept = () => ev("(() => { window.wrizoFlushNow(); const e = JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((x) => x.id === 'sm'); return ((e && e.pageSettings && e.pageSettings.marks) || []).filter((m) => !m.gone).map((m) => ({ q: m.q, c: m.c, line: m.line, col: m.col, note: m.note })); })()");
  const drawn = () => ev("(() => [1, 2, 3].map((n) => [...(CSS.highlights.get('wz-mk-' + n) || []), ...(CSS.highlights.get('wz-mk-' + n + '-day') || [])].map((r) => r.toString())))()");
  const names = () => ev("[...CSS.highlights.keys()].filter((k) => k.startsWith('wz-mk-')).sort()");
  const lineIds = () => ev("(() => { const e = JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((x) => x.id === 'sm'); return e.script.scenes.flatMap((s) => [s.heading, ...s.body]).map((l) => [l.id, l.text]); })()");

  // her lines as they stand on screen, and the line open to write in with its caret
  const onScreen = () => ev("(() => [...document.querySelectorAll('.script-sheet .script-el')].slice(0, 6).map((e) => e.textContent.replace(/\\u200b/g, '')))()");
  const caret = () => ev("(() => { const a = document.querySelector('.script-el-active'), s = getSelection(); if (!a || !s.rangeCount) return null; const r = document.createRange(); r.setStart(a, 0); r.setEnd(s.anchorNode, s.anchorOffset); return [Number(a.dataset.docIndex), r.toString().length, document.activeElement === a]; })()");
  await app.emulateDpr(1, 1366, 768);
  await app.goto('/');
  await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','4'); localStorage.setItem('wrizo-theme','machina'); null");
  await app.reload();
  await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'the seams', timeout: 20000 });
  await ev(`(() => { const W = window; W.wrizoCreateJournalPage({ id: 'sm', text: 'INT. LANDING - DAY', createdAt: '2026-04-02T00:00:00.000Z', source: 'page', origin: 'loose', pageType: 'script' }); W.wrizoPatchEntry('sm', { script: ${J(SCRIPT)} }); W.wrizoFlushNow(); return true; })()`);
  await app.reload();
  await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'the seams again', timeout: 20000 });
  const open = async () => { await ev("location.hash = '#/page/sm'; true"); await soft("document.querySelectorAll('.script-sheet .script-el').length > 8 && !document.querySelector('.wz-splash')", 20000); await sleep(1600); await press('[data-mode-key="revise"]', 1200); };
  await open();
  const revise = await ev("document.querySelector('[data-mode-key=\"revise\"]')?.getAttribute('aria-selected')");

  await drag(1, 4, 1, 9);   // "ferry"
  const bar = await soft("!!document.querySelector('[data-marks-bar] [data-mark-colour=\"1\"]')", 4000);
  await press('[data-marks-bar] [data-mark-colour="1"]');
  const k1 = await kept(), d1 = await drawn();
  ok('SS1: Revise stands on a script; words chosen bring the bar; Blue marks them, kept with their line, and drawn', revise === 'true' && bar && k1.length === 1 && k1[0].q === 'ferry' && k1[0].c === 1 && k1[0].line === 'm-1' && k1[0].col === 4 && d1[0].join('|') === 'ferry', { revise, bar, k1, d1 });

  await click(5, 2); await click(1, 0); const c0 = await caret();
  await key('O', { code: 'KeyO', vk: 79, mod: 8, text: 'O' }); await key('h', { code: 'KeyH', vk: 72, text: 'h' }); await key(' ', { code: 'Space', vk: 32, text: ' ' }); await sleep(900);
  const k2 = await kept(), d2 = await drawn(), l2 = await onScreen();
  await click(5, 2); await click(1, 3); const c3 = await caret(); await key('Enter', { vk: 13, text: '\r' }); await sleep(900);
  const k3 = await kept(), d3 = await drawn(), l3 = await onScreen();
  // (the place in the line is only a hint and waits for a save; the line is what is kept)
  await ctrl('z'); await ctrl('z'); await sleep(1200);
  const u = await kept(), du = await drawn();
  ok('SS2: typing before them, and Enter that splits their line, carry the mark; Undo brings it home', l2[1].startsWith('Oh The ferry') && k2[0]?.q === 'ferry' && d2[0].join() === 'ferry' && k3[0]?.q === 'ferry' && d3[0].join() === 'ferry' && k3[0].line !== 'm-1' && k3[0].col === 4 && u[0]?.line === 'm-1' && du[0].join() === 'ferry', { c0, c3, k2, l2, k3, l3, d3, u });

  await drag(3, 3, 3, 7);   // "wait"
  await press('[data-marks-bar] [data-mark-colour="3"]');
  const p1 = await kept();
  await click(4, 2); await ctrl('z'); await sleep(900);
  const p2 = await kept();
  await ctrl('z', true); await sleep(900);
  const p3 = await kept(), d4 = await drawn();
  ok('SS3: Undo takes the mark back with the act, and Redo puts it again', p1.some((m) => m.q === 'wait' && m.c === 3) && !p2.some((m) => m.q === 'wait') && p3.some((m) => m.q === 'wait') && d4[2].join() === 'wait', { p1, p2, p3 });

  await drag(3, 3, 3, 7); await key('Delete', { vk: 46 }); await sleep(900);
  const g1 = await kept(), dg = await drawn();
  await ctrl('z'); await sleep(900);
  const g2 = await kept(), dg2 = await drawn();
  ok('SS4: its words deleted, it goes; Undo brings words and mark', !g1.some((m) => m.q === 'wait') && dg[2].length === 0 && g2.some((m) => m.q === 'wait') && dg2[2].join() === 'wait', { g1, g2, dg2 });

  await drag(2, 0, 3, 7);
  await soft("!!document.querySelector('[data-marks-bar] [data-mark-colour=\"2\"]')", 4000);
  await press('[data-marks-bar] [data-mark-colour="2"]');
  const two = await kept(), dt = await drawn();
  ok('SS5: words over two lines, a passage: Rose covers both', two.some((m) => m.c === 2 && m.q.includes('\n') && m.line === 'm-2') && dt[1].length === 2 && dt[1][0] === 'MARA', { two, dt });

  await click(9, 0); await drag(8, 4, 8, 14);
  await soft("!!document.querySelector('[data-marks-bar] [data-mark-comment]')", 4000);
  await press('[data-marks-bar] [data-mark-comment]', 1200);
  const boxed = await soft("!!document.querySelector('[data-mark-box] textarea') && document.activeElement === document.querySelector('[data-mark-box] textarea')", 5000);
  for (const c of 'why') await key(c, { code: `Key${c.toUpperCase()}`, vk: c.toUpperCase().charCodeAt(0), text: c });
  await sleep(900); await key('Escape', { vk: 27 }); await sleep(900);
  const noted = await kept();
  await press('.wz-tutor-grip', 1200);
  if (!(await ev("!!document.querySelector('[data-marks] [data-marks-row], [data-marks] .wz-marks-row')"))) await press('#wz-tutor-tab-tutor', 1200);
  const rows = await ev("[...document.querySelectorAll('[data-marks] .wz-marks-row')].map((r) => r.textContent.trim().slice(0, 60))");
  await ev("document.querySelector('.desk-frame-scroll-cap')?.scrollTo(0, 0); window.scrollTo(0, 0); null");
  const went = await ev("(() => { const r = [...document.querySelectorAll('[data-marks] .wz-marks-row .wz-marks-go')].find((b) => b.textContent.includes('why')); if (!r) return null; let seen = 0; const el = [...document.querySelectorAll('.script-sheet .script-el')][8]; const was = el.scrollIntoView; el.scrollIntoView = function () { seen += 1; return was.apply(this, arguments); }; r.click(); return seen; })()");
  ok('SS6: Comment: her words on a mark are kept, the list shows it, and a press on the row goes to the line', boxed && noted.some((m) => m.note === 'why') && rows.some((r) => r.includes('why')) && went === 1, { boxed, noted, rows, went });

  await ev("location.hash = '#/'; true"); await sleep(1500);
  await open(); await sleep(800);
  const back = await kept(), db = await drawn();
  ok('SS7: she leaves and comes back: the marks stand on their lines', back.length === noted.length && db[0].join('|') === 'ferry|The keeper' && db[2].join() === 'wait' && db[1].length === 2, { back, db });
  // (Dec 26: a name for each page tone, so no highlight rule has anything in front of it)
  const toned = [];
  for (const page of ['light', 'dark']) {
    await ev(`window.wrizoThemePrefs.set({ page: '${page}' }); true`); await sleep(900);
    toned.push({ page, stands: await ev("document.documentElement.getAttribute('data-page')"), names: await names(), drawn: (await drawn())[0].join('|') });
  }
  ok('SS9: her page turned light or dark, the marks stand under that tone\'s names', toned.every((t) => t.stands === t.page && t.names.length > 0 && t.names.every((n) => n.endsWith('-day') === (t.page === 'light')) && t.drawn === 'ferry|The keeper'), toned);

  // THE COST OF A KEY: the same long script, bare and then marked
  const LONG = Array.from({ length: 2600 }, (_, i) => `Line ${i} of the long script stands here, plainly.`);
  const starts = [], text = LONG.join('\n');
  LONG.reduce((n, l) => { starts.push(n); return n + l.length + 1; }, 0);
  const marks = Array.from({ length: 150 }, (_, k) => { const i = k * 17, at = text.indexOf('long', starts[i]); return { id: 'k' + k, q: 'long', pre: text.slice(Math.max(0, at - 24), at), post: text.slice(at + 4, at + 28), c: 1 + (k % 3), at: '2026-01-01T00:00:00.000Z', h: at, line: 'L' + i, col: at - starts[i] }; });
  const median = async (id, mine) => {
    await ev("location.hash = '#/'; true"); await sleep(600);
    await ev(`(() => { const W = window; W.wrizoCreateJournalPage({ id: '${id}', text: 'x', createdAt: '2026-04-02T00:00:00.000Z', source: 'page', origin: 'loose', pageType: 'script' }); W.wrizoPatchEntry('${id}', { script: ${J({ v: 1, scenes: [{ id: 'L0', heading: { id: 'L0', t: 'scene', text: LONG[0] }, body: LONG.slice(1).map((t, i) => ({ id: 'L' + (i + 1), t: 'action', text: t })) }] })}${mine ? `, pageSettings: { marks: ${J(marks)} }` : ''} }); W.wrizoFlushNow(); return true; })()`);
    await ev(`location.hash = '#/page/${id}'; true`);
    await soft("document.querySelectorAll('.script-sheet .script-el').length > 1000", 60000); await sleep(2500);
    await press('[data-mode-key="revise"]', 1500);
    await ev("document.querySelectorAll('.script-sheet .script-el')[40].scrollIntoView({ block: 'center' }); true"); await sleep(600);
    await click(40, 4);
    await ev("window.__keys = []; window.__on ??= addEventListener('keydown', () => { const t = performance.now(); requestAnimationFrame(() => setTimeout(() => window.__keys.push(performance.now() - t), 0)); }, true) ?? 1; true");
    for (const c of 'abcdefghijklmnopqrstuvwxyzabcd') { await key(c, { code: `Key${c.toUpperCase()}`, vk: c.toUpperCase().charCodeAt(0), text: c }); }
    const t = await ev('window.__keys.slice().sort((a, b) => a - b)');
    return { n: t.length, median: t[Math.floor(t.length / 2)], lit: await ev("[...(CSS.highlights.get('wz-mk-1') || []), ...(CSS.highlights.get('wz-mk-1-day') || [])].length") };
  };
  const bare = await median('sb', false), marked = await median('sk', true);
  console.log('COST', JSON.stringify({ bare, marked }));
  ok('SS8: in a long script a key with 150 marks costs about what it costs with none', bare.n === 30 && marked.n === 30 && marked.lit > 10 && marked.median <= bare.median * 1.3 + 6, { bare, marked });
});

let fails = 0;
for (const c of checks) { console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  -- ${c.detail.slice(0, 900)}`}`); if (!c.pass) fails += 1; }
if (checks.length !== EXPECTED) { fails += 1; console.log(`FAIL  ${checks.length} checks ran; ${EXPECTED} expected`); }
console.log(fails ? `\nSCRIPT-MARKS VERIFY: FAIL - ${fails}/${checks.length} failed` : `\nSCRIPT-MARKS VERIFY: PASS (${checks.length} checks)`);
process.exit(fails ? 1 : 0);
