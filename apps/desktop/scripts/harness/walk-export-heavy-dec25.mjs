// EXPORT's walk with a lot in it (Fable, Dec 25, 2:46: "try one thing with a lot in it"): a feature-length screenplay, a long paper with headings and footnotes, and a
// Project of 300 Pages, each out and (where a file can be brought back) back in, with the time each step takes and the longest the screen stood still. A driver, not a check.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1', WS_RAIL_GROWS: '1', WS_ACCOUNT_FOLD: '1', WS_FLOURISH: '1', WS_KEEP_BOOK: '1', WS_LANDING: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const J = (v) => JSON.stringify(v);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const OUT = process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite') : path.join(os.tmpdir(), 'walk-out');
const FRAMES = path.join(OUT, 'frames'), FILES = path.join(OUT, 'files');
const SPEECH = 'We could wait for the tide, but it will not wait for us, and the boat is the only thing left that the water has not taken back.';
const ACTION = 'The lamp turns. Rain runs down the glass and she does not look up from the ledger while the wind leans on the door.';
const PARA = 'A keeper trimmed the wick every four hours and wrote in the log what the weather did and which boats came home, and on the nights when none did she wrote that too, without comment, in the same careful hand, because the log was for the light and not for her. ';

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const at = (sel) => ev(`(() => { const e = [...document.querySelectorAll(${J(sel)})].find((x) => x.getClientRects().length); if (!e) return null; e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; })()`);
  const press = async (sel, wait = 800) => { let p = null; for (let i = 0; i < 25 && !p; i += 1) { p = await at(sel); if (!p) await sleep(200); } if (!p) { console.log(`MISS ${sel}`); return false; } await app.mouseMove(p.x, p.y); await sleep(40); await app.mouseDown(p.x, p.y); await app.mouseUp(p.x, p.y); await sleep(wait); return true; };
  const until = async (cond, ms = 60000) => { const t = Date.now(); while (Date.now() - t < ms) { if (await ev(cond)) return Date.now() - t; await sleep(50); } return -1; };
  const shot = async (name) => { fs.mkdirSync(FRAMES, { recursive: true }); const s = await app.cdp('Page.captureScreenshot', { format: 'png' }); fs.writeFileSync(path.join(FRAMES, `${name}.png`), Buffer.from(s.data ?? s.result?.data, 'base64')); };
  const watch = () => ev("window.__long = []; if (!window.__lo) { window.__lo = new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__long.push(Math.round(e.duration)); }); window.__lo.observe({ type: 'longtask' }); } null");
  const longest = () => ev("(() => { const a = window.__long || []; return { max: a.length ? Math.max(...a) : 0, total: a.reduce((s, x) => s + x, 0), n: a.length }; })()");
  const download = async (name, act) => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'walk-'));
    await app.enableDownloads(dir);
    const t = Date.now();
    await act();
    while (Date.now() - t < 120000) {
      await sleep(100);
      const names = fs.readdirSync(dir).filter((x) => !x.endsWith('.crdownload'));
      if (names.length) { const ms = Date.now() - t; await sleep(300); const keep = path.join(FILES, name); fs.mkdirSync(keep, { recursive: true }); fs.copyFileSync(path.join(dir, names[0]), path.join(keep, names[0])); return { file: path.join(keep, names[0]), ms, size: fs.statSync(path.join(dir, names[0])).size }; }
    }
    return { file: null, ms: -1, size: 0 };
  };
  const give = async (file) => {
    const doc = await app.cdp('DOM.getDocument', { depth: -1 });
    const node = await app.cdp('DOM.querySelector', { nodeId: doc.root?.nodeId ?? doc.result.root.nodeId, selector: '[data-import-file-input]' });
    const nodeId = node.nodeId ?? node.result?.nodeId;
    if (!nodeId) return false;
    await app.cdp('DOM.setFileInputFiles', { nodeId, files: [file] });
    return true;
  };
  const openWindow = async (tag) => {
    await watch();
    const t = Date.now();
    await app.keyCombo('e', { shift: true });
    const shown = await until("!!document.querySelector('[data-export-window]')", 60000);
    const ready = await until("!!document.querySelector('[data-export-window] [data-export-go]:not([disabled]):not([aria-disabled=\"true\"])')", 90000);
    await sleep(1200);
    console.log(`TIME ${tag} window shown ${shown} ms, ready ${shown < 0 || ready < 0 ? -1 : Date.now() - t - 1200} ms, stood still ${J(await longest())}`);
  };
  const way = async (tag, id) => {
    await press(`[data-export-way="${id}"] .wz-export-pick`, 1500);
    await watch();
    const got = await download(tag, () => press('[data-export-go]', 100));
    console.log(`TIME ${tag} ${id} file ${got.ms} ms, ${got.size} bytes, stood still ${J(await longest())}`);
    await sleep(800);
    if (!(await ev("!!document.querySelector('[data-export-window]')"))) await openWindow(`${tag}-again`);
    return got;
  };
  const bring = async (tag, file) => {
    await ev("location.hash = '#/import'; null");
    await until("!!document.querySelector('[data-import-open], .import-binder')", 15000);
    if (await ev("!!document.querySelector('.import-binder')")) { console.log(`NOTE ${tag} asked which project: ${await ev("[...document.querySelectorAll('.import-binder')].map((b) => b.textContent.trim()).join(' | ')")}`); await press('.import-binder', 1500); }
    await watch();
    const t = Date.now();
    await give(file);
    await sleep(900);
    if (await ev("!!document.querySelector('.import-binder')")) { console.log(`NOTE ${tag} asked which project: ${await ev("[...document.querySelectorAll('.import-binder')].map((b) => b.textContent.trim()).join(' | ')")}`); await press('.import-binder', 1500); }
    const plan = await until("!!document.querySelector('[data-file-go], [data-file-refused]')", 90000);
    console.log(`TIME ${tag} read ${plan} ms, stood still ${J(await longest())}`);
    await shot(`${tag}-plan`);
    if (!(await ev("!!document.querySelector('[data-file-go]:not([disabled])')"))) { console.log(`NOTE ${tag}: ${await ev("document.querySelector('[data-file-refused], [data-file-go]')?.textContent || 'nothing'")}`); return false; }
    await watch();
    await press('[data-file-go]', 100);
    const done = await until("!!document.querySelector('[data-file-done]')", 120000);
    console.log(`TIME ${tag} made ${done} ms (since the file ${Date.now() - t} ms), stood still ${J(await longest())}`);
    await shot(`${tag}-made`);
    return true;
  };
  const rows = () => ev("(() => { window.wrizoFlushNow?.(); let all = []; try { all = JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]'); } catch {} return all.filter((e) => !e.deletedAt && e.pageType !== 'board').map((e) => ({ id: e.id, type: e.pageType ?? null, words: (e.text || '').split(/\\s+/).filter(Boolean).length, script: (e.script?.scenes ?? []).flatMap((s) => [s.heading, ...s.body].filter(Boolean)).map((x) => x.t + ':' + x.text).join('|') })); })()");

  for (const [look, w, h] of [['machina', 1366, 768], ['plateau', 2560, 1250]]) {
    const tag = `${look}-${w}`;
    console.log(`\n===== ${tag} =====`);
    await app.emulateDpr(1, w, h);
    await app.goto('/journal');
    await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete', '1'); localStorage.setItem('wrizo-splash-hold', '50'); null");
    await app.reload();
    await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'the seams', timeout: 30000 });
    await ev(`window.wrizoTheme?.set(${J(look)}); window.machina2Clock?.('23:00'); null`);

    // ---- the screenplay: 300 scenes, about 110 pages ----
    const scenes = [];
    for (let i = 0; i < 300; i += 1) {
      const h0 = { id: `s${i}`, t: 'scene', text: `INT. ROOM ${i + 1} - NIGHT` };
      scenes.push({ id: h0.id, heading: h0, body: [{ id: `s${i}a`, t: 'action', text: ACTION }, { id: `s${i}c1`, t: 'character', text: 'MARA' }, { id: `s${i}d1`, t: 'dialogue', text: SPEECH }, { id: `s${i}c2`, t: 'character', text: 'THEO' }, { id: `s${i}d2`, t: 'dialogue', text: SPEECH }] });
    }
    await ev(`(() => { window.wrizoCreateJournalPage({ id: 'heavy-script', text: 'INT. ROOM 1 - NIGHT', pageType: 'script', origin: 'loose', source: 'page', createdAt: '2026-04-02T00:00:00.000Z' }); window.wrizoPatchEntry('heavy-script', { script: ${J({ v: 1, scenes })} }); window.wrizoFlushNow(); return true; })()`);
    await ev("location.hash = '#/page/heavy-script'; null");
    console.log(`TIME ${tag} script opens ${await until("document.querySelectorAll('.script-el').length > 100", 90000)} ms`);
    await sleep(2500);
    await openWindow(`${tag}-script`);
    await shot(`${tag}-script-window`);
    const fdx = await way(`${tag}-script`, 'fdx');
    await way(`${tag}-script`, 'pdf-page');
    await way(`${tag}-script`, 'fountain');
    await app.key('Escape'); await sleep(800);
    const before = await rows();
    if (fdx.file) await bring(`${tag}-script-fdx`, fdx.file);
    const made = (await rows()).filter((r) => !before.some((b) => b.id === r.id));
    const mine = before.find((r) => r.id === 'heavy-script');
    console.log(`SAME ${tag} script back: ${J({ made: made.length, same: made.length === 1 && made[0].script === mine?.script, lines: made[0]?.script.split('|').length, of: mine?.script.split('|').length })}`);

    // ---- the paper: 300 paragraphs, a heading every ten, a footnote every twenty ----
    const lines = [], notes = [];
    lines.push('# Keeping the Light');
    for (let i = 0; i < 300; i += 1) {
      if (i % 10 === 0) lines.push(`## Part ${i / 10 + 1}`);
      if (i % 20 === 5) { const n = notes.length + 1; lines.push(`${PARA.trim()}[^${n}]`); notes.push(`[^${n}]: County archive, log ${n}.`); }
      else lines.push(PARA.trim());
    }
    const paper = `${lines.join('\n')}\n\n${notes.join('\n')}`;
    await ev(`(() => { window.wrizoCreateJournalPage({ id: 'heavy-paper', text: ${J(paper)}, pageType: 'paper', origin: 'loose', source: 'page', createdAt: '2026-04-03T00:00:00.000Z' }); window.wrizoFlushNow(); return true; })()`);
    await ev("location.hash = '#/page/heavy-paper'; null");
    console.log(`TIME ${tag} paper opens ${await until("!!document.querySelector('.forward-only-editor') && (document.querySelector('.forward-only-editor').innerText || '').length > 5000", 90000)} ms`);
    await sleep(2500);
    await openWindow(`${tag}-paper`);
    await shot(`${tag}-paper-window`);
    const docx = await way(`${tag}-paper`, 'docx');
    await way(`${tag}-paper`, 'pdf');
    await app.key('Escape'); await sleep(800);
    const before2 = await rows();
    if (docx.file) await bring(`${tag}-paper-docx`, docx.file);
    const made2 = (await rows()).filter((r) => !before2.some((b) => b.id === r.id));
    console.log(`SAME ${tag} paper back: ${J({ made: made2.length, words: made2.reduce((s, r) => s + r.words, 0), of: before2.find((r) => r.id === 'heavy-paper')?.words })}`);

    // ---- a Project of 300 Pages, out whole ----
    await ev(`(() => { const W = window, d = W.wrizoCreateDrawer('The Keeper'), p = W.wrizoCreateBinder('Three Hundred Nights', 'thesis', d.id, 'academic');
      for (let i = 0; i < 300; i += 1) W.wrizoCreateJournalPage({ id: 'night-' + i, text: 'Night ' + (i + 1) + '\\n' + ${J(PARA)}, origin: 'project', source: 'page', projectId: p.id, orderIndex: i, createdAt: '2026-04-04T00:00:00.000Z' });
      W.wrizoFlushNow(); return true; })()`);
    await ev("location.hash = '#/page/night-0'; null");
    console.log(`TIME ${tag} night-0 opens ${await until("!!document.querySelector('.forward-only-editor') && (document.querySelector('.forward-only-editor').innerText || '').includes('Night 1')", 90000)} ms`);
    await sleep(2500);
    await openWindow(`${tag}-project`);
    await shot(`${tag}-project-window-page`);
    await watch();
    const scoped = await press('[data-export-window] [data-export-scope-pick="project"]', 100);
    const ready = await until("!!document.querySelector('[data-export-window] [data-export-go]:not([disabled])')", 90000);
    await sleep(2000);
    console.log(`TIME ${tag} This Project pressed ${scoped}, ready ${ready} ms, stood still ${J(await longest())}`);
    await shot(`${tag}-project-window`);
    await way(`${tag}-project`, 'docx');
    await app.key('Escape'); await sleep(800);
  }
}, { label: 'walk-export-heavy' });
console.log('WALK-EXPORT-HEAVY-DEC25 VERIFY: PASS (walked)');
