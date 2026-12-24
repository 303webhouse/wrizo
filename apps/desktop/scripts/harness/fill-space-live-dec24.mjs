// FILL THIS SPACE, AND A LONG TABLE'S HEADS IN PUBLISH, LIVE (MOBILE-B; Fable, Dec 24, 5:45 am; figures-build-brief-dec23.md F2). Machina at 2560 then 1366, then the other three. Real presses.
// The Page is made to measure: one-line paragraphs are counted on a first opening, so a table of twelve rows meets the page's foot with room for six lines.
//   L1  in Revise, between the two pages: "Table 1 starts the next page." and Fill This Space; her words hold none of it
//   L2  the press moves the table down past the paragraphs that fit whole: the same lines in a new order, the app's notice says so with Undo
//   L3  Undo puts her words back letter for letter
//   L4  in Publish the line and the press stand at the foot of page 1, and the press does the same there
//   L5  a heading after the table: no line, no press
//   L6  room for less than three lines: no line, no press
//   L7  a table longer than a page says its column names again at the head of the next page in Publish, drawn: no words of hers more
//   L8  each of Arbor, Flux and Nomad shows the line and the press in Revise
//   L9  a Page with no number, header or footer has no seam in Revise, so no line and no press there; Publish has both (Fable, Dec 24)
// FRAMES: $RUNNER_TEMP/suite/mobile-b-frames (else the OS temp): MOBILE-B-fill-<theme>-<width>-<screen>.jpg.
// Run:  node apps/desktop/scripts/harness/fill-space-live-dec24.mjs   (on the runner; a box turn on this machine)
import { mkdirSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { withHarness } from '../runtime-verify.mjs';

Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = JSON.stringify;
const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${detail ? `  [${(typeof detail === 'string' ? detail : J(detail)).slice(0, 900)}]` : ''}`); };
const WANT = 9;
const FRAMES = path.join(process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite') : os.tmpdir(), 'mobile-b-frames');
mkdirSync(FRAMES, { recursive: true });

// a page number at the foot: the pages of Revise have their seams, and the line stands in one (a Page with no number, header or footer shows no seam: L9)
const NUMBERED = { margins: 'normal', lineSpacing: 1.6, pageNumbers: { on: true, placement: 'bottom-center' }, headers: { on: false, text: '' }, footers: { on: false, text: '' } };
const para = (i) => `Line ${i} of the tide.`;
const paras = (from, n) => Array.from({ length: n }, (_, i) => para(from + i));
const table = (rows) => ['```figure:table Boats in the harbour', '| Name | Year |', '| --- | --- |', ...Array.from({ length: rows }, (_, i) => `| Boat ${i + 1} | ${1900 + i} |`), '```'].join('\n');
const page = (before, tableRows, after, head = false) => [...paras(1, before), table(tableRows), ...(head ? ['## The next part'] : []), ...paras(before + 1, after)].join('\n\n');

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const until = (cond, label, timeout = 20000) => app.waitFor(cond, { label, timeout }).then(() => true, () => false);
  const press = async (sel, wait = 800) => {
    const p = await ev(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return null; e.scrollIntoView({ block: 'center' }); const r = e.getBoundingClientRect(); if (!r.width || !r.height) return null; const x = Math.round(r.left + r.width / 2), y = Math.round(r.top + r.height / 2); const hit = document.elementFromPoint(x, y); return hit && (hit === e || e.contains(hit)) ? { x, y } : null; })()`);
    if (!p) return false;
    await app.mouseMove(p.x, p.y); await app.mouseDown(p.x, p.y); await app.mouseUp(p.x, p.y); await sleep(wait);
    return true;
  };
  const frame = async (name) => writeFileSync(path.join(FRAMES, `MOBILE-B-fill-${name}.jpg`), Buffer.from((await app.cdp('Page.captureScreenshot', { format: 'jpeg', quality: 82 })).data, 'base64'));
  const fresh = async () => { await ev('window.__was = 1; null'); await app.reload(); await app.waitFor("!window.__was && document.readyState === 'complete' && typeof window.wrizoCreateJournalPage === 'function' && !!window.wrizoTheme", { label: 'a fresh app', timeout: 60000 }); };
  let n = 0;
  const open = async (text, { theme = 'machina', width = 2560, height = 1250, mode = 'revise', numbers = true } = {}) => {
    const id = `fs-${Date.now().toString(36)}-${++n}`;
    await app.emulateDpr(1, width, height);
    await ev("location.hash = '#/'; null"); await sleep(300);
    await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-first-run-done','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); null");
    await fresh();
    await ev(`(() => { const W = window; const d = W.wrizoCreateDrawer('The Salt Road'); const a = W.wrizoCreateProject('Harbour'); W.wrizoSetProjectDrawer(a.id, d.id);
      W.wrizoCreateJournalPage({ id: ${J(id)}, text: ${J(text)}, projectId: a.id, origin: 'project', source: 'page', createdAt: '2026-04-01T00:00:00.000Z' });
      if (${J(numbers)}) W.wrizoPatchEntry(${J(id)}, { pageSettings: ${J(NUMBERED)} });
      localStorage.setItem('wrizo-mode-page-' + ${J(id)}, ${J(mode)}); W.wrizoFlushNow(); return null; })()`);
    await ev(`window.wrizoTheme.set(${J(theme)}); history.replaceState(null, '', '/?reorg=1&plans=1#/page/${id}'); null`);
    await fresh();
    await until("!!document.querySelector('.forward-only-editor') && !document.querySelector('.wz-splash')", 'the page', 60000);
    await sleep(2200);
    return id;
  };
  const textOf = (id) => ev(`(() => { window.wrizoFlushNow(); return JSON.parse(localStorage.getItem('writer-studio-journal-entries')).find((e) => e.id === ${J(id)}).text; })()`);
  const BREAKS = 'window.wrizoPageBreaks()';
  const FILL = "(() => { const f = document.querySelector('.forward-only-editor [data-fill]'); return f ? [getComputedStyle(f.querySelector('[data-fill-line]'), '::before').content, getComputedStyle(f.querySelector('[data-fill-press]'), '::before').content] : null; })()";
  const PUBFILL = "(() => { const f = document.querySelector('.reorg-pub [data-fill]'); return f ? [getComputedStyle(f.querySelector('[data-fill-line]'), '::before').content, getComputedStyle(f.querySelector('[data-fill-press]'), '::before').content] : null; })()";
  const publish = async () => { await ev("document.querySelector('.reorg-top .desk-mode-tab[data-mode-key=\"publish\"]')?.click(); null"); await until("!!document.querySelector('.reorg-pub-words')", 'publish', 10000); await sleep(1500); };
  const run = async (name, fn) => { try { const [pass, detail] = await fn(); ok(name, pass, detail); } catch (e) { ok(name, false, String(e && e.message || e)); } };

  // how many one-line paragraphs a page holds, read from the app's own breaks
  await open(paras(1, 200).join('\n\n'));
  const first = await ev(`(() => { const b = ${BREAKS}.breaks; const t = ${J(paras(1, 200).join('\n\n'))}; return b.length ? t.slice(0, b[0]).split('\\n\\n').length - 1 : 0; })()`);
  const P = Number(first) || 0;
  console.log(`a page holds ${P} one-line paragraphs`);
  const roomy = () => page(P - 6, 12, 12);

  let id = null;
  await run('L1 in Revise the line and the press stand between the pages, and her words hold none of it', async () => {
    id = await open(roomy());
    const fill = await ev(FILL), words = await textOf(id), seen = await ev("document.querySelector('.forward-only-editor').innerText.includes('starts the next page')");
    await ev("document.querySelector('.forward-only-editor [data-fill]')?.scrollIntoView({ block: 'center' }); null"); await sleep(400);
    await frame('machina-2560-revise');
    return [P > 10 && !!fill && fill[0].includes('Table 1 starts the next page.') && fill[1].includes('Fill This Space') && words === roomy() && !seen, { P, fill, seen }];
  });
  await run('L2 the press moves the table past the paragraphs that fit, and the notice says so with Undo', async () => {
    await press('.forward-only-editor [data-fill-press]', 2500);
    const words = await textOf(id), fill = await ev(FILL);
    const same = J(words.split('\n').slice().sort()) === J(roomy().split('\n').slice().sort());
    const at = words.indexOf('```figure:table'), passed = words.slice(0, at).split('\n\n').length - 1 - (P - 6);
    const notice = await ev("(() => { const n = document.querySelector('[data-fill-done]'); return n ? [n.textContent, !!n.querySelector('[data-fill-undo]')] : null; })()");
    await frame('machina-2560-moved');
    return [same && passed >= 1 && passed <= 6 && !!notice && notice[0].includes('Table 1 moved down.') && notice[1] && fill === null, { same, passed, notice, fill }];
  });
  await run('L3 Undo puts her words back letter for letter', async () => {
    await press('[data-fill-done] [data-fill-undo]', 2500);
    const words = await textOf(id);
    return [words === roomy(), { len: words.length, want: roomy().length }];
  });
  await run('L4 in Publish the line and the press stand at the foot of page 1, and the press does the same', async () => {
    const pid = await open(roomy(), { width: 1366, height: 768 });
    await publish();
    const fill = await ev(PUBFILL);
    await ev("document.querySelector('.reorg-pub [data-fill]')?.scrollIntoView({ block: 'center' }); null"); await sleep(400);
    await frame('machina-1366-publish');
    await press('.reorg-pub [data-fill-press]', 2800);
    const words = await textOf(pid), after = await ev(PUBFILL);
    return [!!fill && fill[0].includes('Table 1 starts the next page.') && words !== roomy() && J(words.split('\n').slice().sort()) === J(roomy().split('\n').slice().sort()) && after === null, { fill, moved: words !== roomy(), after }];
  });
  await run('L5 a heading after the table: no line and no press', async () => {
    await open(page(P - 6, 12, 12, true));
    const fill = await ev(FILL), breaks = await ev(`${BREAKS}.breaks.length`);
    return [fill === null && breaks >= 1, { fill, breaks }];
  });
  await run('L6 less than three lines of room: no line and no press', async () => {
    await open(page(P - 1, 12, 12));   // (P - 2 left four lines of room, not two: Fable, Dec 24)
    const fill = await ev(FILL), breaks = await ev(`${BREAKS}.breaks.length`);
    return [fill === null && breaks >= 1, { fill, breaks }];
  });
  await run('L7 a long table says its column names again in Publish, drawn', async () => {
    const long = page(3, 90, 2);
    const pid = await open(long, { width: 1366, height: 768 });
    await publish();
    const heads = await ev("(() => Array.from(document.querySelectorAll('.reorg-pub figure.wz-fig tr[data-pub-heads]'), (r) => [r.textContent, Array.from(r.children, (c) => getComputedStyle(c, '::before').content)]))()");
    await ev("document.querySelector('.reorg-pub tr[data-pub-heads]')?.scrollIntoView({ block: 'center' }); null"); await sleep(400);
    await frame('machina-1366-heads');
    const words = await textOf(pid);
    return [heads.length >= 1 && heads[0][0] === '' && heads[0][1].join().includes('Name') && heads[0][1].join().includes('Year') && words === long, { heads: heads.slice(0, 2) }];
  });
  await run('L8 Arbor, Flux and Nomad show the line and the press in Revise', async () => {
    const got = {};
    for (const theme of ['plateau', 'flux', 'nomad']) {
      await open(roomy(), { theme, width: 1366, height: 768 });
      got[theme] = await ev(FILL);
      await ev("document.querySelector('.forward-only-editor [data-fill]')?.scrollIntoView({ block: 'center' }); null"); await sleep(400);
      await frame(`${theme}-1366-revise`);
    }
    return [Object.values(got).every((g) => !!g && g[1].includes('Fill This Space')), got];
  });
  await run('L9 with no number, header or footer Revise has no seam, so no line and no press; Publish has both', async () => {
    await open(roomy(), { width: 1366, height: 768, numbers: false });
    const revise = await ev(FILL), seams = await ev("document.querySelectorAll('.forward-only-editor .wz-seam').length");
    await publish();
    const pub = await ev(PUBFILL);
    return [revise === null && seams === 0 && !!pub, { revise, seams, pub }];
  });

  const failed = checks.filter((c) => !c.pass).length + (checks.length === WANT ? 0 : 1);
  console.log(`\nFILL-SPACE-LIVE-DEC24 VERIFY: ${failed ? `FAIL - ${failed}/${checks.length} failed` : `PASS (${checks.length} checks)`}`);
  if (failed) process.exitCode = 1;
});
