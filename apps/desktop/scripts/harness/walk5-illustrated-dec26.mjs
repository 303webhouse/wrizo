// WALK 5 (INK; Fable's 2:30 list, "yes" at 2:53, Dec 26): AN ILLUSTRATED CHAPTER, START TO FINISH. An empty account, Draft; a drawing with the Ink tab; a Table, a Chart and a Picture from Figures;
// her sentences point at them; she moves one; out as Word, PDF and a Web Page. Machina and Nomad at 1366, frames numbered by the list. Not a gate: it prints what happened at each step and saves the files,
// and a person reads them. Run: node scripts/harness/walk5-illustrated-dec26.mjs (from apps/desktop, after the web build)
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { menuAt } from '../menu-at.mjs';
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms)), J = JSON.stringify;
const FRAMES = process.env.WS_FRAMES || (process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite', 'frames') : '');
const DIR = fs.mkdtempSync(path.join(process.env.RUNNER_TEMP || os.tmpdir(), 'walk5-'));
const ED = '.forward-only-editor';
let steps = 0, broke = 0;

/** A stored zip's files, by name. */
function unzip(b) {
  const out = {};
  for (let at = 0; at + 30 <= b.length && b.readUInt32LE(at) === 0x04034b50;) {
    const size = b.readUInt32LE(at + 18), n = b.readUInt16LE(at + 26), x = b.readUInt16LE(at + 28);
    out[b.slice(at + 30, at + 30 + n).toString()] = b.slice(at + 30 + n + x, at + 30 + n + x + size).toString('utf8');
    at += 30 + n + x + size;
  }
  return out;
}

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const until = (cond, label, timeout = 15000) => app.waitFor(cond, { label, timeout }).then(() => true, () => false);
  const at = (sel) => ev(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return null; e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(); return r.width && r.height ? { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) } : null; })()`);
  const press = async (sel, wait = 600) => { const p = await at(sel); if (!p) return false; await app.mouseMove(p.x - 6, p.y - 6); await app.mouseMove(p.x, p.y); await sleep(500); await app.mouseDown(p.x, p.y); await app.mouseUp(p.x, p.y); await sleep(wait); return true; };
  const tapAt = async (p, wait = 600) => { if (!p) return false; await app.mouseMove(p.x - 6, p.y - 6); await app.mouseMove(p.x, p.y); await sleep(500); await app.mouseDown(p.x, p.y); await app.mouseUp(p.x, p.y); await sleep(wait); return true; };
  /** A shown button by its word or name, inside `root`. */
  const named = (root, re) => ev(`(() => { const re = new RegExp(${J(re)}, 'i'); const all = [...document.querySelectorAll(${J(root)} + ' button, ' + ${J(root)} + ' [role=button], ' + ${J(root)} + ' a')];
    const e = all.find((b) => { const r = b.getBoundingClientRect(); return r.width && r.height && getComputedStyle(b).visibility !== 'hidden' && (re.test((b.getAttribute('aria-label') || '').trim()) || re.test(b.textContent.trim())); });
    if (!e) return null; e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) }; })()`);
  let room = 'machina';
  const frame = async (n, name) => { if (!FRAMES) return; const shot = await app.cdp('Page.captureScreenshot', { format: 'png' }); fs.mkdirSync(FRAMES, { recursive: true }); fs.writeFileSync(path.join(FRAMES, `walk5-${room}-${String(n).padStart(2, '0')}-${name}.png`), Buffer.from(shot.data ?? shot.result?.data, 'base64')); };
  const say = (n, what, got) => console.log(`STEP ${room} ${String(n).padStart(2, '0')} ${what} :: ${J(got).slice(0, 900)}`);
  const step = async (n, name, what, run) => {
    steps += 1;
    try { say(n, what, await run()); } catch (e) { broke += 1; say(n, `${what} BROKE`, String(e && e.message ? e.message : e).slice(0, 400)); }
    await frame(n, name).catch(() => {});
  };
  const menu = async (side, tab) => { await app.mouseMove(side === 'left' ? 140 : 1220, 420); await sleep(500); return menuAt(app, side, tab); };
  const stored = () => ev(`(() => { const all = JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]'); const live = all.filter((e) => !e.deletedAt && e.source === 'page' && e.pageType !== 'board'); const e = live.sort((a, b) => String(b.updatedAt).localeCompare(String(a.updatedAt)))[0]; return e ? { id: e.id, text: e.text, strokes: (e.strokes || []).length, pages: live.length } : null; })()`);
  const caretAtEnd = () => ev(`(() => { const ed = document.querySelector('${ED}'); if (!ed) return false; ed.focus(); const r = document.createRange(); r.selectNodeContents(ed); r.collapse(false); const s = getSelection(); s.removeAllRanges(); s.addRange(r); return true; })()`);
  const clickEnd = async () => { await caretAtEnd(); await sleep(150); return ev(`(() => { const a = document.activeElement; return !!a && a.matches('${ED}'); })()`); };
  const setFiles = async (selector, files) => { const doc = await app.cdp('DOM.getDocument', { depth: 0 }); const node = await app.cdp('DOM.querySelector', { nodeId: doc.root.nodeId, selector }); if (!node.nodeId) return false; await app.cdp('DOM.setFileInputFiles', { nodeId: node.nodeId, files }); return true; };
  const mouse = (type, x, y) => app.cdp('Input.dispatchMouseEvent', { type, x, y, button: 'left', buttons: type === 'mouseReleased' ? 0 : 1, clickCount: 1, pointerType: 'mouse' });
  const drag = async (pts) => { await mouse('mousePressed', pts[0][0], pts[0][1]); for (const p of pts.slice(1)) { await mouse('mouseMoved', p[0], p[1]); await sleep(16); } await mouse('mouseReleased', pts.at(-1)[0], pts.at(-1)[1]); await sleep(350); };

  for (room of ['machina', 'nomad']) {
    await app.emulateDpr(1, 1366, 768);
    await app.goto('/');
    await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','4'); null");
    await app.reload();
    await until("typeof window.wrizoTheme === 'object' && !document.querySelector('.wz-splash')", 'the app', 45000);
    await ev(`window.wrizoTheme.set(${J(room)}); history.replaceState(null, '', '/?reorg=1#/'); null`);
    await app.reload();
    await until("typeof window.wrizoTheme === 'object' && !document.querySelector('.wz-splash') && document.body.innerText.trim().length > 3", 'the first screen', 45000);
    await sleep(1500);
    await ev("if (!window.__off) { window.__off = 1; const real = window.fetch.bind(window); window.fetch = (u, o) => (String(u && u.url ? u.url : u).includes('/api/file') ? Promise.reject(new TypeError('offline')) : real(u, o)); } null");

    await step(1, 'empty', 'an empty account opens', async () => ev("(() => ({ hash: location.hash, theme: document.documentElement.getAttribute('data-theme'), buttons: [...document.querySelectorAll('button')].filter((b) => b.getBoundingClientRect().width).map((b) => (b.getAttribute('aria-label') || b.textContent).trim()).slice(0, 14) }))()"));

    await step(2, 'page', 'she starts a page', async () => {
      // a first-run card, if one stands, is passed the way she would pass it
      for (let i = 0; i < 4 && !(await ev(`!!document.querySelector('${ED}')`)); i += 1) {
        if (!(await press('.wz-arrival .wz-primary', 1500))) { const p = await named('body', '^(write|start writing|start|begin|skip|continue|new page)'); if (!(await tapAt(p, 1500))) break; }
      }
      const there = await ev(`!!document.querySelector('${ED}')`);
      if (!there) { await ev("localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-first-run-done','1'); history.replaceState(null, '', '/?reorg=1#/'); null"); await app.reload(); await until("!!document.querySelector('.wz-arrival .wz-primary')", 'arrival'); await press('.wz-arrival .wz-primary', 1800); }
      return { pressedOnItsOwn: there, hash: await ev('location.hash'), mode: await ev("document.querySelector('.desk-mode-strip [aria-pressed=true], .desk-mode-strip .active, .desk-mode-strip [aria-current]')?.getAttribute('data-mode-key') ?? null"), editor: await ev(`!!document.querySelector('${ED}')`) };
    });

    await step(3, 'typed', 'she types a chapter', async () => {
      await caretAtEnd();
      await app.typeKeys('The Harbour\nThe boat came in before light, low in the water, and nobody on the quay would say what was in it.\nMaren counted the crates twice. The second count was short by one, and she wrote both numbers down.\nThe harbour master wanted the manifest, and the captain said there had never been one. He said it kindly, the way a man talks to a child who has asked for the moon. Behind him two of the crew were lifting the last of the salt, and a third stood with a hand on the hatch.\nShe did not argue. She had learned on this quay that a short count is a thing you keep to yourself until you know who else has counted, so she put the pencil behind her ear and watched the hatch.\n');
      await sleep(2600);
      const s = await stored();
      return { pages: s?.pages, words: s?.text?.split(/\s+/).filter(Boolean).length, start: s?.text?.slice(0, 40) };
    });

    await step(4, 'draft', 'she goes to Draft', async () => {
      const pressed = await press('.desk-mode-strip [data-mode-key="draft"]', 1200);
      return { pressed, editor: await ev(`!!document.querySelector('${ED}')`), keys: await ev("[...document.querySelectorAll('.desk-mode-strip [data-mode-key]')].map((b) => b.getAttribute('data-mode-key'))") };
    });

    let box = null;
    await step(5, 'drawn', 'the Ink tab, and a boat drawn under the words', async () => {
      const open = await menu('left', 'ink');
      await sleep(900);
      box = await ev(`(() => { const e = document.querySelector('${ED}'), rows = [...e.querySelectorAll('.wz-row')].filter((x) => x.textContent.trim()), last = rows.at(-1); const a = e.getBoundingClientRect(), l = last.getBoundingClientRect(); return { x: Math.round(a.left + 60), y: Math.round(l.bottom + 50), panel: Math.round(document.querySelector('.wz-sliver-panel')?.getBoundingClientRect().right ?? 0) }; })()`);
      const x = Math.max(box.x, box.panel + 40), y = box.y;
      await drag([[x, y + 40], [x + 30, y + 70], [x + 170, y + 72], [x + 210, y + 38], [x, y + 40]]);   // the hull
      await drag([[x + 100, y + 40], [x + 100, y - 20]]);                                                // the mast
      await drag([[x + 102, y - 18], [x + 160, y + 20], [x + 102, y + 26]]);                             // the sail
      await sleep(2600);
      return { menuOpen: open, strokes: (await stored())?.strokes };
    });

    await step(6, 'undo', 'Undo takes the last stroke, and she draws it again', async () => {
      const was = (await stored())?.strokes;
      const p = await named('.wz-sliver-panel', '^undo');
      await tapAt(p, 2800);
      const after = (await stored())?.strokes;
      const x = Math.max(box.x, box.panel + 40), y = box.y;
      await drag([[x + 102, y - 18], [x + 160, y + 20], [x + 102, y + 26]]);
      await sleep(2600);
      return { undoFound: !!p, was, after, again: (await stored())?.strokes };
    });

    await step(7, 'wrote-on', 'back to the Text menu, and she writes under it', async () => {
      const open = await menu('left', 'text');
      const clicked = await clickEnd();
      await app.typeKeys('\nBy noon the harbour master had a list of his own.\n');
      await sleep(2600);
      const s = await stored();
      return { menuOpen: open, clicked, strokes: s?.strokes, tail: s?.text?.slice(-90) };
    });

    await step(8, 'find-table', 'she asks Find for a table', async () => {
      await clickEnd(); await app.key('Enter');
      await menu('left', 'text');
      const tabs = await ev("[...document.querySelectorAll('[id^=wz-sliver-tab-]')].map((t) => t.id.replace('wz-sliver-tab-', ''))");
      await app.keyCombo('k'); await until("!!document.querySelector('[data-find-q]')", 'Find', 5000);
      await app.cdp('Input.insertText', { text: 'table' }); await sleep(600);
      const rows = await ev("[...document.querySelectorAll('[data-find-row]')].map((r) => r.getAttribute('data-find-row') + ': ' + r.textContent.trim().slice(0, 50)).slice(0, 8)");
      const took = await press('[data-find-row="figures"]', 1500);
      const lit = await ev("(() => ({ lit: document.querySelector('.wz-lit-once')?.outerHTML.slice(0, 90) ?? null, chips: [...document.querySelectorAll('[data-middle-tab]')].map((b) => b.getAttribute('data-middle-tab')), type: document.querySelector('[data-page-type]')?.value ?? null }))()");
      if (!took) await app.key('Escape');
      return { tabs, rows, took, ...lit };
    });

    await step(9, 'page-setup', 'Page Setup: the Page is a Story, and its middle tab Figures', async () => {
      await menu('left', 'text');
      if (!(await ev("!!document.querySelector('[data-page-type]')"))) await press('[data-text-fold="pagesetup"]', 900);
      const chose = await ev("(() => { const s = document.querySelector('[data-page-type]'); if (!s) return null; const set = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value').set; set.call(s, 'story'); s.dispatchEvent(new Event('change', { bubbles: true })); return s.value; })()");
      await sleep(900);
      const chips = await ev("[...document.querySelectorAll('[data-middle-tab]')].map((b) => b.getAttribute('data-middle-tab'))");
      const took = await press('[data-middle-tab="figures"]', 1500);
      return { chose, chips, took, tabs: await ev("[...document.querySelectorAll('[id^=wz-sliver-tab-]')].map((t) => t.id.replace('wz-sliver-tab-', ''))") };
    });

    await step(10, 'table', 'a Table from Figures, filled in', async () => {
      await clickEnd(); await app.key('Enter');
      const open = await menu('left', 'figures');
      await until("!!document.querySelector('[data-figures] [data-figure-make=table]')", 'the makes');
      const made = await press('[data-figure-make="table"]', 1500);
      // the first cell takes the keys if the app gives them to her; else she presses it
      let cell = await ev("!!document.querySelector('[data-figure-cell-in]')");
      const gaveKeys = cell;
      if (!cell) { const p = await ev(`(() => { const c = document.querySelector('${ED} td, ${ED} th, ${ED} [data-cell]'); if (!c) return null; const r = c.getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) }; })()`); await tapAt(p, 700); cell = await ev("!!document.querySelector('[data-figure-cell-in]')"); }
      if (cell) { await app.typeKeys('Cargo'); await app.key('Tab'); await app.typeKeys('Crates'); await app.key('Tab'); await app.typeKeys('Salt'); await app.key('Tab'); await app.typeKeys('12'); await app.key('Tab'); await app.typeKeys('Wine'); await app.key('Tab'); await app.typeKeys('7'); }
      await sleep(800);
      const cap = await press('[data-figure-caption-in]', 300);
      if (cap) await app.typeKeys('What the boat carried');
      await sleep(2800);
      const s = await stored();
      return { menuOpen: open, made, gaveKeys, cell, caption: cap, table: (s?.text?.match(/```figure:table[\s\S]*?```/) ?? [null])[0], stray: s?.text?.slice(-200) };
    });

    await step(11, 'chart', 'a Chart from Figures', async () => {
      // as she would: the table just made, its tools still up, she presses Chart
      const fromTable = await press('[data-figure-make="chart"]', 1500);
      const gotFromTable = await ev("({ inputs: document.querySelectorAll('[data-chart-name]').length, tableTools: !!document.querySelector('[data-figure-tools=table]'), focus: (document.activeElement?.className ?? '') + ' ' + Object.keys(document.activeElement?.dataset ?? {}).join() })");
      console.log('CHART-FROM-TABLE', room, JSON.stringify({ fromTable, gotFromTable }));
      await press('[data-figure-back]', 700);
      await clickEnd(); await app.key('Enter');
      await menu('left', 'figures');
      const made = await press('[data-figure-make="chart"]', 1500);
      const names = await ev("document.querySelectorAll('[data-chart-name]').length");
      const first = await press('[data-chart-row="0"] [data-chart-name]', 300);
      if (first) { await app.typeKeys('First count'); await app.key('Tab'); await app.typeKeys('41'); await app.key('Tab'); await app.typeKeys('Second count'); await app.key('Tab'); await app.typeKeys('40'); }
      await sleep(900);
      const cap = await press('[data-figure-caption-in]', 300);
      if (cap) await app.typeKeys('The two counts');
      await sleep(2800);
      const s = await stored();
      return { made, names, first, caption: cap, chart: (s?.text?.match(/```figure:chart[\s\S]*?```/) ?? [null])[0] };
    });

    await step(12, 'picture', 'a Picture from a file of hers', async () => {
      const made = await ev(`(() => { const k = document.createElement('canvas'); k.width = 640; k.height = 400; const g = k.getContext('2d'); g.fillStyle = '#2C6E8F'; g.fillRect(0, 0, 640, 400); g.fillStyle = '#E8C547'; g.fillRect(80, 240, 480, 90); g.fillStyle = '#B23A2E'; g.fillRect(300, 80, 20, 160); return k.toDataURL('image/png').split(',')[1]; })()`);
      const file = path.join(DIR, 'harbour.png'); fs.writeFileSync(file, Buffer.from(made, 'base64'));
      await press('[data-figure-back]', 700);
      await clickEnd(); await app.key('Enter');
      await menu('left', 'figures');
      const set = await setFiles('[data-figure-file]', [file]);
      await until(`document.querySelector('${ED}').textContent.includes('file:')`, 'the picture line');
      await sleep(900);
      const cap = await press('[data-figure-caption-in]', 300);
      if (cap) await app.typeKeys('The harbour at dawn');
      await sleep(2800);
      const s = await stored();
      return { set, caption: cap, line: (s?.text?.match(/!\[[^\n]*\]\(file:[^\n]*/) ?? [null])[0], drawn: await ev(`[...document.querySelectorAll('${ED} img')].map((i) => i.naturalWidth)`) };
    });

    await step(13, 'refs', 'her sentences point at them', async () => {
      await press('[data-figure-back]', 700);
      await menu('left', 'text');
      await clickEnd(); await app.key('Enter');
      await app.typeKeys('\nWhat was aboard is in Table 1. The two counts stand side by side in Figure 1, and Figure 2 is the harbour that morning.\n');
      await sleep(2800);
      const s = await stored();
      return { tail: s?.text?.slice(-160), strokes: s?.strokes };
    });

    await step(14, 'moved', 'she moves the picture up, and is told what her sentences still say', async () => {
      await menu('left', 'figures');
      await until("document.querySelectorAll('[data-figure-row]').length >= 3", 'three rows');
      const before = await ev("[...document.querySelectorAll('[data-figure-row]')].map((r) => r.getAttribute('data-figure-row') + ' ' + r.getAttribute('data-figure-kind'))");
      const opened = await press('[data-figure-kind="picture"] [data-figure-open]', 900);
      const ups = [];
      for (let i = 0; i < 2; i += 1) { ups.push(await press('[data-figure-up]', 900)); }
      await press('[data-figure-back]', 1200);
      await sleep(1500);
      const after = await ev("[...document.querySelectorAll('[data-figure-row]')].map((r) => r.getAttribute('data-figure-row') + ' ' + r.getAttribute('data-figure-kind'))");
      const moved = await ev("document.querySelector('[data-figure-moved]')?.innerText ?? null");
      return { before, opened, ups, after, moved };
    });

    await step(15, 'changed', 'Change All', async () => {
      const pressed = await press('[data-figure-change-all]', 1200);
      await sleep(2600);
      const s = await stored();
      return { pressed, tail: s?.text?.slice(-170), order: [...(s?.text ?? '').matchAll(/```figure:(\w+)|!\[[^\n]*\]\(file:/g)].map((m) => m[1] ?? 'picture') };
    });

    await ev(`window.__blobs = []; window.__dl = []; HTMLAnchorElement.prototype.click = function () { window.__dl.push(this.download); };
      const keep = URL.createObjectURL.bind(URL); URL.createObjectURL = (b) => { const u = keep(b); if (b instanceof Blob) window.__blobs.push(b); return u; }; null`);
    const out = async (way, type) => {
      await ev('window.__blobs.length = 0; window.__dl.length = 0; null');
      const pressed = await press(`[data-export-quick="${way}"]`, 500);
      const got = pressed && await until(`window.__blobs.some((b) => b.type.startsWith(${J(type)}))`, `${way} written`, 30000);
      if (!got) return null;
      const r = await ev(`(async () => { const b = window.__blobs.filter((x) => x.type.startsWith(${J(type)})).pop(); const a = new Uint8Array(await b.arrayBuffer()); let s = ''; for (let i = 0; i < a.length; i += 0x8000) s += String.fromCharCode.apply(null, a.subarray(i, i + 0x8000)); return { name: window.__dl.at(-1), data: btoa(s) }; })()`);
      const bytes = Buffer.from(r.data, 'base64');
      if (FRAMES) { fs.mkdirSync(FRAMES, { recursive: true }); fs.writeFileSync(path.join(FRAMES, `walk5-${room}.${way}`), bytes); }
      return { name: r.name, bytes };
    };

    await step(16, 'window', 'the Export window opens', async () => {
      await app.keyCombo('e', { shift: true });
      const open = await until("!!document.querySelector('[data-export-window]')", 'the window', 8000);
      await sleep(1500);
      return { open, ways: await ev("[...document.querySelectorAll('[data-export-way]')].map((w) => w.getAttribute('data-export-way'))") };
    });

    await step(17, 'word', 'out as Word', async () => {
      const w = await out('docx', 'application/vnd');
      if (!w) return { written: false };
      const z = unzip(w.bytes), x = z['word/document.xml'] ?? '';
      const words = [...x.matchAll(/<w:t[^>]*>([^<]*)<\/w:t>/g)].map((m) => m[1]).join('');
      return { name: w.name, media: Object.keys(z).filter((n) => n.startsWith('word/media/')), tables: (x.match(/<w:tbl>/g) ?? []).length, drawings: (x.match(/<w:drawing>/g) ?? []).length, anchored: (x.match(/<wp:anchor/g) ?? []).length, raw: /figure:|\(file:|```/.test(words), words: words.slice(0, 700) };
    });

    await step(18, 'pdf', 'out as PDF', async () => {
      const p = await out('pdf', 'application/pdf');
      if (!p) return { written: false };
      const raw = p.bytes.toString('latin1');
      return { name: p.name, bytes: p.bytes.length, images: (raw.match(/\/Subtype \/Image/g) ?? []).length, pages: (raw.match(/\/Type \/Page\b[^s]/g) ?? []).length };
    });

    await step(19, 'web', 'out as a Web Page, and read in the browser', async () => {
      const h = await out('html', 'text/html');
      if (!h) return { written: false };
      const s = h.bytes.toString('utf8');
      return { name: h.name, bytes: h.bytes.length, images: (s.match(/data:image\/(jpeg|png)/g) ?? []).length, svg: (s.match(/<svg/g) ?? []).length, tables: (s.match(/<table/g) ?? []).length, raw: /figure:|\]\(file:/.test(s) };
    });

    // the web page as her reader sees it, whole
    const page = FRAMES && path.join(FRAMES, `walk5-${room}.html`);
    if (page && fs.existsSync(page)) {
      await step(20, 'web-read', 'the Web Page as a reader sees it', async () => {
        const html = fs.readFileSync(page, 'utf8');
        await ev(`(() => { const f = document.createElement('iframe'); f.id = 'w5read'; f.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;border:0;background:#fff;z-index:99999'; f.srcdoc = ${J(html)}; document.body.append(f); return true; })()`);
        await sleep(1500);
        const tall = await ev("document.getElementById('w5read').contentDocument.documentElement.scrollHeight");
        const got = [];
        for (let i = 0, y = 0; y < tall && i < 4; i += 1, y += 700) {
          await ev(`document.getElementById('w5read').contentWindow.scrollTo(0, ${y}); null`); await sleep(300);
          if (i > 0) await frame(20 + i / 10, `web-read-${i}`);
          got.push(y);
        }
        await ev("document.getElementById('w5read').contentWindow.scrollTo(0, 0); null"); await sleep(300);
        return { tall, shots: got.length };
      });
      await ev("document.getElementById('w5read')?.remove(); null");
    }
    await press('[data-export-close]', 500);
  }
});
console.log(`\nWALK5: ${steps} steps, ${broke} broke`);
process.exit(0);
