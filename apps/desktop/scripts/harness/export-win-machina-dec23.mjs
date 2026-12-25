// SCRIPT, THE EXPORT WINDOW'S FIRST SLICE, Machina (Fable, Dec 23; the Wrizors' export-01). A Doc of three Sections.
//   XW1  Publish's sheet has Export; the window opens over the page, which does not move or remount; Escape returns to it
//   XW2  five ways out, each numbered; a number chooses, Enter exports, and the way she used is chosen next time
//   XW3  Export Word File saves <Doc>.docx; a typed name names the file, is kept, and never renames the Doc
//   XW4  PDF shows the file's own page with "Page 1 of n", and the head counts its pages
//   XW11 the PDF's page keeps bold and italic; Make Default stands at the right (Fable, Dec 23)
//   XW5  nothing ticked: the line says so and "Tick Every Section" stands where Export stood
//   XW6  Margins pressed in the window is the Page's own setting
//   XW9  the Publish sheet's ticks carry into the window, and stand when it closes
//   XW7  at 1366×768 the name, the button and the five ways stand on screen
//   XW8  in Flux the Publish sheet has no Export button yet   (SUPERSEDED in tip 3, Dec 23: it has the one Export there too)
//   XW0  every page opened and every control was reached by a real pointer
// Run: node scripts/harness/export-win-machina-dec23.mjs (from apps/desktop, after pnpm build:web)
import fs from 'node:fs';
import path from 'node:path';

Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');

const J = (v) => JSON.stringify(v);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const NAMES = ['XW1', 'XW2', 'XW3', 'XW4', 'XW11', 'XW5', 'XW6', 'XW9', 'XW7', 'XW10', 'XW8', 'XW0'];
const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : J(detail) });
const FRAMES = process.env.WS_FRAMES || (process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite', 'frames') : '');
// the first chapter opens on a bold word and an italic one, for the preview's faces
const WORDS = (k) => (k === 1 ? 'She was **late** and *quiet*.\n\n' : '') + Array.from({ length: 40 }, (_, i) => `Line ${i + 1} of chapter ${k}: the tide had gone out further than anyone on the quay could remember.`).join('\n\n');

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const until = (cond, label, timeout = 20000) => app.waitFor(cond, { label, timeout }).then(() => true, () => false);
  const unreached = []; const shut = [];
  const mouse = async (x, y) => { await app.mouseMove(x, y); await app.mouseDown(x, y); await app.mouseUp(x, y); };
  const at = (sel) => ev(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return null; e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(); return r.width ? { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) } : null; })()`);
  const press = async (sel, wait = 500) => { const p = await at(sel); if (!p) { unreached.push(sel); return false; } await mouse(p.x, p.y); await sleep(wait); return true; };
  const key = async (name, code, vk, text) => { for (const t of ['keyDown', 'keyUp']) await app.cdp('Input.dispatchKeyEvent', { type: t, key: name, code, windowsVirtualKeyCode: vk, ...(t === 'keyDown' && text ? { text } : {}) }); await sleep(500); };
  const frame = async (name) => { if (!FRAMES) return; const shot = await app.cdp('Page.captureScreenshot', { format: 'png' }); const data = shot.data ?? shot.result?.data; fs.mkdirSync(FRAMES, { recursive: true }); fs.writeFileSync(path.join(FRAMES, `${name}.png`), Buffer.from(data, 'base64')); };
  const win = () => ev(`(() => { const w = document.querySelector('[data-export-window]'); if (!w) return null; const txt = (s) => w.querySelector(s)?.textContent.trim() ?? null;
    return { way: w.getAttribute('data-way'), ways: [...w.querySelectorAll('[data-export-way]')].map((c) => [c.getAttribute('data-export-way'), c.querySelector('.wz-export-num').textContent]), doc: txt('[data-export-doc]'), sum: txt('[data-export-sum]'), go: txt('[data-export-go]'), tickall: txt('[data-export-tickall]'), before: txt('[data-export-before]'), pager: txt('[data-export-pager] span'), sheet: w.querySelector('[data-export-sheet]')?.getAttribute('data-export-sheet') ?? null, runs: w.querySelectorAll('[data-export-sheet="pdf"] text').length, parts: w.querySelectorAll('[data-export-part]').length, name: w.querySelector('[data-export-name]')?.value, setup: !!w.querySelector('[data-export-setup] input, [data-export-setup] button') }; })()`);
  const saved = () => ev("window.__dl ? window.__dl.splice(0) : []");
  const spy = () => ev("window.__dl = []; HTMLAnchorElement.prototype.click = function () { window.__dl.push(this.download); }; null");
  const pageRect = () => ev("(() => { const e = document.querySelector('.forward-only-editor, .page-editor textarea, [data-editor]') || document.querySelector('.mode-page'); if (!e) return null; if (!e.__mark) e.__mark = Math.random(); const r = e.getBoundingClientRect(); return [e.__mark, Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)]; })()");
  const fresh = async () => {
    await ev('window.__was = 1; null');
    await app.reload();
    return until("!window.__was && document.readyState === 'complete' && typeof window.wrizoCreateJournalPage === 'function' && !!localStorage.getItem('wz.owner')", 'a new document, signed in', 45000);
  };
  let n = 0;
  const open = async ({ theme = 'machina', width = 2560, height = 1250 } = {}) => {
    const tag = `${Date.now().toString(36)}-${++n}`;
    await app.emulateDpr(1, width, height);
    await ev("location.hash = '#/'; null"); await sleep(400);
    await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','5'); localStorage.setItem('wrizo-theme-prefs', ${J(J({ voice: 'serif', page: 'dark', fade: 'on' }))}); localStorage.setItem('wrizo-theme', ${J(theme)}); null`);
    await fresh();
    const ids = [1, 2, 3].map((k) => `xw-${tag}-${k}`);
    await ev(`(() => { const W = window; const p = W.wrizoCreateProject('Tidebreak');
      ${ids.map((id, k) => `W.wrizoCreateJournalPage({ id: ${J(id)}, text: ${J(WORDS(k + 1))}, projectId: p.id, origin: 'project', source: 'page', orderIndex: ${k}, createdAt: '2026-04-01T00:00:0${k}.000Z' });`).join('\n')}
      W.wrizoFlushNow(); return null; })()`);
    await ev(`history.replaceState(null, '', '/?reorg=1#/page/${ids[0]}'); null`);
    await fresh();
    if (!(await until("!!document.querySelector('.reorg-top .desk-mode-strip [data-mode-key=\"publish\"]') && !document.querySelector('.wz-splash')", 'the page', 60000))) shut.push(`${theme} ${width}`);
    await sleep(1200);
    await spy();
    return ids;
  };
  const sheet = async () => { if (!(await ev("!!document.querySelector('[data-reorg-pub]')"))) await press('.reorg-top .desk-mode-strip [data-mode-key="publish"]'); return until("!!document.querySelector('[data-reorg-pub] [data-pub-window]')", 'the Publish sheet', 10000); };
  const openWindow = async () => { await sheet(); await press('[data-pub-window]', 900); };
  const row = (id) => ev(`(() => { const e = JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((x) => x.id === ${J(id)}); return e ? { settings: e.pageSettings || null } : null; })()`);
  const title = () => ev("JSON.parse(localStorage.getItem('writer-studio-projects') || '[]').map((p) => p.title + '|' + JSON.stringify(p.docSettings?.export || null)).join(';')");

  const ids = await open();
  const r0 = await pageRect();
  await openWindow();
  const w1 = await win();
  const r1 = await pageRect();
  await frame('export-word-machina-2560');
  await key('Escape', 'Escape', 27);
  const gone = (await win()) === null;
  const r2 = await pageRect();
  ok('XW1 Export on the Publish sheet; the window over the page, which neither moves nor remounts; Escape returns', !!w1 && !!r0 && J(r1) === J(r0) && gone && J(r2) === J(r0), { r0, r1, r2, gone });

  await openWindow();
  await ev("document.querySelector('[data-export-window]')?.focus(); null");
  await key('3', 'Digit3', 51, '3');
  const w3 = await win();
  await key('Enter', 'Enter', 13, '\r');
  const f3 = await saved();
  await key('Escape', 'Escape', 27);
  await openWindow();
  const w4 = await win();
  // SUPERSEDED (Dec 24, EXPORT: the E-Book is the sixth way out, between Web Page and Markdown; Markdown and Plain Text are keys 5 and 6), the old line verbatim:
  // ok('XW2 five numbered ways; a number chooses, Enter exports, and that way is chosen next time', !!w3 && J(w3.ways) === J([['docx', '1'], ['pdf', '2'], ['html', '3'], ['md', '4'], ['txt', '5']]) && w3.way === 'html' && w3.go === 'Export Web Page' && J(f3) === J(['Tidebreak.html']) && !!w4 && w4.way === 'html', { w3, f3, w4: w4 && w4.way });
  ok('XW2 six numbered ways; a number chooses, Enter exports, and that way is chosen next time', !!w3 && J(w3.ways) === J([['docx', '1'], ['pdf', '2'], ['html', '3'], ['epub', '4'], ['md', '5'], ['txt', '6']]) && w3.way === 'html' && w3.go === 'Export Web Page' && J(f3) === J(['Tidebreak.html']) && !!w4 && w4.way === 'html', { w3, f3, w4: w4 && w4.way });

  await press('[data-export-way="docx"] .wz-export-pick');
  await press('[data-export-go]', 900);
  const f4 = await saved();
  await press('[data-export-name]');
  await app.cdp('Input.insertText', { text: 'Low Water Draft' });
  await press('[data-export-go]', 900);
  const f5 = await saved();
  const t5 = await title();
  ok('XW3 the Word file is named after the Doc; a typed name names the file, is kept, and never renames the Doc', J(f4) === J(['Tidebreak.docx']) && J(f5) === J(['Low Water Draft.docx']) && /(^|;)Tidebreak\|/.test(t5) && t5.includes('Low Water Draft'), { f4, f5, t5 });

  await press('[data-export-way="pdf"] .wz-export-pick', 2500);
  const w6 = await win();
  await frame('export-pdf-machina-2560');
  const m = /^Page 1 of (\d+)$/.exec(w6?.pager || '');
  ok('XW4 PDF shows the file\'s own page, "Page 1 of n", and the head counts its pages', !!w6 && w6.sheet === 'pdf' && w6.runs > 5 && !!m && Number(m[1]) > 1 && w6.sum.startsWith(`${m[1]} Pages`), { pager: w6?.pager, sum: w6?.sum, runs: w6?.runs });

  const faces = await ev("(() => { const t = [...document.querySelectorAll('[data-export-sheet=\"pdf\"] text')]; const of = (w) => t.filter((e) => e.textContent.includes(w)).map((e) => [getComputedStyle(e).fontWeight, getComputedStyle(e).fontStyle])[0] || null; return { late: of('late'), quiet: of('quiet'), plain: of('She was') }; })()");
  const def = await ev("(() => { const b = document.querySelector('[data-export-setup] .wz-page-setup .wz-cascade-action'); if (!b) return null; const r = b.getBoundingClientRect(), p = b.closest('.wz-page-setup').getBoundingClientRect(); return { share: Math.round((r.width / p.width) * 100) / 100, right: Math.round(p.right - r.right) }; })()");
  ok('XW11 the PDF\'s page keeps its bold and italic, and Make Default stands at the right, its own width', !!faces && J(faces.late) === J(['700', 'normal']) && J(faces.quiet) === J(['400', 'italic']) && J(faces.plain) === J(['400', 'normal']) && !!def && def.share < 0.5 && def.right <= 20, { faces, def });

  for (const id of ids) await press(`[data-export-part="${id}"] input`, 300);
  const w7 = await win();
  await press('[data-export-tickall]', 900);
  const w8 = await win();
  // SUPERSEDED (Dec 23, EXPORT: the stopped box names what is not ticked, the Wrizors' export-08); the original, verbatim:
  // ok('XW5 nothing ticked says so and offers "Tick Every Section" where Export stood', !!w7 && w7.go === null && w7.tickall === 'Tick Every Section' && /Nothing is ticked/.test(w7.before) && !!w8 && !!w8.go && w8.tickall === null, { w7: w7 && [w7.go, w7.tickall, w7.before], w8: w8 && w8.go });
  ok('XW5 nothing ticked says so and offers "Tick Every Section" where Export stood', !!w7 && w7.go === null && w7.tickall === 'Tick Every Section' && /No Section Is Ticked To Go Out/.test(w7.before) && !!w8 && !!w8.go && w8.tickall === null, { w7: w7 && [w7.go, w7.tickall, w7.before], w8: w8 && w8.go });

  const s0 = await row(ids[0]);
  const wide = await ev("(() => { const b = [...document.querySelectorAll('[data-export-setup] button')].find((x) => x.textContent.trim() === 'Wide'); if (!b) return false; b.setAttribute('data-test-wide', ''); return true; })()");
  await press('[data-test-wide]', 1500);
  await ev("window.wrizoFlushNow(); null");
  const s1 = await row(ids[0]);
  ok('XW6 Margins pressed in the window is the Page\'s own setting', wide && !!s1 && s1.settings?.margins === 'wide' && s0?.settings?.margins !== 'wide', { wide, s0: s0?.settings?.margins, s1: s1?.settings?.margins });

  await open({ width: 1366, height: 768 });
  await sheet();
  await press('[data-reorg-pub] [data-pub-part]:nth-of-type(2) input', 400);
  await press('[data-pub-window]', 900);
  const carried = await ev("[...document.querySelectorAll('[data-export-part] input')].map((c) => c.checked)");
  await key('Escape', 'Escape', 27);
  const under = await ev("[...document.querySelectorAll('[data-reorg-pub] [data-pub-part]')].map((p) => p.getAttribute('data-pub-in'))");
  ok('XW9 her ticks on the Publish sheet are the window\'s ticks, and the sheet stands as she left it', J(carried) === J([true, false, true]) && J(under) === J(['true', 'false', 'true']), { carried, under });
  await press('[data-pub-window]', 900);
  const seen = await ev("['[data-export-name]', '[data-export-go]', '[data-export-way=\"docx\"]', '[data-export-way=\"txt\"]', '[data-export-close]'].map((s) => { const e = document.querySelector(s); if (!e) return false; const r = e.getBoundingClientRect(); return r.width > 0 && r.left >= 0 && r.top >= 0 && r.right <= innerWidth && r.bottom <= innerHeight; })");
  await frame('export-word-machina-1366');
  ok('XW7 at 1366×768 the name, the button and the ways stand on screen', J(seen) === J([true, true, true, true, true]), seen);

  // ---- XW10, Fable's six (Dec 23) ----
  // the chapter XW9 ticked out goes back in: Word's page count is said only while everything goes out
  await press('[data-export-part]:not(:has(input:checked)) input', 900);
  const six = await ev(`(() => { const w = document.querySelector('[data-export-window]'); const lefts = [...w.querySelectorAll('.wz-export-how .wz-page-setup-label, .wz-export-how .wz-export-row > span:first-child')].map((e) => Math.round(e.getBoundingClientRect().left));
    return { ring: getComputedStyle(w).outlineStyle, drawn: !!w.querySelector('.wz-export-how[data-drawn]'), plan: w.querySelector('[data-export-plan] [role="switch"]')?.getAttribute('aria-checked') ?? null, lefts: [...new Set(lefts)], face: getComputedStyle(w.querySelector('[data-export-sheet="docx"]')).fontFamily, sum: w.querySelector('[data-export-sum]').textContent, sheet: { five: document.querySelectorAll('[data-reorg-pub] [data-pub-export]').length, label: !!document.querySelector('[data-pub-exportlabel]'), copies: document.querySelectorAll('[data-reorg-pub] [data-pub-copy]').length } }; })()`);
  await press('[data-export-way="pdf"] .wz-export-pick', 2000);
  const pdfWords = (await win())?.go;
  await ev("document.documentElement.setAttribute('data-machina2-room', 'light'); null"); await sleep(400);
  const inks = await ev("[...document.querySelectorAll('.wz-export-name')].slice(0, 3).map((e) => getComputedStyle(e).color)");
  await frame('export-pdf-machina-day-1366');
  // SUPERSEDED (Fable, Dec 25, the way out: the two Copies stand in the window), the old lines verbatim:
  // ok('XW10 no ring; the one look; Include Plan is the app\'s switch and the rows start at one edge; the Word page in Times New Roman with its page count; "Export PDF"; by day the chosen name in the ink; the sheet keeps only Export and the two Copies',
  // six.ring === 'none' && six.drawn && six.plan === 'false' && six.lefts.length === 1 && /Times New Roman/.test(six.face) && /^\d+ Pages · /.test(six.sum) && pdfWords === 'Export PDF' && inks[0] === inks[1] && inks[1] === inks[2] && six.sheet.five === 0 && !six.sheet.label && six.sheet.copies === 2, { six, pdfWords, inks });
  ok('XW10 no ring; the one look; Include Plan is the app\'s switch and the rows start at one edge; the Word page in Times New Roman with its page count; "Export PDF"; by day the chosen name in the ink; the sheet keeps only Export (the two Copies stand in the window)',
    six.ring === 'none' && six.drawn && six.plan === 'false' && six.lefts.length === 1 && /Times New Roman/.test(six.face) && /^\d+ Pages · /.test(six.sum) && pdfWords === 'Export PDF' && inks[0] === inks[1] && inks[1] === inks[2] && six.sheet.five === 0 && !six.sheet.label && six.sheet.copies === 0, { six, pdfWords, inks });

  await open({ theme: 'flux' });
  await press('.reorg-top .desk-mode-strip [data-mode-key="publish"]', 900);
  const flux = await ev("({ sheet: !!document.querySelector('[data-reorg-pub]'), door: !!document.querySelector('[data-pub-window]'), five: document.querySelectorAll('[data-reorg-pub] [data-pub-export]').length })");
  // PARKED (EXPORT, Dec 23; Fable's start-builders section 4, tip 3: Flux has the window too), the old line verbatim:
  // ok('XW8 in Flux the Publish sheet has its five buttons and no Export button yet', flux.sheet && !flux.door && flux.five === 5, flux);
  ok('XW8 in Flux too the Publish sheet has its one Export button and not the five', flux.sheet && flux.door && flux.five === 0, flux);

  ok('XW0 every page opened and every control was reached by a real pointer', unreached.length === 0 && shut.length === 0, { unreached: unreached.slice(0, 8), shut });
}, { label: 'export-win-machina' });

let fails = 0;
for (const c of checks) { if (!c.pass) fails += 1; console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  [${c.detail.slice(0, 1600)}]`}`); }
const missing = NAMES.length - checks.length;
console.log(fails === 0 && !missing ? `\nEXPORT-WIN-MACHINA VERIFY: PASS (${checks.length} checks)` : `\nEXPORT-WIN-MACHINA VERIFY: FAIL - ${fails + missing}/${NAMES.length} failed`);
process.exit(fails === 0 && !missing ? 0 : 1);
