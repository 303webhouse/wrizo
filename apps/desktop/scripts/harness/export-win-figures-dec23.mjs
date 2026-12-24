// THE EXPORT WINDOW WITH FIGURES ON HER PAGE (Fable, Dec 23, 8:04 pm: "your window with a picture, a table and a chart on the Page"). Machina at night, 2560 x 1250, then 1366 x 768.
// The picture is a real one, drawn in the page and held on the device by the app's own file store; the second picture's file is not here.
//   FX1 Word's first page: her picture, her table and her chart, no raw writing, nothing wider than the sheet
//   FX2 the Web Page preview: the same, and the line for the picture that is not here
//   FX3 the PDF's pages: both images across them, and the head counts the pages the pager counts
//   FX4 Markdown and Plain Text: the picture named by its Description, the table and the chart's numbers as tables, no raw writing
//   FX5 Copy Formatted puts her figures on the clipboard, and Before You Export stops nothing
//   FX0 every control was reached
// Run: node scripts/harness/export-win-figures-dec23.mjs (from apps/desktop, after the web build)
import fs from 'node:fs';
import path from 'node:path';

Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');

const J = (v) => JSON.stringify(v);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const NAMES = ['FX1', 'FX2', 'FX3', 'FX4', 'FX5', 'FX0'];
const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : J(detail) });
const FRAMES = process.env.WS_FRAMES || (process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite', 'frames') : '');
const unreached = [];

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const until = (cond, label, timeout = 20000) => app.waitFor(cond, { label, timeout }).then(() => true, () => false);
  const at = (sel) => ev(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return null; e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(); return r.width ? { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) } : null; })()`);
  const press = async (sel, wait = 600) => { const p = await at(sel); if (!p) { unreached.push(sel); return false; } await app.mouseMove(p.x, p.y); await app.mouseDown(p.x, p.y); await app.mouseUp(p.x, p.y); await sleep(wait); return true; };
  const frame = async (name) => { if (!FRAMES) return; const shot = await app.cdp('Page.captureScreenshot', { format: 'png' }); const data = shot.data ?? shot.result?.data; fs.mkdirSync(FRAMES, { recursive: true }); fs.writeFileSync(path.join(FRAMES, `${name}.png`), Buffer.from(data, 'base64')); };
  const fresh = async () => {
    await ev('window.__was = 1; null');
    await app.reload();
    return until("!window.__was && document.readyState === 'complete' && typeof window.wrizoCreateJournalPage === 'function' && !!window.wrizoFiles && !!localStorage.getItem('wz.owner')", 'a new document, signed in', 45000);
  };

  await app.emulateDpr(1, 2560, 1250);
  await ev("location.hash = '#/'; null"); await sleep(400);
  await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-first-run-done','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); null");
  await fresh();
  await ev("window.wrizoTheme.set('machina'); history.replaceState(null, '', '/?reorg=1#/'); null");
  await fresh();
  // no file server answers here: her picture stays on the device, as it does when she has no connection
  await ev("const real = window.fetch.bind(window); window.fetch = (u, o) => (String(u && u.url ? u.url : u).includes('/api/file') ? Promise.reject(new TypeError('offline')) : real(u, o)); null");
  const added = await ev(`(async () => { const k = document.createElement('canvas'); k.width = 640; k.height = 400; const g = k.getContext('2d'); g.fillStyle = '#2C6E8F'; g.fillRect(0, 0, 640, 400); g.fillStyle = '#E8C547'; g.fillRect(60, 250, 520, 90);
    const blob = await new Promise((r) => k.toBlob(r, 'image/png')); return window.wrizoFiles.addFile(new File([blob], 'harbour.png', { type: 'image/png' })); })()`);
  const id = added && added.ok ? added.ref.replace(/^file:/, '') : 'none';
  const PAGE = ['Opening words about the harbour.', `![The harbour](file:${id}){w=640 h=400 alt=A%20harbour%20at%20dawn}`,
    '```figure:table Cargo landed\n| Port | Tons |\n| --- | --- |\n| Hull | 12 |\n| Leith | 140 |\n```', '```figure:chart bars Boats counted\nMay | 12\nJune | 40\n```', '![Gone](file:zzzzzzzzzzzz12){w=400 h=300}', 'Closing words.'].join('\n\n');
  const pid = `fx-${Date.now().toString(36)}`;
  await ev(`(() => { const W = window; const p = W.wrizoCreateProject('Salt Road'); W.wrizoPatchProject(p.id, { docSettings: { menuType: 'paper', styleGuide: 'apa' } });
    W.wrizoCreateJournalPage({ id: ${J(pid)}, text: ${J(PAGE)}, projectId: p.id, origin: 'project', source: 'page', orderIndex: 0, createdAt: '2026-04-01T00:00:00.000Z' });
    localStorage.setItem('wrizo-mode-page-' + ${J(pid)}, 'drafting'); W.wrizoFlushNow(); return null; })()`);
  await ev(`location.hash = '#/page/${pid}'; null`);
  await until("!!document.querySelector('.reorg-top .desk-mode-strip [data-mode-key=\"publish\"]') && !document.querySelector('.wz-splash')", 'the page', 60000);
  await ev("window.machina2Clock?.('23:00'); null");
  await sleep(1200);
  await ev(`window.__clip = null; if (navigator.clipboard) navigator.clipboard.write = async (items) => { const it = items[0]; const read = async (t) => (it.types.includes(t) ? (await it.getType(t)).text() : null); window.__clip = { html: await read('text/html'), text: await read('text/plain') }; }; null`);

  if (!(await ev("!!document.querySelector('[data-reorg-pub]')"))) await press('.reorg-top .desk-mode-strip [data-mode-key="publish"]');
  await until("!!document.querySelector('[data-pub-window]')", 'Publish');
  await press('[data-pub-window]', 1200);

  const choose = async (w) => { await press(`[data-export-way="${w}"] .wz-export-pick`, 700); await ev("(document.fonts ? document.fonts.ready : Promise.resolve()).then(() => null)"); await sleep(300); };
  /** What the preview of a set way shows: its figures, and whether anything runs wider than the sheet. */
  const sheet = () => ev(`(() => { const s = document.querySelector('[data-export-window] [data-export-sheet]'); if (!s) return null; const t = s.innerText || s.textContent || '';
    const r = s.getBoundingClientRect(); const inner = s.querySelectorAll('figure.wz-fig, figure.wz-fig table, figure.wz-fig img, figure.wz-fig svg');
    return { rows: s.querySelectorAll('figure.wz-fig table tr').length, svg: s.querySelectorAll('figure.wz-fig svg').length, img: [...s.querySelectorAll('figure.wz-fig img')].map((i) => i.naturalWidth),
      gone: t.includes('This picture isn’t on this device.'), raw: /figure:|\\]\\(file:|\\\`\\\`\\\`/.test(t), wide: [...inner].some((e) => { const b = e.getBoundingClientRect(); return b.right > r.right + 1 || b.left < r.left - 1; }) || s.scrollWidth > s.clientWidth + 1, t: t.slice(0, 700) }; })()`);
  const drawn = () => until("(() => { const i = document.querySelector('[data-export-window] [data-export-sheet] figure.wz-fig img'); return !!i && i.complete && i.naturalWidth > 0; })()", 'the picture in the preview', 8000);

  await choose('docx'); await drawn(); await sleep(400);
  const word = await sheet();
  await frame('export-figures-word-2560');
  await ev("document.querySelector('[data-export-window] [data-export-sheet] figure svg')?.closest('figure').scrollIntoView({ block: 'center' }); null"); await sleep(300);
  await frame('export-figures-word-chart-2560');
  ok('FX1 Word\'s first page shows her picture, table and chart, nothing raw, nothing wider than the sheet',
    !!word && word.rows === 3 && word.svg === 1 && J(word.img) === J([640]) && !word.raw && !word.wide, word);

  await choose('html'); await drawn(); await sleep(400);
  const web = await sheet();
  await frame('export-figures-web-2560');
  ok('FX2 the Web Page preview the same, and the line for the picture that is not here',
    !!web && web.rows === 3 && web.svg === 1 && J(web.img) === J([640]) && web.gone && !web.raw && !web.wide, web);

  await choose('pdf');
  await until("!!document.querySelector('[data-export-window] [data-export-sheet=\"pdf\"]') && !!document.querySelector('[data-export-pager]')", 'the PDF pages', 30000);
  await sleep(800);
  let images = 0, seen = 0, m = 0;
  for (let k = 0; k < 8; k += 1) {
    const p = await ev("(() => { const s = document.querySelector('[data-export-window] [data-export-sheet=\"pdf\"]'); const pg = document.querySelector('[data-export-pager] span'); const nums = (pg?.textContent ?? '').match(/\\d+/g) || []; return { images: s ? s.querySelectorAll('image').length : -1, n: Number(nums[0] || 0), m: Number(nums[1] || 0) }; })()");
    if (!p) break;
    images += Math.max(0, p.images); seen += 1; m = p.m;
    await frame(`export-figures-pdf-p${p.n}-2560`);
    if (p.n >= p.m) break;
    await press('[data-export-pager] button:last-child', 600);
  }
  const head = await ev("(document.querySelector('[data-export-window] [data-export-sum]')?.textContent ?? '')");
  ok('FX3 the PDF\'s pages hold both images, and the head counts the pages the pager counts',
    images >= 2 && m >= 1 && seen === m && head.startsWith(m === 1 ? '1 Page ·' : `${m} Pages ·`), { images, seen, m, head });

  await choose('md');
  const md = await sheet();
  await frame('export-figures-md-2560');
  await choose('txt');
  const txt = await sheet();
  ok('FX4 Markdown and plain text name the picture and set the tables, nothing raw',
    !!md && !!txt && md.t.includes('[Picture: A harbour at dawn]') && md.t.includes('| Port | Tons |') && !md.raw && txt.t.includes('[Picture: A harbour at dawn]') && /Leith\s+140/.test(txt.t) && !txt.raw, { md: md?.t, txt: txt?.t });

  await choose('docx'); await drawn();
  await press('[data-export-window] [data-export-copy="formatted"]', 1500);
  const clip = await ev('window.__clip');
  const stops = await ev("!!document.querySelector('[data-export-window] .wz-export-before.is-stopped')");
  ok('FX5 Copy Formatted puts her figures on the clipboard, and nothing stops the export',
    !!clip && !!clip.html && clip.html.includes('<table>') && clip.html.includes('<svg') && /data:image\/jpeg;base64,/.test(clip.html) && !clip.html.includes('figure:') && !stops,
    { html: clip?.html ? clip.html.length : null, stops });

  await app.emulateDpr(1, 1366, 768); await sleep(900);
  await drawn();
  await frame('export-figures-word-1366');
  await choose('pdf'); await sleep(1500);
  await frame('export-figures-pdf-1366');
  ok('FX0 every control was reached', unreached.length === 0, { unreached });
});

for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  [${c.detail.slice(0, 1400)}]`}`);
const passed = checks.filter((c) => c.pass).length;
const all = checks.length === NAMES.length;
console.log(passed === checks.length && all ? `\nEXPORT-WIN-FIGURES VERIFY: PASS (${checks.length} checks)` : `\nEXPORT-WIN-FIGURES VERIFY: FAIL - ${NAMES.length - passed}/${NAMES.length} failed`);
process.exit(passed === checks.length && all ? 0 : 1);
