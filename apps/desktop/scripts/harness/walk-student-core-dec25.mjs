// EXPORT'S SECOND WALK (Fable, Dec 25, 5:31 pm): the student. New, Paper; a style guide; five sources, one of them from a link; Cite, a footnote, a figure and a chart; the reference
// list; a Title Page; Word and PDF, held against the style. Arbor (MLA) and Flux (APA). A driver, not a check: it presses what a writer would press, keeps a picture of every
// step, says what stood on screen, and keeps every file that went out. Never joined to any train.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import zlib from 'node:zlib';

const { withHarness } = await import('../runtime-verify.mjs');

const J = (v) => JSON.stringify(v);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const OUT = process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite') : path.join(os.tmpdir(), 'walk-out');
const FRAMES = path.join(OUT, 'frames');
const FILES = path.join(OUT, 'files');

/** A small real picture for her figure: a lighthouse on a dark sea, written as a PNG by hand (no package). */
function picture(file) {
  const W = 640, H = 420;
  const rows = [];
  for (let y = 0; y < H; y += 1) {
    const row = Buffer.alloc(1 + W * 3);
    for (let x = 0; x < W; x += 1) {
      let c = y > 300 ? [24, 52, 84] : [180, 205, 228];
      const tower = x > 290 && x < 350 && y > 120 && y <= 330 && Math.abs(x - 320) < 18 + (y - 120) / 18;
      if (tower) c = Math.floor((y - 120) / 40) % 2 ? [196, 64, 52] : [236, 232, 222];
      if (x > 296 && x < 344 && y > 92 && y <= 120) c = [250, 214, 90];
      if (x > 288 && x < 352 && y > 80 && y <= 92) c = [40, 40, 44];
      if (y > 330 && Math.abs(x - 320) < 90 - (y - 330)) c = [88, 80, 72];
      row[1 + x * 3] = c[0]; row[2 + x * 3] = c[1]; row[3 + x * 3] = c[2];
    }
    rows.push(row);
  }
  const table = Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k += 1) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
  const crc = (b) => { let c = 0xffffffff; for (const v of b) c = table[(c ^ v) & 0xff] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
  const chunk = (type, data) => { const head = Buffer.alloc(4); head.writeUInt32BE(data.length, 0); const body = Buffer.concat([Buffer.from(type, 'ascii'), data]); const tail = Buffer.alloc(4); tail.writeUInt32BE(crc(body), 0); return Buffer.concat([head, body, tail]); };
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(W, 0); ihdr.writeUInt32BE(H, 4); ihdr[8] = 8; ihdr[9] = 2; ihdr[10] = 0; ihdr[11] = 0; ihdr[12] = 0;
  fs.writeFileSync(file, Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', zlib.deflateSync(Buffer.concat(rows))), chunk('IEND', Buffer.alloc(0))]));
  return file;
}

export async function walk(look, w, h, guide) {
  const misses = [];
  const tag = `${look}-${w}`;
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    const until = (cond, label, timeout = 15000) => app.waitFor(cond, { label, timeout }).then(() => true, () => false);
    let step = 0;
    const summary = () => ev(`(() => {
      const seen = (e) => { const r = e.getBoundingClientRect(); if (!r.width || !r.height || r.bottom <= 0 || r.top >= innerHeight || r.right <= 0 || r.left >= innerWidth) return false; const s = getComputedStyle(e); return s.visibility !== 'hidden' && Number(s.opacity) > 0.05; };
      const name = (e) => (e.getAttribute('aria-label') || e.textContent || e.getAttribute('title') || '').replace(/\\s+/g, ' ').trim().slice(0, 34);
      const dialogs = [...document.querySelectorAll('[role=dialog], [data-export-window], [data-import-file], [data-cite-box], [data-doc-menu]')].filter(seen).map((d) => d.textContent.replace(/\\s+/g, ' ').trim().slice(0, 600));
      const buttons = [...new Set([...document.querySelectorAll('button, [role=button], a[href], [role=menuitem], [role=tab], [role=radio], [role=option]')].filter(seen).map((e) => name(e) + (e.disabled ? ' (off)' : '')).filter(Boolean))].slice(0, 90);
      const boxes = [...document.querySelectorAll('input, textarea, select')].filter(seen).map((e) => (e.getAttribute('aria-label') || e.getAttribute('placeholder') || e.className || e.type).toString().slice(0, 30) + '=' + String(e.value ?? '').slice(0, 40));
      const says = [...document.querySelectorAll('[role=status], [role=alert], .wz-toast, [data-toast]')].filter(seen).map((e) => e.textContent.replace(/\\s+/g, ' ').trim().slice(0, 160)).filter(Boolean);
      return { hash: location.hash, dialogs, buttons, boxes, says, errors: (window.__errs || []).splice(0) };
    })()`);
    const see = async (name) => {
      step += 1;
      const id = `${tag}-${String(step).padStart(2, '0')}-${name}`;
      const shot = await app.cdp('Page.captureScreenshot', { format: 'png' });
      fs.mkdirSync(FRAMES, { recursive: true });
      fs.writeFileSync(path.join(FRAMES, `${id}.png`), Buffer.from(shot.data ?? shot.result?.data, 'base64'));
      const s = await summary();
      console.log(`SEE ${id} ${s.hash}`);
      for (const d of s.dialogs) console.log(`  DIALOG ${d}`);
      console.log(`  CAN ${s.buttons.join(' | ')}`);
      if (s.boxes.length) console.log(`  BOXES ${s.boxes.join(' | ')}`);
      if (s.says.length) console.log(`  SAYS ${s.says.join(' || ')}`);
      if (s.errors.length) console.log(`  ERRORS ${s.errors.join(' || ')}`);
    };
    const at = (sel, nth = 0) => ev(`(() => { const all = [...document.querySelectorAll(${J(sel)})].filter((e) => { const r = e.getBoundingClientRect(); return r.width && r.height; }); const e = all[${nth} < 0 ? all.length + ${nth} : ${nth}]; if (!e) return null; e.scrollIntoView({ block: 'nearest', inline: 'nearest' }); const r = e.getBoundingClientRect(); const x = r.left + r.width / 2, y = r.top + r.height / 2; const top = document.elementFromPoint(x, y); return { x, y, top: top && (top === e || e.contains(top) || top.contains(e)) ? null : (top ? top.tagName + '.' + String(top.className).slice(0, 40) : 'nothing') }; })()`);
    const clickAt = async (p) => { await app.mouseMove(p.x, p.y); await sleep(60); await app.mouseDown(p.x, p.y); await app.mouseUp(p.x, p.y); };
    const tap = async (sel, { wait = 800, nth = 0, quiet = false } = {}) => {
      let p = null, was = null;
      // uncovered AND still: a drawer that is sliving away still stands under the pointer for a moment, and a press on it lands on the page
      for (let i = 0; i < 20; i += 1) { p = await at(sel, nth); if (p && !p.top && was && Math.abs(was.x - p.x) < 1 && Math.abs(was.y - p.y) < 1) break; was = p && !p.top ? p : null; if (p) await app.mouseMove(p.x + (i % 2 ? 6 : -6), p.y); await sleep(220); }
      if (!p) { if (!quiet) { misses.push(`${sel} absent`); console.log(`MISS ${sel}: absent`); } return false; }
      if (p.top) console.log(`UNDER ${sel}: ${p.top}`);
      await clickAt(p);
      await sleep(wait);
      return true;
    };
    /** press the first thing on screen whose name is this (a button's words or its label) */
    const tapName = async (re, { wait = 800, within = 'body', quiet = false } = {}) => {
      const p = await ev(`(() => { const re = new RegExp(${J(re.source)}, ${J(re.flags)}); const root = document.querySelector(${J(within)}); if (!root) return null; const all = [...root.querySelectorAll('button, [role=button], a[href], [role=menuitem], [role=tab], [role=radio], [role=option], label')]; const e = all.find((x) => { const r = x.getBoundingClientRect(); return r.width && r.height && re.test((x.getAttribute('aria-label') || x.textContent || x.getAttribute('title') || '').replace(/\\s+/g, ' ').trim()); }); if (!e) return null; e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; })()`);
      if (!p) { if (!quiet) { misses.push(`a press named ${re}`); console.log(`MISS named ${re}`); } return false; }
      await clickAt(p);
      await sleep(wait);
      return true;
    };
    const type = async (text, wait = 250) => { await app.typeKeys(text); await sleep(wait); };
    const enter = () => app.key('Enter');
    const entries = async () => { await sleep(2300); return ev("(() => { window.wrizoFlushNow?.(); let all = []; try { all = JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]'); } catch {} return all.filter((e) => !e.deletedAt); })()"); };
    const download = async (name, act) => {
      const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'walk-'));
      await app.enableDownloads(dir);
      await act();
      const deadline = Date.now() + 40000;
      while (Date.now() < deadline) {
        await sleep(200);
        const names = fs.readdirSync(dir).filter((x) => !x.endsWith('.crdownload'));
        if (names.length >= 1) {
          await sleep(600);
          const got = names[0], size = fs.statSync(path.join(dir, got)).size;
          const keep = path.join(FILES, tag);
          fs.mkdirSync(keep, { recursive: true });
          fs.copyFileSync(path.join(dir, got), path.join(keep, `${name}__${got}`));
          console.log(`FILE ${tag} ${name}: ${got} (${size} bytes)`);
          return path.join(keep, `${name}__${got}`);
        }
      }
      console.log(`MISS no file for ${name}`);
      misses.push(`no file for ${name}`);
      return null;
    };
    const setFile = async (selector, file) => {
      const doc = await app.cdp('DOM.getDocument', { depth: -1 });
      const node = await app.cdp('DOM.querySelector', { nodeId: doc.root?.nodeId ?? doc.result.root.nodeId, selector });
      const nodeId = node.nodeId ?? node.result?.nodeId;
      if (!nodeId) { console.log(`MISS the chooser ${selector}`); misses.push(`no chooser ${selector}`); return false; }
      await app.cdp('DOM.setFileInputFiles', { nodeId, files: [file] });
      return true;
    };
    const mark = () => ev("window.__errs = window.__errs || []; if (!window.__marked) { window.__marked = 1; window.addEventListener('error', (e) => window.__errs.push(String(e.message).slice(0, 200))); window.addEventListener('unhandledrejection', (e) => window.__errs.push(String(e.reason).slice(0, 200))); } null");

    // ---- a first visit: nothing on this machine ----
    console.log(`\n===== ${tag} x ${h} (${guide}) =====`);
    // the test server answers any PUT with its own page, which the app would read as "kept"; a picture therefore waits on this device, as with no network
    await app.cdp('Page.addScriptToEvaluateOnNewDocument', { source: "(() => { const real = window.fetch.bind(window); window.fetch = (u, o) => (String(u && u.url ? u.url : u).includes('/api/file') ? Promise.reject(new TypeError('Failed to fetch')) : real(u, o)); })();" });
    await app.emulateDpr(1, w, h);
    await app.goto('/');
    await ev("localStorage.clear(); sessionStorage.clear(); null");
    await app.reload();
    await mark();
    await until("!!document.querySelector('.wz-arrival-write, .wz-home, .forward-only-editor')", 'a first screen', 45000);
    await sleep(2500);
    await see('front-door');
    await tap('.wz-arrival-write', { wait: 2500 });
    if (await ev(`!!document.querySelector('[data-pick-theme="${look}"]')`)) await tap(`[data-pick-theme="${look}"]`, { wait: 2500 });
    const firstWords = 'My paper is about why lighthouse keepers stayed at their posts for so long. I have five sources and a week. The first thing I want to say is that the pay was small and the work never stopped, and yet many of them stayed for decades, some for their whole lives. I think it was the light itself, the sense that someone out there was counting on it, and the small pride of a lamp that never went out on their watch. I also want to look at what the logbooks say, and what their families thought about living at the edge of the land, with the sea on three sides.';
    await tap('.forward-only-editor', { quiet: true, wait: 400 });
    await type(firstWords, 2500);
    await app.mouseMove(w / 2, h - 60); await sleep(500); await app.mouseMove(w / 2 + 40, h - 80); await sleep(900);
    if (!(await tapName(/^Leave Free Write$/i, { quiet: true, wait: 2500 }))) { await app.key('Escape'); await sleep(2000); }
    if (await ev("!!document.querySelector('.wz-intake-pick')")) {
      await tap('.wz-intake-pick', { wait: 3000 });
      await tap(`[data-tile="${look}"]`, { wait: 4000 });
    }
    await mark();
    await see('after-theme');

    const atEnd = async () => {
      await ev("document.querySelector('.forward-only-editor')?.focus(); null");
      for (const t of ['keyDown', 'keyUp']) await app.cdp('Input.dispatchKeyEvent', { type: t, key: 'End', code: 'End', windowsVirtualKeyCode: 35, modifiers: 2 });
      await sleep(300);
    };
    const openNew = async () => {
      if (await tap('[data-new="window"]', { quiet: true, wait: 1000 })) return true;
      await tap('[data-reorg-rail] [data-category="reorg-docs"]', { quiet: true, wait: 1000 });
      if (await tap('[data-new="window"]', { quiet: true, wait: 1000 })) return true;
      await tapName(/^\+?\s*New\b/i, { quiet: true, wait: 1200 });
      return ev("!!document.querySelector('[data-new-window]')");
    };
    const menuOpen = () => ev("document.querySelector('.wz-sliver-grip')?.parentElement?.getAttribute('data-open') === 'true'");
    const openMenu = async () => { if (!(await menuOpen())) await tap('.wz-sliver-grip', { wait: 1500 }); };
    // a press on the tab that already stands open shuts the menu (the edge tabs do both), so it is pressed only when the menu is shut or on another
    const tabTo = async (tab) => {
      await openMenu();
      if (await ev(`document.getElementById('wz-sliver-tab-${tab}')?.getAttribute('aria-selected') === 'true'`)) return true;
      return tap(`#wz-sliver-tab-${tab}`, { wait: 1200 });
    };
    const aa = async (sel) => {
      await tabTo('text');
      return tap(`[data-text-menu] ${sel}`, { wait: 900 });
    };

    // ---- New, Paper ----
    await openNew();
    await see('new-window');
    await tap('[data-new-tile="paper"]', { wait: 2500 });
    await see('new-paper');
    await tap('.forward-only-editor', { quiet: true, wait: 500 });

    // ---- the style guide first, as the assignment says ----
    await tabTo('text');
    await see('text-menu');
    await tap('[data-text-fold="styleguide"]', { wait: 1200 });
    await see('style-guide-list');
    await tap(`[data-style-guide="${guide.toLowerCase()}"]`, { wait: 1500 });
    await see('style-guide-set');
    await app.key('Escape'); await sleep(700);

    // ---- the paper ----
    await atEnd();
    await type('Keeping the Light: Why Keepers Stayed');
    await aa('[data-para-pick="h1"]');
    await atEnd(); await enter();
    await type('Lighthouse keepers in the nineteenth century were paid badly and watched closely, yet many stayed for decades. This paper asks what held them.');
    await enter();
    await type('The Work');
    await aa('[data-para-pick="h2"]');
    await atEnd(); await enter();
    await type('A keeper trimmed the wick every four hours. One wrote in his log that ');
    await app.keyCombo('i'); await type('the sea does not keep hours'); await app.keyCombo('i'); await type(', and neither could he.');
    await enter();
    await type('A light that is left to itself is a light that goes out, and a keeper who sleeps through the night is a keeper who has let the whole coast down, which no one who has seen a wreck will do twice.');
    await aa('[data-format-glyph="quote"]');
    await atEnd(); await enter();
    await type('The pay was small, and the stair was long, and they stayed', 1200);
    await see('paper-typed');

    // ---- five sources, each filled where it lands, each cited ----
    const family = (who) => who.split(',')[0];
    const citeIt = async (who, page) => {
      await atEnd();
      await tabTo('text');
      if (!(await tap('[data-text-cite]', { wait: 1500 }))) return;
      const row = await ev(`(() => { const e = [...document.querySelectorAll('[data-source-card]')].filter((x) => x.getBoundingClientRect().width).find((x) => x.textContent.includes(${J(family(who))})); if (!e) return null; e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + Math.min(14, r.height / 2), words: e.textContent.replace(/\\s+/g, ' ').trim().slice(0, 160) }; })()`);
      if (!row) { console.log(`MISS cite row ${who}`); misses.push(`cite row ${who}`); await see(`cite-list-${family(who)}`); return; }
      console.log(`ROW ${who}: ${row.words}`);
      await app.mouseMove(row.x, row.y); await sleep(500);
      const p = await ev(`(() => { const e = [...document.querySelectorAll('[data-source-card]')].filter((x) => x.getBoundingClientRect().width).find((x) => x.textContent.includes(${J(family(who))})); const b = e?.querySelector('[data-cite-do]'); if (!b) return null; const r = b.getBoundingClientRect(); return r.width ? { x: r.left + r.width / 2, y: r.top + r.height / 2 } : null; })()`);
      if (!p) { console.log(`MISS cite button ${who}`); misses.push(`cite button ${who}`); await see(`cite-list-${family(who)}`); return; }
      await clickAt(p); await sleep(1500);
      await see(`cite-box-${family(who)}`);
      if (await ev("!!document.querySelector('[data-cite-page]')")) {
        if (page) { await tap('[data-cite-page]', { wait: 300 }); await type(page, 300); }
        await enter(); await sleep(1200);
      }
      await see(`cited-${family(who)}`);
    };
    const source = async (values, who) => {
      await tabTo('text');
      if (!(await tap('[data-text-cite]', { wait: 1500 }))) return;
      await see(`cite-list-before-${family(who)}`);
      if (!(await tap('[data-cite-new]', { wait: 2500 }))) return;
      await see(`source-new-${family(who)}`);
      for (const [id, v] of values) {
        if (await tap(`[data-card-field="${id}"] input.wz-cf-value`, { quiet: true, wait: 200 })) await type(v, 150);
        else { console.log(`MISS field ${id}`); misses.push(`field ${id}`); }
      }
      await sleep(1200);
      await see(`source-filled-${family(who)}`);
      await app.key('Escape'); await sleep(900);
      await see(`source-closed-${family(who)}`);
    };
    const SOURCES = [
      [[['src-type', 'Book'], ['src-authors', 'Bell, Ada'], ['src-year', '1998'], ['src-title', 'The Keeper at Night'], ['src-publisher', 'Harbor Press']], 'Bell, Ada', '41'],
      [[['src-type', 'Article'], ['src-authors', 'Ortiz, Rafael; Chen, Mei'], ['src-year', '2019'], ['src-title', 'Wicks and Weather'], ['src-container', 'Journal of Coastal History'], ['src-volume', '12(3)'], ['src-pages', '45-67']], 'Ortiz, Rafael', '52'],
      [[['src-type', 'Web Page'], ['src-year', '2021'], ['src-title', 'Keepers of the Coast'], ['src-container', 'Lighthouse Friends'], ['src-link', 'https://www.lighthousefriends.example/keepers-of-the-coast']], 'Keepers of the Coast', ''],
      [[['src-type', 'Chapter'], ['src-authors', 'Nakamura, Joy'], ['src-editors', 'Price, Sam'], ['src-year', '2004'], ['src-title', 'The Long Stair'], ['src-container', 'Lives at the Light'], ['src-publisher', 'Tide Books'], ['src-pages', '101-120']], 'Nakamura, Joy', '110'],
      [[['src-type', 'Article'], ['src-authors', 'Okafor, Ben'], ['src-year', '2015'], ['src-title', 'Oil and Silence'], ['src-container', 'Maritime Studies'], ['src-volume', '7(1)'], ['src-pages', '5-19'], ['src-link', 'https://doi.org/10.1000/oil.2015.7']], 'Okafor, Ben', '8'],
    ];
    const lead = ['. ', ' One account agrees', '. ', ' Others saw it as duty', '. '];
    for (let i = 0; i < SOURCES.length; i += 1) {
      const [values, who, page] = SOURCES[i];
      await source(values, who);
      await atEnd(); await type(lead[i], 200);
      await citeIt(who, page);
    }
    await atEnd(); await type('.', 800);
    await see('cited-all');

    // ---- a figure and a chart ----
    await atEnd(); await enter();
    const png = picture(path.join(os.tmpdir(), `walk-lighthouse-${tag}.png`));
    await tabTo('figures');
    await see('figures-tab');
    if (await ev("!!document.querySelector('[data-figure-file]')")) await setFile('[data-figure-file]', png);
    await sleep(2500);
    await see('figure-placed');
    if (await tap('[data-figure-caption-in]', { quiet: true, wait: 300 })) await type('A lighthouse on the north shore', 900);
    await see('figure-captioned');
    await tap('[data-figure-back]', { quiet: true, wait: 900 });
    await atEnd(); await enter();
    await tabTo('figures');
    if (await tap('[data-figure-make="chart"]', { wait: 1800 })) {
      await see('chart-new');
      const pairs = [['1850', '410'], ['1870', '520'], ['1890', '640']];
      for (let i = 0; i < pairs.length; i += 1) {
        if (await tap(`[data-chart-row="${i}"] [data-chart-name]`, { quiet: true, wait: 200 })) await type(pairs[i][0], 150);
        if (await tap(`[data-chart-row="${i}"] [data-chart-number]`, { quiet: true, wait: 200 })) await type(pairs[i][1], 150);
      }
      if (await tap('[data-chart-col="number"]', { quiet: true, wait: 200 })) { await app.keyCombo('a'); await type('Dollars a year', 200); }
      if (await tap('[data-figure-caption-in]', { quiet: true, wait: 300 })) await type('Keepers pay by year', 900);
      await see('chart-filled');
      await tap('[data-figure-back]', { quiet: true, wait: 900 });
    }
    await see('figures-done');
    await atEnd(); await enter();
    await type('Pay rose slowly over the century.', 600);

    // ---- a footnote, last: what is typed after a note line is read as words, not as more of the page ----
    await atEnd();
    await aa('[data-note-pick="footnote"]');
    await type('Keeper logs are held in the county archive.', 1200);
    await see('footnote');
    await app.key('Escape'); await sleep(600);

    // ---- the reference list ----
    await tabTo('parts');
    await see('sections');
    await tap('[data-doc-menu-item="special"]', { wait: 1000 });
    await see('sections-more');
    if (await tap('[data-special-pick="sources"]', { wait: 2500 })) await see('reference-list');
    // ---- the Title Page ----
    await tabTo('parts');
    await tap('[data-doc-menu-item="special"]', { wait: 1000 });
    await tap('[data-special-pick="title"]', { wait: 2500 });
    // she opens it from the list, as a writer would
    const tid = await ev("[...document.querySelectorAll('[data-part-row]')].find((e) => /Title Page/.test(e.textContent))?.getAttribute('data-part-row') || ''");
    if (tid) await tap(`[data-part-row="${tid}"]`, { wait: 2500 });
    await see('title-page');
    for (const [field, value] of [['contact', 'Sam Rivers'], ['title', 'Keeping the Light'], ['author', 'Sam Rivers']]) {
      if (await tap(`[data-lens="title"] [data-field="${field}"]`, { quiet: true, wait: 250 })) await type(value, 200);
      else { console.log(`MISS title field ${field}`); misses.push(`title field ${field}`); }
    }
    await see('title-page-filled');
    await see('sections-after');
    console.log(`PARTS ${J(await ev("[...document.querySelectorAll('[data-part-row]')].map((e) => e.getAttribute('data-part-row') + ':' + e.textContent.replace(/\\s+/g, ' ').trim().slice(0, 60))"))}`);

    const all = await entries();
    for (const e of all.filter((x) => x.pageType !== 'board')) console.log(`ENTRY ${J({ id: e.id, type: e.pageType, name: e.pageSettings?.name ?? null, title: e.title ?? null, text: (e.text || '').slice(0, 2000), marks: e.marks ?? null, settings: e.pageSettings ?? null })}`);
    for (const b of all.filter((x) => x.pageType === 'board')) console.log(`BOARD ${b.id} ${J((b.boxes || []).filter((x) => x.fields).map((x) => x.fields)).slice(0, 2400)}`);

    // ---- out: Word and PDF ----
    await app.key('Escape'); await sleep(900);
    await tap('[data-top-export]', { wait: 2500 });
    await see('export');
    const ways = await ev("[...document.querySelectorAll('[data-export-window] [data-export-way]')].map((e) => e.getAttribute('data-export-way'))");
    console.log(`WAYS ${J(ways)}`);
    for (const way of ['docx', 'pdf']) {
      if (!ways.includes(way)) continue;
      await tap(`[data-export-way="${way}"] .wz-export-pick`, { wait: 1800 });
      await see(`export-${way}`);
      await download(`paper-${way}`, () => tap('[data-export-go]', { wait: 500 }));
      await sleep(900);
      await see(`export-${way}-after`);
      if (!(await ev("!!document.querySelector('[data-export-window]')"))) await tap('[data-top-export]', { wait: 2000 });
    }
    await app.key('Escape'); await sleep(900);
    await see('end');
  }, { label: 'walk-student' });
  console.log(`MISSES ${J(misses)}`);
  console.log(`WALK-STUDENT-DEC25 VERIFY: PASS (${tag}: walked; ${misses.length} presses not found)`);
}
