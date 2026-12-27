// THE ROOM'S PICTURES SHOW WHAT GOES OUT (EXPORT, L127; Fable, Dec 26, 3:11 pm, from NOMAD's walk: "in the Export room by night the picture of her page is dark, though it goes out on white paper, and the Word
// picture shows her Title Page flush left").
//   RP1  Nomad by night: the Word picture and the PDF picture are white paper with dark letters
//   RP2  Flux by night: the same
//   RP3  Machina by night: the same, as before
//   RP4  the Word picture of her Title Page: its centred lines centred, its right line at the right, the title down the sheet
//   RP5  with Paragraphs "Indented" picked, the Title Page's lines keep their places
//   RP6  the web page file keeps them too
// Run: node scripts/harness/export-room-pictures-live-dec26.mjs (from apps/desktop, after pnpm build:web; or Actions).
import fs from 'node:fs';
import path from 'node:path';

Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const J = (v) => JSON.stringify(v);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let count = 0, fails = 0;
const ok = (name, pass, detail = '') => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass ? '' : `  [${J(detail).slice(0, 900)}]`}`); };
const FRAMES = process.env.WS_FRAMES || (process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite', 'frames') : '');
const TITLE = 'Ada Marsh\n12 Shore Row\n>> 1,200 words\n\n>< Tidebreak\n>< by\n>< Ada Marsh';
const BODY = 'The ferry was late again, and nobody on the quay would say why the tide had turned so early that week.';

try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    const until = (cond, label, timeout = 30000) => app.waitFor(cond, { label, timeout }).then(() => true, () => false);
    const frame = async (name) => { if (!FRAMES) return; const shot = await app.cdp('Page.captureScreenshot', { format: 'png' }); const data = shot.data ?? shot.result?.data; fs.mkdirSync(FRAMES, { recursive: true }); fs.writeFileSync(path.join(FRAMES, `${name}.png`), Buffer.from(data, 'base64')); };
    const press = async (sel, wait = 800) => { const p = await ev(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return null; e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(); return r.width ? { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) } : null; })()`);
      if (!p) return false; await app.mouseMove(p.x, p.y); await app.mouseDown(p.x, p.y); await app.mouseUp(p.x, p.y); await sleep(wait); return true; };

    await app.emulateDpr(1, 2560, 1250);
    await app.goto('/'); await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); null");
    await app.reload(); await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'the seams', timeout: 30000 });
    await ev(`(() => { const W = window, p = W.wrizoCreateProject('Tidebreak'), pid = p.id ?? p;
      W.wrizoCreateJournalPage({ id: 'tp', text: ${J(TITLE)}, projectId: pid, origin: 'project', source: 'page', orderIndex: 0, createdAt: '2026-12-26T00:00:00.000Z' });
      W.wrizoPatchEntry('tp', { pageSettings: { template: 'title', name: 'Title Page', level: 0 } });
      W.wrizoCreateJournalPage({ id: 'hb', text: ${J(BODY)}, projectId: pid, origin: 'project', source: 'page', orderIndex: 1, createdAt: '2026-12-26T00:00:01.000Z' });
      W.wrizoPatchEntry('hb', { pageSettings: { name: 'Harbour', level: 0 } });
      localStorage.setItem('wrizo-mode-page-hb', 'drafting');
      return W.wrizoFlushNow(); })()`);

    const W = '[data-export-window]';
    const way = async (w) => { await press(`${W} [data-export-way="${w}"] .wz-export-pick`, 900); };
    const open = async (theme) => {
      await ev(`window.wrizoTheme.set(${J(theme)}); window.machina2Clock?.('23:00'); location.hash = '#/page/hb'; null`);
      await app.reload();
      await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && !!document.querySelector('.forward-only-editor') && !document.querySelector('.wz-splash')", { label: `her page in ${theme}`, timeout: 60000 });
      await ev("document.documentElement.setAttribute('data-room', 'dark'); null"); await sleep(1200);
      await app.keyCombo('e', { shift: true }); await sleep(900);
      await until(`!!document.querySelector('${W} [data-export-scope-pick="project"]')`, 'the window', 15000);
      await press(`${W} [data-export-scope-pick="project"]`, 1500);
      await way('docx');
      return until(`!!document.querySelector('${W} [data-export-sheet="docx"]')`, 'the Word picture', 20000);
    };
    // the two pictures' own colours
    const colours = async () => {
      const word = await ev(`(() => { const s = document.querySelector('${W} [data-export-sheet="docx"]'); if (!s) return null; const c = getComputedStyle(s); return [c.backgroundColor, c.color]; })()`);
      await way('pdf'); await until(`!!document.querySelector('${W} svg[data-export-sheet="pdf"] text')`, 'the PDF picture', 30000);
      const pdf = await ev(`(() => { const s = document.querySelector('${W} svg[data-export-sheet="pdf"]'); if (!s) return null; return [getComputedStyle(s.querySelector('rect')).fill, getComputedStyle(s.querySelector('text')).fill]; })()`);
      return { word, pdf };
    };
    const paperWhite = (v) => J(v.word) === J(['rgb(251, 251, 248)', 'rgb(26, 26, 26)']) && J(v.pdf) === J(['rgb(251, 251, 248)', 'rgb(22, 22, 22)']);
    // the Title Page's lines in the Word picture: each paragraph's side, its indent, and where it stands down the sheet
    const lines = () => ev(`(() => { const s = document.querySelector('${W} [data-export-sheet="docx"]'); if (!s) return null; const h = s.getBoundingClientRect();
      return [...s.querySelectorAll('p')].map((p) => { const r = p.getBoundingClientRect(), c = getComputedStyle(p); return { words: p.textContent.replace(/\\s+/g, ' ').trim(), side: c.textAlign, indent: c.textIndent, down: Math.round((r.top - h.top) / h.height * 100) }; }); })()`);
    const find = (got, words) => (got ?? []).find((l) => l.words.startsWith(words));

    await open('nomad'); const n = await lines(); await frame('room-nomad-night-word-2560');
    const nc = await colours(); await frame('room-nomad-night-pdf-2560');
    ok('RP1 Nomad by night: both pictures are white paper with dark letters', paperWhite(nc), nc);

    await open('flux'); const fc = await colours(); await frame('room-flux-night-pdf-2560');
    ok('RP2 Flux by night: the same', paperWhite(fc), fc);

    await open('machina'); const mc = await colours();
    ok('RP3 Machina by night: the same, as before', paperWhite(mc), mc);

    const contact = find(n, 'Ada Marsh12') ?? find(n, 'Ada Marsh 12'), right = find(n, '1,200 words'), title = find(n, 'Tidebreak');
    ok('RP4 the Word picture of her Title Page: centred lines centred, the right line at the right, the title down the sheet', !!contact && !!right && !!title && contact.side !== 'center' && contact.side !== 'right' && right.side === 'right' && title.side === 'center' && title.down >= 30 && title.down <= 55, n);

    await open('nomad'); await press(`${W} [data-format-row="paras"] [data-format-pick="indent"]`, 1200);
    const i = await lines(); await frame('room-title-indented-2560');
    ok('RP5 with Paragraphs "Indented" picked, the Title Page\'s lines keep their places', (i ?? []).length >= 3 && i.every((l) => l.indent === '0px') && find(i, 'Tidebreak')?.side === 'center', i);

    await way('html');
    await ev(`(() => { window.__blobs = []; if (window.__spied) return null; window.__spied = 1; HTMLAnchorElement.prototype.click = function () {}; const real = URL.createObjectURL.bind(URL); URL.createObjectURL = (b) => { const u = real(b); if (b instanceof Blob) window.__blobs.push(b); return u; }; return null; })()`);
    await press(`${W} [data-export-go]`, 600);
    await until("window.__blobs.some((b) => b.type.startsWith('text/html'))", 'the web page', 30000);
    const html = await ev("(async () => { const b = window.__blobs.filter((x) => x.type.startsWith('text/html')).pop(); return b ? b.text() : ''; })()");
    ok('RP6 the web page file keeps her Title Page\'s places', /text-align:center[^>]*>Tidebreak/.test(html) && /text-align:right[^>]*>1,200 words/.test(html), String(html).slice(String(html).indexOf('<body'), String(html).indexOf('<body') + 600));
  });
} catch (e) { ok('the run ended', false, String((e && e.stack) || e).slice(0, 600)); }
console.log(`EXPORT-ROOM-PICTURES-LIVE-DEC26 VERIFY: ${fails || count !== 6 ? 'FAIL' : 'PASS'} - ${count - fails} of ${count}`);
process.exit(fails || count !== 6 ? 1 : 0);
