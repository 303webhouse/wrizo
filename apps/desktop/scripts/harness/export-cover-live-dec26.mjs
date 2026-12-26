// AN E-BOOK'S COVER AND ITS AUTHOR, ON THE SCREEN (EXPORT, L123; Fable, Dec 26).
//   L1  the E-Book way: Whole Document opens with Cover (None) and Author, filled from her Title Page
//   L2  a picture 3000 x 4800 she chooses stands on the sheet whole, 1600 x 2560, "Cover"; the arrow goes to the book's words and back
//   L3  the author typed over; Export writes the picture as the cover, the cover page first, the old meta beside it, the typed author; nothing a camera wrote goes with it
//   L4  This Project: the same cover and author stand there, and its e-book carries them
//   L5  a file that is no picture: she is told, and the cover she had stays
//   L6  None in This Project takes it off This Project's e-book; to the Desk and back, This Page keeps the cover and the Author (L124, Fable, Dec 26)
// Run: node scripts/harness/export-cover-live-dec26.mjs (from apps/desktop, after pnpm build:web; or Actions). The .epub it writes is kept beside the frames for a reader's own checker.
import fs from 'node:fs';
import path from 'node:path';

Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const J = (v) => JSON.stringify(v);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let count = 0, fails = 0;
const ok = (name, pass, detail = '') => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass ? '' : `  [${J(detail).slice(0, 900)}]`}`); };
const FRAMES = process.env.WS_FRAMES || (process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite', 'frames') : '');

const TITLE = 'Ada Marsh\n14 Quay Street\n>> About 62,000 words\n\n>< The Late Ferry\n>< by\n>< Ada Marsh';
const ONE = 'He had not slept, and the tide was out. The ferry was late again, and nobody on the quay would say why.';

/** A zip's entries, stored: name and bytes. */
function entries(b) {
  const out = [];
  for (let at = 0; at + 30 <= b.length && b.readUInt32LE(at) === 0x04034b50;) {
    const size = b.readUInt32LE(at + 18), n = b.readUInt16LE(at + 26), x = b.readUInt16LE(at + 28);
    out.push({ name: b.slice(at + 30, at + 30 + n).toString(), data: b.slice(at + 30 + n + x, at + 30 + n + x + size) });
    at += 30 + n + x + size;
  }
  return out;
}
/** A JPEG's width and height, from its own frame header. */
function jpegSize(b) {
  for (let i = 2; i + 9 < b.length;) {
    if (b[i] !== 0xff) return null;
    const mark = b[i + 1], len = b.readUInt16BE(i + 2);
    if (mark >= 0xc0 && mark <= 0xc3) return { h: b.readUInt16BE(i + 5), w: b.readUInt16BE(i + 7) };
    i += 2 + len;
  }
  return null;
}
const bookOf = (bytes) => {
  const zip = entries(bytes), file = (name) => zip.find((e) => e.name === name)?.data ?? Buffer.alloc(0), opf = file('EPUB/package.opf').toString('utf8'), pic = file('EPUB/images/cover.jpg');
  return { cover: opf.includes('properties="cover-image"') && opf.includes('<meta name="cover" content="cover-image"/>') && opf.indexOf('<itemref idref="cover"/>') > 0 && opf.indexOf('<itemref idref="cover"/>') < opf.indexOf('<itemref idref="s1"/>')
    && file('EPUB/cover.xhtml').toString('utf8').includes('images/cover.jpg'), size: jpegSize(pic), secret: pic.includes('SECRETPLACE') || pic.includes('Exif'), author: (opf.match(/<dc:creator>([^<]*)</) ?? [])[1] ?? null, bytes: bytes.length };
};

const AWAY = "(() => { const real = window.fetch.bind(window); window.fetch = (u, o) => { const s = String(u && u.url ? u.url : u); if (s.includes('/api/file')) return Promise.reject(new TypeError('offline')); return real(u, o); }; })();";

try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    const until = (cond, label, timeout = 30000) => app.waitFor(cond, { label, timeout }).then(() => true, () => false);
    const frame = async (name) => { if (!FRAMES) return; const shot = await app.cdp('Page.captureScreenshot', { format: 'png' }); const data = shot.data ?? shot.result?.data; fs.mkdirSync(FRAMES, { recursive: true }); fs.writeFileSync(path.join(FRAMES, `${name}.png`), Buffer.from(data, 'base64')); };
    const press = async (sel, wait = 800) => { const p = await ev(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return null; e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(); return r.width ? { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) } : null; })()`);
      if (!p) return false; await app.mouseMove(p.x, p.y); await app.mouseDown(p.x, p.y); await app.mouseUp(p.x, p.y); await sleep(wait); return true; };

    await app.emulateDpr(1, 2560, 1250);
    await app.cdp('Page.addScriptToEvaluateOnNewDocument', { source: AWAY });   // her file store with no server: a chosen picture waits on the device, so there is one to keep or to lose
    await app.goto('/'); await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); null");
    await app.reload(); await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'the seams', timeout: 30000 });
    await ev(`(() => { const W = window, d = W.wrizoCreateDrawer('The Salt Road'), p = W.wrizoCreateBinder('The Late Ferry', 'book', d.id), q = W.wrizoCreateBinder('Harbor Notes', 'book', d.id);
      const mk = (row, pid, i) => W.wrizoCreateJournalPage({ createdAt: '2026-04-01T00:00:0' + i + '.000Z', origin: 'project', source: 'page', projectId: pid, pageType: 'manuscript', orderIndex: i, ...row });
      mk({ id: 'tp', text: ${J(TITLE)} }, p.id, 0); mk({ id: 'one', text: ${J(ONE)} }, p.id, 1); mk({ id: 'notes', text: 'The harbor keeps its own hours.' }, q.id, 2);
      W.wrizoPatchEntry('tp', { pageSettings: { template: 'title', name: 'Title Page' } }); W.wrizoPatchEntry('one', { pageSettings: { name: 'One' } });
      return W.wrizoFlushNow(); })()`);
    await ev("window.wrizoTheme.set('machina'); window.machina2Clock?.('23:00'); null");
    await app.reload(); await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'a new document', timeout: 30000 });
    const there = () => until("location.hash.includes('/page/one') && !!document.querySelector('.wz-sliver') && !document.querySelector('.wz-splash')", 'the page', 60000);
    await ev("localStorage.setItem('wrizo-mode-page-one', 'drafting'); location.hash = '#/page/one'; null"); await there(); await sleep(1500);

    const W = '[data-export-window]';
    const open = async () => {
      if (!(await ev(`!!document.querySelector('${W}')`))) { await app.keyCombo('e', { shift: true }); await sleep(900); }
      await until(`!!document.querySelector('${W} [data-export-way="epub"]')`, 'the window', 10000);
      await press(`${W} [data-export-way="epub"] .wz-export-pick`, 800);
      return until(`!!document.querySelector('${W} [data-format-row="cover"]') && !!document.querySelector('${W} [data-export-sheet="epub"], ${W} [data-export-sheet="cover"]')`, 'the e-book way', 15000);
    };
    const now = () => ev(`(() => { const w = document.querySelector('${W}'), row = w.querySelector('[data-format-row="cover"]'), img = w.querySelector('[data-export-sheet="cover"] img'), sheet = w.querySelector('[data-export-sheet="cover"]'), r = img?.getBoundingClientRect(), s = sheet?.getBoundingClientRect();
      return { scope: w.getAttribute('data-scope'), rows: [...w.querySelectorAll('[data-export-format] [data-format-row]')].map((e) => e.getAttribute('data-format-row')), pick: row?.querySelector('[aria-checked="true"]')?.getAttribute('data-format-pick') ?? null,
        author: w.querySelector('[data-export-author]')?.value ?? null, natural: img ? img.naturalWidth + 'x' + img.naturalHeight : null, within: r && s ? r.width <= s.width + 1 && r.height <= s.height + 1 && r.width > 100 : null,
        fit: img ? getComputedStyle(img).objectFit : null, pager: w.querySelector('[data-export-pager] span')?.textContent ?? null, words: w.querySelector('[data-export-sheet="epub"]')?.textContent?.includes('About 62,000 words') ?? null,
        unread: w.querySelector('[data-format-unread]')?.textContent ?? null }; })()`);
    const choose = (kind) => ev(`(async () => { const input = document.querySelector('${W} [data-export-cover-file]'); if (!input) return false; let file;
      if (${J(kind)} === 'none') file = new File(['not a picture at all'], 'x.jpg', { type: 'image/jpeg' });
      else {
        const c = document.createElement('canvas'); c.width = 3000; c.height = 4800; const g = c.getContext('2d');
        g.fillStyle = '#1d3b4f'; g.fillRect(0, 0, 3000, 4800); g.fillStyle = '#e8b860'; g.fillRect(150, 150, 2700, 40); g.fillRect(150, 4610, 2700, 40);
        g.textAlign = 'center'; g.font = 'bold 360px serif'; g.fillText('THE LATE', 1500, 1100); g.fillText('FERRY', 1500, 1500); g.font = '220px serif'; g.fillText('ADA MARSH', 1500, 4200);
        const jpg = new Uint8Array(await (await new Promise((res) => c.toBlob(res, 'image/jpeg', 0.9))).arrayBuffer());
        // (what a camera would have written beside it: an Exif block with a place in it)
        const exif = [...'Exif', '\\0', '\\0', ...'II*', '\\0', '\\x08', '\\0', '\\0', '\\0', '\\0', '\\0', '\\0', '\\0', '\\0', '\\0', ...'SECRETPLACE'].map((x) => x.charCodeAt(0));
        const seg = new Uint8Array([0xff, 0xe1, 0, exif.length + 2, ...exif]);
        file = new File([jpg.subarray(0, 2), seg, jpg.subarray(2)], 'cover.jpg', { type: 'image/jpeg' });
      }
      const dt = new DataTransfer(); dt.items.add(file); input.files = dt.files; input.dispatchEvent(new Event('change', { bubbles: true })); return true; })()`);
    const typeAuthor = async (words) => { await ev(`(() => { const i = document.querySelector('${W} [data-export-author]'); i.focus(); i.select(); return true; })()`); await app.cdp('Input.insertText', { text: words }); await sleep(500); };
    const made = async () => {
      await ev(`(() => { window.__blobs = []; if (window.__spied) return null; window.__spied = 1; HTMLAnchorElement.prototype.click = function () {}; const real = URL.createObjectURL.bind(URL); URL.createObjectURL = (b) => { const u = real(b); if (b instanceof Blob) window.__blobs.push(b); return u; }; return null; })()`);
      await press(`${W} [data-export-go]`, 400);
      if (!(await until("window.__blobs.some((b) => b.type === 'application/epub+zip')", 'the e-book', 30000))) return Buffer.alloc(0);
      return Buffer.from(await ev("(async () => { const a = new Uint8Array(await window.__blobs.filter((x) => x.type === 'application/epub+zip').pop().arrayBuffer()); let s = ''; for (let i = 0; i < a.length; i += 32768) s += String.fromCharCode(...a.subarray(i, i + 32768)); return btoa(s); })()"), 'base64');
    };
    const close = async () => { for (const t of ['keyDown', 'keyUp']) await app.cdp('Input.dispatchKeyEvent', { type: t, key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 }); await until(`!document.querySelector('${W}')`, 'closed', 5000); };

    const opened = await open(); await sleep(1000);
    const p1 = await now();
    ok('L1 the E-Book way: Whole Document opens with Cover, None, and Author from her Title Page', opened && p1.rows.slice(0, 2).join() === 'cover,author' && p1.pick === 'cover-none' && p1.author === 'Ada Marsh' && p1.pager === null, p1);

    const chose = await choose('picture');
    await until(`document.querySelector('${W} [data-export-sheet="cover"] img')?.naturalWidth > 0`, 'the cover on the sheet', 30000); await sleep(500);
    const p2 = await now();
    await frame('cover-epub-2560');
    await press(`${W} [data-export-pager] button:last-of-type`, 700);
    const p2b = await now();
    await frame('cover-epub-words-2560');
    await press(`${W} [data-export-pager] button:first-of-type`, 700);
    const p2c = await now();
    await app.emulateDpr(1, 1366, 768); await sleep(900); await frame('cover-epub-1366'); await app.emulateDpr(1, 2560, 1250); await sleep(700);
    ok('L2 her 3000 x 4800 picture stands on the sheet whole at 1600 x 2560, "Cover"; the arrow goes to the words and back', chose && p2.pick === 'cover-choose' && p2.natural === '1600x2560' && p2.within && p2.fit === 'contain' && p2.pager === 'Cover'
      && p2b.natural === null && p2b.words === true && p2b.pager === 'Page 1' && p2c.natural === '1600x2560' && p2c.pager === 'Cover', { p2, p2b, p2c });

    await typeAuthor('Zed Quill');
    const p3 = await now();
    const one = await made(), b3 = bookOf(one);
    if (FRAMES && one.length) { fs.mkdirSync(FRAMES, { recursive: true }); fs.writeFileSync(path.join(FRAMES, 'cover-book.epub'), one); }
    ok('L3 the author typed over; the e-book holds her picture as its cover, first, and the typed author; nothing a camera wrote goes with it', p3.author === 'Zed Quill' && b3.cover && b3.size?.w === 1600 && b3.size?.h === 2560 && !b3.secret && b3.author === 'Zed Quill', { p3, b3 });

    const scope = await press(`${W} [data-export-scope-pick="project"]`, 1500);
    await until(`!!document.querySelector('${W} [data-format-row="cover"]')`, 'its rows', 15000);
    await press(`${W} [data-export-way="epub"] .wz-export-pick`, 800);
    await until(`document.querySelector('${W} [data-export-sheet="cover"] img')?.naturalWidth > 0`, 'the cover in This Project', 15000); await sleep(500);
    const p4 = await now();
    await frame('cover-epub-project-2560');
    const b4 = bookOf(await made());
    ok('L4 This Project: the same cover and author, and its e-book carries them', scope && p4.pick === 'cover-choose' && p4.author === 'Zed Quill' && p4.natural === '1600x2560' && b4.cover && b4.author === 'Zed Quill', { p4, b4 });

    await choose('none');
    await until(`!!document.querySelector('${W} [data-format-unread]')`, 'the word', 15000);
    const p5 = await now();
    ok('L5 a file that is no picture: she is told, and the cover she had stays', p5.unread === 'That picture could not be read.' && p5.pick === 'cover-choose' && p5.natural === '1600x2560', p5);

    await press(`${W} [data-format-row="cover"] [data-format-pick="cover-none"]`, 800);
    const p6 = await now(), b6 = bookOf(await made());
    await close();
    await ev("location.hash = '#/'; null"); await sleep(2000);
    await ev("location.hash = '#/page/one'; null"); await there(); await sleep(1500);
    const again = await open(); await sleep(1000);
    await until(`document.querySelector('${W} [data-export-sheet="cover"] img')?.naturalWidth > 0`, 'her own cover again', 8000);
    const p7 = await now(), kept = await ev("Object.keys(localStorage).filter((k) => (localStorage.getItem(k) || '').includes('Zed Quill'))");
    // SUPERSEDED (Nick, Dec 26, 2:41 am: her export picks and the Author are kept with the Page), the old line verbatim:
    //   ok('L6 None takes it off; closed, to the Desk and back, no reload: no cover, her Title Page\'s author, nothing typed kept', p6.pick === 'cover-none' && p6.natural === null && !b6.cover && b6.size === null && again && p7.pick === 'cover-none' && p7.author === 'Ada Marsh' && p7.natural === null && kept.length === 0, { p6, b6, p7, kept });
    // SUPERSEDED (L124, Fable, Dec 26, 4:03 am: her cover is kept with the Page, and None picked in This Project goes with that window), the old line verbatim:
    //   ok('L6 None takes it off; closed, to the Desk and back, no reload: no cover, and the Author she typed is kept with the Page', p6.pick === 'cover-none' && p6.natural === null && !b6.cover && b6.size === null && again && p7.pick === 'cover-none' && p7.author === 'Zed Quill' && p7.natural === null && kept.length > 0, { p6, b6, p7, kept });
    ok('L6 None takes it off This Project\'s e-book; to the Desk and back, no reload: This Page still has the cover and the Author she gave it', p6.scope === 'project' && p6.pick === 'cover-none' && p6.natural === null && !b6.cover && b6.size === null && again && p7.scope !== 'project' && p7.pick === 'cover-choose' && p7.author === 'Zed Quill' && p7.natural === '1600x2560' && kept.length > 0, { p6, b6, p7, kept });
  });
} catch (e) { ok('the run ended', false, String((e && e.stack) || e).slice(0, 600)); }
console.log(`EXPORT-COVER-LIVE-DEC26 VERIFY: ${fails || count !== 6 ? 'FAIL' : 'PASS'} - ${count - fails} of ${count}`);
process.exitCode = fails || count !== 6 ? 1 : 0;
