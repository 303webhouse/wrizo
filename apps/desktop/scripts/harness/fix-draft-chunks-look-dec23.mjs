// DRAFT'S CHUNKS, THE LOOK (Fable's (f), Dec 23, 10:04 am: "the four themes at 2560 and 1366: no line moves by more than a pixel"). One Page of paragraphs, lists, headings and bold, long enough for page
// breaks, opened in Draft and in Revise, once as it is today and once with its lines in chunks of four (window.__wzChunk). Every line's box, every page seam's and every page mark's must stand where it stood.
// Run (repo root; the Actions harness, or a box turn):  node apps/desktop/scripts/harness/fix-draft-chunks-look-dec23.mjs
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
process.env.WS_REORG = '1';
process.env.WS_ANON = '1';
process.env.WS_ARBOR2 = 'default';
process.env.WS_MACHINA2 = 'default';
process.env.WS_FLUX3 = 'default';
const { withHarness } = await import('../runtime-verify.mjs');

const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || !detail ? '' : `  [${JSON.stringify(detail).slice(0, 500)}]`}`); };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = JSON.stringify;
const ED = '.forward-only-editor';
const S = 'Pretty giant jumpy quips, my peppery yellow gypsy jig; a typical bigger query keeps people laughing and judging. ';
const TEXT = Array.from({ length: 60 }, (_, i) => (i % 9 === 3 ? '' : i % 7 === 5 ? `- ${S.repeat(1 + (i % 2)).trim()}` : i % 11 === 6 ? `## Part ${i}` : i % 8 === 2 ? `# ${S.trim()}` : i % 13 === 4 ? `**${S.trim()}** and more` : S.repeat(1 + (i % 3)).trim())).join('\n');
const THEMES = ['machina', 'plateau', 'flux', 'nomad'];
const SIZES = [{ w: 2560, h: 1250 }, { w: 1366, h: 768 }];

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const soft = async (expr, timeout = 20000) => { try { await app.waitFor(expr, { label: expr.slice(0, 60), timeout }); return true; } catch { return false; } };
  const dir = path.join(process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite') : os.tmpdir(), 'draft-chunks-look');
  fs.mkdirSync(dir, { recursive: true });
  let seq = 0;
  const open = async (theme, { w, h }, mode, chunk) => {
    const id = `dcl-${seq += 1}`;
    await app.emulateDpr(1, w, h);
    await app.goto('/');
    await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-intake','0'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-theme', ${J(theme)}); ${theme === 'nomad' ? "localStorage.setItem('wrizo-nomad','1');" : ''} null`);
    await app.reload();
    await soft("typeof window.wrizoCreateJournalPage === 'function'", 25000);
    await ev(`window.wrizoCreateJournalPage(${J({ id, text: TEXT, createdAt: '2026-04-01T00:00:00.000Z', origin: 'loose', source: 'page' })}); window.wrizoFlushNow(); null`);
    await ev(`history.replaceState(null, '', '/?reorg=1${theme === 'nomad' ? '&nomad=1' : ''}#/page/${id}'); null`);
    await app.reload();
    await soft(`!!document.querySelector('${ED}') && !document.querySelector('.wz-splash')`, 25000);
    await ev(`window.__wzChunk = ${J(chunk)}; null`);
    // the mode pressed after the hook is set: the editor that mounts for it reads the hook
    try { await app.click('Free Write'); await sleep(900); await app.click(mode); } catch { return false; }
    await soft(`!!document.querySelector('${ED} .wz-row')`, 20000);
    await ev('new Promise((r) => document.fonts.ready.then(r))');
    await sleep(2200);   // the page breaks are placed at a pause
    return true;
  };
  const boxes = () => ev(`(() => {
    const ed = [...document.querySelectorAll('${ED}')].find((e) => !e.closest('.wz-letter-measure')); const o = ed.getBoundingClientRect(); const R = document.createRange(); const out = [];
    const put = (what, q) => out.push([what, +(q.left - o.left).toFixed(2), +(q.top - o.top).toFixed(2), +q.width.toFixed(2), +q.height.toFixed(2)]);
    for (const row of ed.querySelectorAll('.wz-row')) { put('row', row.getBoundingClientRect()); R.selectNodeContents(row); for (const q of R.getClientRects()) if (q.width > 0.5) put('line', q); }
    for (const s of ed.querySelectorAll('.wz-seam')) put('seam', s.getBoundingClientRect());
    for (const m of ed.parentElement.querySelectorAll('.wz-pb-marks i')) put('mark', m.getBoundingClientRect());
    return { out, chunks: ed.querySelectorAll('.wz-chunk').length, height: o.height, width: o.width };
  })()`);

  for (const theme of THEMES) for (const size of SIZES) for (const mode of ['Draft', 'Revise']) {
    const tag = `${theme} ${size.w} ${mode}`;
    if (!(await open(theme, size, mode, null))) { ok(`${tag}: the Page opens`, false); continue; }
    const flat = await boxes();
    await open(theme, size, mode, { at: 6, size: 4 });
    const cut = await boxes();
    const count = (b, w) => b.out.filter((x) => x[0] === w).length;
    let worst = null;
    for (let i = 0; i < Math.max(flat.out.length, cut.out.length); i++) {
      const a = flat.out[i], b = cut.out[i];
      const d = !a || !b || a[0] !== b[0] ? 999 : Math.max(Math.abs(a[1] - b[1]), Math.abs(a[2] - b[2]), Math.abs(a[3] - b[3]), Math.abs(a[4] - b[4]));
      if (d > (worst?.d ?? 1)) worst = { i, d, today: a, chunked: b };
    }
    ok(`${tag}: no line, seam or mark moves by more than a pixel (${count(flat, 'line')} lines, ${count(flat, 'seam')} seams, ${cut.chunks} chunks)`,
      flat.chunks === 0 && cut.chunks > 10 && count(flat, 'line') > 60 && !worst && Math.abs(flat.height - cut.height) <= 1, worst ?? { chunks: [flat.chunks, cut.chunks], height: [flat.height, cut.height] });
    fs.writeFileSync(path.join(dir, `${theme}-${size.w}-${mode}.png`), Buffer.from((await app.cdp('Page.captureScreenshot', { format: 'png' })).data, 'base64'));
  }
});

const failed = checks.filter((c) => !c.pass);
console.log(`\nFIX-DRAFT-CHUNKS-LOOK VERIFY: ${failed.length ? `FAIL — ${failed.length}/${checks.length} failed` : `PASS (${checks.length} checks)`}`);
if (failed.length) process.exitCode = 1;
