// WALK 3, A NOVEL'S SECOND DRAFT (FIX; Fable, Dec 26, 2:30 am). Exploratory, never merged: frames and a log. Part 1: bring the Word file in and look about.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import zlib from 'node:zlib';
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = JSON.stringify;
const FRAMES = path.join(process.env.RUNNER_TEMP || os.tmpdir(), 'suite', 'walk3');
fs.mkdirSync(FRAMES, { recursive: true });
const log = (...a) => console.log('WALK ' + a.map((x) => (typeof x === 'string' ? x : J(x))).join(' '));

// ---- a 90,000-word novel in a .docx: 17 headed chapters, and one chapter that holds two with no heading between them
const WORDS = 'the harbour water was cold and grey under a low sky while boats moved slowly past the breakwater toward the open sea where gulls turned and called above the nets drying on the stones'.split(' ');
let seed = 7; const rnd = (n) => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed % n; };
const sentence = (k) => { const w = []; const len = 8 + rnd(12); for (let i = 0; i < len; i += 1) w.push(WORDS[rnd(WORDS.length)]); if (k % 3 === 0) w[1] = 'Marguerite'; if (k % 11 === 0) w[2] = 'Marguerite’s'; const s = w.join(' '); return s[0].toUpperCase() + s.slice(1) + '.'; };
const para = (n) => { const s = []; let words = 0, k = 0; while (words < n) { const x = sentence(k++ + rnd(50)); s.push(x); words += x.split(' ').length; } return s.join(' '); };
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const p = (text, style) => `<w:p>${style ? `<w:pPr><w:pStyle w:val="${style}"/></w:pPr>` : ''}<w:r><w:t xml:space="preserve">${esc(text)}</w:t></w:r></w:p>`;
const NAMES = ['The Ebb', 'Salt', 'A Letter', 'The Lamp Room', 'Nets', 'Low Water', 'The Ferry', 'Gulls', 'The Chapel', 'Night Tide', 'Fog', 'The Auction', 'Two Keys', 'Storm', 'The Ledger', 'Spring', 'Home'];
let body = '';
NAMES.forEach((name, i) => {
  body += p(`Chapter ${i + 1}: ${name}`, 'Heading1');
  const target = i === 2 ? 9400 : 5000;
  let words = 0, k = 0;
  while (words < target) { const t = para(110); body += p(t); words += t.split(' ').length; k += 1; if (i === 2 && k === 40) body += p('The Second Night Begins Here'); }
});
const DOC = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>${body}<w:sectPr/></w:body></w:document>`;
const STYLES = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:style w:type="paragraph" w:styleId="Heading1"><w:name w:val="heading 1"/><w:pPr><w:outlineLvl w:val="0"/></w:pPr></w:style></w:styles>';
const TYPES = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/></Types>';
const RELS = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>';
const DRELS = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>';
function zip(files) {
  const parts = [], cens = []; let at = 0;
  for (const [name, text] of files) {
    const raw = Buffer.from(text, 'utf8'), data = zlib.deflateRawSync(raw), n = Buffer.from(name), crc = zlib.crc32(raw);
    const l = Buffer.alloc(30); l.writeUInt32LE(0x04034b50, 0); l.writeUInt16LE(20, 4); l.writeUInt16LE(8, 8); l.writeUInt32LE(crc, 14); l.writeUInt32LE(data.length, 18); l.writeUInt32LE(raw.length, 22); l.writeUInt16LE(n.length, 26);
    const c = Buffer.alloc(46); c.writeUInt32LE(0x02014b50, 0); c.writeUInt16LE(20, 4); c.writeUInt16LE(20, 6); c.writeUInt16LE(8, 10); c.writeUInt32LE(crc, 16); c.writeUInt32LE(data.length, 20); c.writeUInt32LE(raw.length, 24); c.writeUInt16LE(n.length, 28); c.writeUInt32LE(at, 42);
    parts.push(l, n, data); cens.push(c, n); at += 30 + n.length + data.length;
  }
  const cd = Buffer.concat(cens), end = Buffer.alloc(22); end.writeUInt32LE(0x06054b50, 0); end.writeUInt16LE(files.length, 8); end.writeUInt16LE(files.length, 10); end.writeUInt32LE(cd.length, 12); end.writeUInt32LE(at, 16);
  return Buffer.concat([...parts, cd, end]);
}
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'wz-walk3-'));
const FILE = path.join(TMP, 'The Salt Keeper.docx');
fs.writeFileSync(FILE, zip([['[Content_Types].xml', TYPES], ['_rels/.rels', RELS], ['word/document.xml', DOC], ['word/styles.xml', STYLES], ['word/_rels/document.xml.rels', DRELS]]));
const total = DOC.replace(/<[^>]+>/g, ' ').split(/\s+/).filter(Boolean).length;
log('file made', { words: total, bytes: fs.statSync(FILE).size });

function unzip(buf) {
  let e = buf.length - 22; while (e >= 0 && buf.readUInt32LE(e) !== 0x06054b50) e -= 1;
  const n = buf.readUInt16LE(e + 10); let at = buf.readUInt32LE(e + 16); const out = {};
  for (let i = 0; i < n; i += 1) {
    const method = buf.readUInt16LE(at + 10), size = buf.readUInt32LE(at + 20), nl = buf.readUInt16LE(at + 28), xl = buf.readUInt16LE(at + 30), cl = buf.readUInt16LE(at + 32), loc = buf.readUInt32LE(at + 42);
    const name = buf.toString('utf8', at + 46, at + 46 + nl);
    const start = loc + 30 + buf.readUInt16LE(loc + 26) + buf.readUInt16LE(loc + 28);
    const raw = buf.subarray(start, start + size);
    out[name] = (method === 8 ? zlib.inflateRawSync(raw) : raw).toString('utf8');
    at += 46 + nl + xl + cl;
  }
  return out;
}
// part 3: names, moves, ten comments, track changes, the Word file out (appended after the file-making head of zz-walk3.mjs)
const THEMES = [['machina', 1366, 768], ['nomad', 2560, 1250]];
await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const until = (cond, label, timeout = 30000) => app.waitFor(cond, { label, timeout }).then(() => true, () => { log('NOT REACHED', label); return false; });
  const frame = async (name) => { const shot = await app.cdp('Page.captureScreenshot', { format: 'png' }); fs.writeFileSync(path.join(FRAMES, `${name}.png`), Buffer.from(shot.data ?? shot.result?.data, 'base64')); };
  const press = async (sel, wait = 700) => {
    const q = await ev(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return null; e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(); return r.width ? { x: r.left + r.width / 2, y: r.top + r.height / 2 } : null; })()`);
    if (!q) { log('ABSENT', sel); return false; }
    await app.mouseMove(q.x, q.y); await app.mouseDown(q.x, q.y); await app.mouseUp(q.x, q.y); await sleep(wait); return true;
  };
  const standing = (re) => ev(`[...document.querySelectorAll('button, [role=button], [role=tab], [role=menuitem], input, [role=radio], textarea')].filter((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && r.top < innerHeight && r.left < innerWidth; }).map((e) => (Object.keys(e.dataset).map((k) => k + (e.dataset[k] ? '=' + e.dataset[k].slice(0, 14) : '')).join(',') || String(e.className).slice(0, 24)) + ' "' + (e.getAttribute('aria-label') || e.title || e.textContent || '').replace(/\\s+/g, ' ').trim().slice(0, 28) + '"').filter((x) => ${re}.test(x)).slice(0, 24)`);
  const key = async (k, code, vk, mods = 0, text) => { await app.cdp('Input.dispatchKeyEvent', { type: text ? 'keyDown' : 'rawKeyDown', key: k, code, windowsVirtualKeyCode: vk, modifiers: mods, ...(text ? { text } : {}) }); await app.cdp('Input.dispatchKeyEvent', { type: 'keyUp', key: k, code, windowsVirtualKeyCode: vk, modifiers: mods }); };
  const crumb = () => ev("(document.querySelector('.reorg-top-names')?.textContent ?? '').replace(/\\s+/g, ' ')");
  const rows = () => ev("[...document.querySelectorAll('[data-part-row]')].map((l) => l.textContent.replace(/\\s+/g, ' ').trim().slice(0, 34))");
  const wordAt = (nth) => ev(`(() => { const ed = document.querySelector('.forward-only-editor'); const walk = document.createTreeWalker(ed, NodeFilter.SHOW_TEXT); let n, seen = 0; while ((n = walk.nextNode())) { const m = /\\b(water|boats|grey)\\b/.exec(n.textContent); if (!m) continue; if (seen++ < ${nth} ) continue; n.parentElement.scrollIntoView({ block: 'center' }); const r = document.createRange(); r.setStart(n, m.index); r.setEnd(n, m.index + m[0].length); const b = r.getBoundingClientRect(); return { x: b.left + b.width / 2, y: b.top + b.height / 2, w: m[0] }; } return null; })()`);
  const dbl = async (p) => { for (const c of [1, 2]) { await app.cdp('Input.dispatchMouseEvent', { type: 'mousePressed', x: p.x, y: p.y, button: 'left', clickCount: c }); await app.cdp('Input.dispatchMouseEvent', { type: 'mouseReleased', x: p.x, y: p.y, button: 'left', clickCount: c }); } await sleep(500); };
  const clock = async (label, fn) => { const t = Date.now(); await fn(); log('took', label, `${((Date.now() - t) / 1000).toFixed(1)}s`); };

  for (const [theme, w, h] of THEMES) {
    log('=== ', theme, w);
    const step = async (name, fn) => { try { await fn(); } catch (e) { log('STOPPED', name, String((e && e.message) || e).slice(0, 300)); await frame(`${theme}-stop-${name}`); } };
    await app.emulateDpr(1, w, h);
    await app.goto('/');
    await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-theme', ${J(theme)}); localStorage.setItem('wrizo-nomad','1'); localStorage.setItem('wrizo-nomad-tour-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); null`);
    await app.reload();
    await until("typeof window.wrizoCreateJournalPage === 'function'", 'seams', 45000);
    await ev(`(() => { window.wrizoCreateJournalPage({ id: 'here-${theme}', text: 'A note.', origin: 'loose', source: 'page' }); window.wrizoFlushNow(); localStorage.setItem('wrizo-mode-page-here-${theme}', 'drafting'); location.hash = '#/page/here-${theme}'; })(); null`);
    await until("!!document.querySelector('.forward-only-editor') && !document.querySelector('.wz-splash')", 'the page', 45000);
    await sleep(1200);
    await step('import', async () => {
      await press('[data-reorg-rail] [data-category="reorg-docs"]', 900);
      await press('[data-onelist] [data-new="window"]', 900);
      await press('[data-new-window] [data-new-import]', 900);
      if (await ev("!!document.querySelector('.import-binder')")) await press('.import-binder', 900);
      await until("!!document.querySelector('[data-import-file-input]')", 'the file input', 15000);
      const doc = await app.cdp('DOM.getDocument', { depth: -1 });
      const node = await app.cdp('DOM.querySelector', { nodeId: doc.root?.nodeId ?? doc.result.root.nodeId, selector: '[data-import-file-input]' });
      await app.cdp('DOM.setFileInputFiles', { nodeId: node.nodeId ?? node.result?.nodeId, files: [FILE] });
      await until("!!document.querySelector('[data-file-go]')", 'the plan', 90000);
      await press('[data-file-go]', 800);
      await until("!!document.querySelector('[data-file-open-made]')", 'made', 120000);
      await press('[data-file-open-made]', 2500);
      await until("!!document.querySelector('.forward-only-editor')", 'chapter one', 60000);
      await frame(`${theme}-01-chapter-one`);
      log('crumb', await crumb());
    });
    await step('name', async () => {
      await press('[title="Rename Chapter 1: The Ebb"]', 900);
      log('rename field', await standing('/input|textarea|rename|name/i'));
      await ev("document.activeElement?.select?.(); null");
      await app.cdp('Input.insertText', { text: 'One: The Ebb Tide' });
      await key('Enter', 'Enter', 13, 0, '\r'); await sleep(1500);
      log('after rename', await crumb());
      await frame(`${theme}-02-renamed`);
    });
    await step('move', async () => {
      await press('.wz-sliver-grip', 900);
      await ev("(() => { const t = [...document.querySelectorAll('[role=tab], .wz-sliver-tab, button')].find((b) => b.getBoundingClientRect().width && /Sections/.test(b.textContent + (b.getAttribute('aria-label') || '') + (b.title || '')) && b.hasAttribute('data-on')); t?.click(); })(); null"); await sleep(1200);
      log('rows', (await rows()).slice(0, 6));
      await frame(`${theme}-03-sections`);
      const more = await ev("(() => { const r = [...document.querySelectorAll('[data-part-more]')][4]; if (!r) return null; r.scrollIntoView({ block: 'center' }); r.click(); return r.getAttribute('aria-label'); })()");
      await sleep(900);
      log('more of', more, await standing('/menu|move|up|down|trash|section/i'));
      await frame(`${theme}-04-section-menu`);
      await ev("(() => { const b = [...document.querySelectorAll('.wz-ctx button, [role=menuitem]')].find((x) => /Move Up/i.test(x.textContent)); b?.click(); })(); null"); await sleep(1500);
      log('after move', (await rows()).slice(0, 7));
      await frame(`${theme}-05-moved`);
    });
    await step('find', async () => {
      await key('h', 'KeyH', 72, 2); await sleep(1500);
      await app.setText('Marguerite', '[data-search-q]'); await sleep(1500);
      await press('[data-search-reach="doc"]', 2000);
      if (!(await ev("!!document.querySelector('[data-replace-with]')"))) await press('[data-replace-toggle]', 700);
      await app.setText('Margaret', '[data-replace-with]'); await sleep(900);
      await clock('replace all', async () => { await press('[data-replace-all]', 500); await until("!!document.querySelector('[data-replace-said]')", 'said', 60000); });
      log('said', await ev("document.querySelector('[data-replace-said]')?.textContent"));
      await key('Escape', 'Escape', 27); await sleep(1200);
      await frame(`${theme}-06-replaced`);
    });
    await step('comments', async () => {
      let made = 0; const took = [];
      for (let i = 0; i < 10; i += 1) {
        const p = await wordAt(i * 7 + 1);
        if (!p) { log('no word', i); break; }
        await sleep(300);
        const t = Date.now();
        await dbl(p);
        if (!(await ev("!!document.querySelector('[data-mark-comment]')"))) { log('no bar on', i, await ev('String(getSelection())')); await frame(`${theme}-stop-comment-${i}`); break; }
        if (i === 0) await frame(`${theme}-07-bar`);
        await press('[data-mark-comment]', 800);
        if (!(await ev("!!document.querySelector('[data-mark-words]')"))) { log('no box on', i); await frame(`${theme}-stop-box-${i}`); break; }
        await app.cdp('Input.insertText', { text: `Note ${i + 1}: is this the right word here?` });
        await sleep(300);
        if (i === 0) await frame(`${theme}-08-comment-box`);
        await press('[data-mark-box-close]', 500);
        made += 1; took.push(Date.now() - t);
      }
      log('comments made', made, 'ms each', took);
      await frame(`${theme}-09-ten-comments`);
      await press('.wz-tutor-grip', 900);
      await frame(`${theme}-10-feedback-list`);
      log('marks list', await ev("(document.querySelector('[data-marks]')?.textContent ?? '').replace(/\\s+/g, ' ').slice(0, 300)"));
      await press('.wz-tutor-grip', 600);
    });
    await step('track', async () => {
      await ev("(() => { const b = [...document.querySelectorAll('button, [role=tab]')].find((x) => x.textContent.trim().toUpperCase() === 'REVISE' && x.getBoundingClientRect().width); b?.click(); })(); null"); await sleep(2000);
      const openText = async () => { if (!(await ev("!!document.querySelector('.wz-sliver[data-open=\\'true\\']')"))) await press('.wz-sliver-grip', 900); await ev("(() => { const t = [...document.querySelectorAll('button[data-on]')].find((b) => b.getBoundingClientRect().width && /^Text/.test((b.getAttribute('aria-label') || b.title || b.textContent || '').trim())); t?.click(); })(); null"); await sleep(1200); };
      await openText();
      await frame(`${theme}-11-text-menu`);
      log('track switch', await ev("!!document.querySelector('[data-track-switch]')"));
      await press('[data-track-switch] button', 1800);
      await frame(`${theme}-11b-tracking-on`);
      const p = await wordAt(3);
      if (p) { await dbl(p); await app.cdp('Input.insertText', { text: 'river' }); await sleep(900); }
      const q = await wordAt(12);
      if (q) { await dbl(q); await key('Backspace', 'Backspace', 8); await sleep(900); }
      await app.mouseMove(10, 10); await sleep(1500);
      await frame(`${theme}-12-tracked`);
      log('track list', await ev("[...document.querySelectorAll('[data-track-row], [data-track-line]')].slice(0, 6).map((e) => e.textContent.replace(/\\s+/g, ' ').trim().slice(0, 60))"));
      await openText();
      await frame(`${theme}-12b-track-menu`);
      log('track menu', await ev("(document.querySelector('[data-track-switch]')?.textContent ?? '').replace(/\\s+/g, ' ')"));
    });
    await step('export', async () => {
      await ev(`window.__blobs = []; if (!window.__kept) { window.__kept = URL.createObjectURL.bind(URL); URL.createObjectURL = (b) => { const u = window.__kept(b); if (b instanceof Blob) window.__blobs.push(b); return u; }; } HTMLAnchorElement.prototype.click = function () {}; null`);
      await ev("(() => { const b = document.querySelector('[data-top-export]') || [...document.querySelectorAll('button')].find((x) => /Download Word or PDF/i.test(x.getAttribute('aria-label') || x.title || '')); b?.click(); })(); null");
      await sleep(3000);
      await frame(`${theme}-13-export`);
      log('export controls', await standing('/export|word|pdf|way|sheet|download|make|section|comment|track|change/i'));
      log('toggles', await ev("(() => { const w = document.querySelector('[data-export-window]'); return w ? [...w.querySelectorAll('[role=switch], input[type=checkbox], button[aria-pressed]')].map((e) => (e.getAttribute('aria-label') || e.closest('label, div')?.textContent || '').replace(/\\s+/g, ' ').trim().slice(0, 30) + ':' + (e.getAttribute('aria-checked') ?? e.getAttribute('aria-pressed') ?? e.checked)).slice(0, 24) : null; })()"));
      log('turned on', await ev("(() => { const w = document.querySelector('[data-export-window]'); if (!w) return null; const done = []; for (const e of w.querySelectorAll('[role=switch], input[type=checkbox], button[aria-pressed]')) { const t = (e.getAttribute('aria-label') || e.closest('label, div')?.textContent || ''); if (/Change/i.test(t) && !(e.getAttribute('aria-checked') === 'true' || e.getAttribute('aria-pressed') === 'true')) { e.click(); done.push(t.trim().slice(0, 30)); } } return done; })()")); await sleep(1200);
      log('comments row', await ev("(() => { const row = [...document.querySelectorAll('[data-export-window] label, [data-export-window] button, [data-export-window] div')].filter((e) => /^Comments\\s*\\d+$/.test(e.textContent.trim().replace(/\\s+/g, ' '))).pop(); const sw = row && (row.querySelector('button, input, [role=switch]') || row.parentElement.querySelector('button, input, [role=switch]')); (sw || row)?.click(); return row ? row.textContent.trim() : null; })()")); await sleep(1500);
      await ev("(() => { const b = [...document.querySelectorAll('[data-way], [role=radio], button')].find((x) => x.getBoundingClientRect().width && /^Word\\b/.test((x.textContent || '').trim())); b?.click(); })(); null");
      await sleep(2500);
      await frame(`${theme}-14-export-word`);
      await clock('making the Word file', async () => { await press('[data-export-go]', 800); await until('window.__blobs.length > 0', 'the file', 120000); });
      const b64 = await ev("(async () => { const b = window.__blobs[window.__blobs.length - 1]; const u = new Uint8Array(await b.arrayBuffer()); let s = ''; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode.apply(null, u.subarray(i, i + 32768)); return btoa(s); })()");
      const buf = Buffer.from(b64, 'base64');
      fs.writeFileSync(path.join(FRAMES, `${theme}-out.docx`), buf);
      const parts = unzip(buf);
      const xml = parts['word/document.xml'] || '';
      const text = (s) => s.replace(/<w:delText[^>]*>[^<]*<\/w:delText>/g, '').replace(/<\/w:p>/g, '\n').replace(/<[^>]+>/g, '');
      const heads = [...xml.matchAll(/<w:p[ >](?:(?!<\/w:p>).)*?<w:pStyle w:val="Heading1"\/>(?:(?!<\/w:p>).)*<\/w:p>/gs)].map((m) => text(m[0]).trim());
      log('file', { bytes: buf.length, parts: Object.keys(parts), comments: (parts['word/comments.xml']?.match(/<w:comment /g) || []).length, ins: (xml.match(/<w:ins /g) || []).length, del: (xml.match(/<w:del /g) || []).length, words: text(xml).split(/\s+/).filter(Boolean).length, marguerite: (text(xml).match(/Marguerite/g) || []).length, margaret: (text(xml).match(/Margaret/g) || []).length });
      log('headings', heads);
    });
  }
});
log('done');
process.exit(0);
