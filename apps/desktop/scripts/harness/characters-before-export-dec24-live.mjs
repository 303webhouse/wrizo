// BEFORE YOU EXPORT, AND WHAT EACH FILE SAYS, FOR A SECTION FROM HER WORLD (SCRIPT, tip 7; Fable, Dec 24: world-sections-build-brief-dec23.md, its law, section 3's last lines and picture 12). Before You Export
// says in one line what comes from her world and whether a Card has changed, a press opens What Shows, and every way out carries what she let in and nothing else of her Cards: the files are opened and
// read, the Word file part by part and the PDF through its own character maps.
//   W1  the line says "From Your World: 2 People.", with no change; the Section is not counted as a Section with no words
//   W2  Word, PDF, Web Page, Markdown, Plain Text, Copy Text, Copy Formatted and the reading page: the names and her trimmed line, and no other word of her Cards
//   W3  her Card changes: the line says 1 Card Has Changed, and the files still say what she let in
//   W4  Characters unticked: no line, and no file names anyone
//   W5  the Back menu's Before You Export says the same
//   W6  a press on the line leaves Publish and opens What Shows on the Characters Section
//   W7  on the Characters Section itself the same: out of Publish, the left menu open on its Sections tab, though she had left it shut on Text
//   W0  the scan sees a leak: with her whole line let in, the same reading finds the sentence she had cut
// Frames go to WS_FRAMES when it is set. Run (from apps/desktop): node scripts/harness/characters-before-export-dec24-live.mjs (a box turn, or Actions)
import fs from 'node:fs';
import path from 'node:path';

Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = (v) => JSON.stringify(v);
const NAMES = ['W1', 'W2', 'W3', 'W4', 'W5', 'W7', 'W6', 'W0'];
const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : J(detail) });
const FRAMES = process.env.WS_FRAMES || (process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite', 'frames') : '');
const card = (id, i, cardKind, text, fields) => ({ id, kind: 'text', x: 40, y: 40 + i * 120, w: 240, h: 100, z: i + 1, cardKind, text, ...(fields ? { fields } : {}) });
const LINE = 'Harbourmaster of Varn. She drowned Tam.', KEPT = 'Harbourmaster of Varn.', LATER = `${LINE} She poisoned the well.`;
const cards = (line) => [card('maren', 0, 'person', `Maren\n${line}`, { born: '1042 AR', house: { e: 'ppl', b: 'oake' } }), card('jory', 1, 'person', 'Jory\nSails the salt barges.'), card('oake', 2, 'house', 'Oake'), card('tam', 3, 'person', 'Tam\nNever said here.')];
const ONE = 'The water was in the kitchen. Maren found the tide book. "Move the hook," said Jory.';
// what she never let in, as a file would show it
const SECRETS = [/drowned/i, /poisoned/i, /salt barges/i, /1042 AR/, /\bOake\b/, /Never said/i, /\bTam\b/];
const leaks = (words) => SECRETS.filter((r) => r.test(words)).map(String);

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
/** The words a PDF draws, read by its own character maps (its fonts are inside it, so its bytes alone say nothing). One line per run. */
function pdfWords(buf) {
  const s = buf.toString('latin1');
  const objs = {};
  for (const m of s.matchAll(/(?:^|\n)(\d+) 0 obj\b([\s\S]*?)\bendobj/g)) objs[m[1]] = m[2];
  const maps = {};
  for (const m of s.matchAll(/\/(F\d+) (\d+) 0 R/g)) {
    const to = /\/ToUnicode (\d+) 0 R/.exec(objs[m[2]] || '');
    if (!to) continue;
    const map = {}, text = (hex) => String.fromCharCode(...(hex.match(/.{4}/g) || []).map((h) => parseInt(h, 16)));
    const cmap = objs[to[1]] || '';
    for (const block of cmap.matchAll(/beginbfchar([\s\S]*?)endbfchar/g)) for (const c of block[1].matchAll(/<([0-9A-Fa-f]{4})>\s*<([0-9A-Fa-f]+)>/g)) map[c[1].toUpperCase()] = text(c[2]);
    for (const block of cmap.matchAll(/beginbfrange([\s\S]*?)endbfrange/g)) {
      for (const c of block[1].matchAll(/<([0-9A-Fa-f]{4})>\s*<([0-9A-Fa-f]{4})>\s*<([0-9A-Fa-f]{4})>/g)) {
        for (let g = parseInt(c[1], 16), u = parseInt(c[3], 16); g <= parseInt(c[2], 16); g += 1, u += 1) map[g.toString(16).toUpperCase().padStart(4, '0')] = String.fromCharCode(u);
      }
    }
    maps[m[1]] = map;
  }
  const out = [];
  for (const m of s.matchAll(/BT \/(F\d+) [\d.]+ Tf [\d.-]+ [\d.-]+ Td <([0-9A-Fa-f]*)> Tj ET/g)) out.push((m[2].match(/.{4}/g) || []).map((g) => maps[m[1]]?.[g.toUpperCase()] ?? '�').join(''));
  return out.join('\n');
}

try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    const until = (cond, label, timeout = 20000) => app.waitFor(cond, { label, timeout }).then(() => true, () => false);
    const at = (sel) => ev(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return null; e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(); return r.width ? { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) } : null; })()`);
    const press = async (sel, wait = 700) => { const p = await at(sel); if (!p) return false; await app.mouseMove(p.x, p.y); await app.mouseDown(p.x, p.y); await app.mouseUp(p.x, p.y); await sleep(wait); return true; };
    const click = async (sel, wait = 700) => { const hit = await ev(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return false; e.click(); return true; })()`); await sleep(wait); return hit; };
    const frame = async (name) => { if (!FRAMES) return; const shot = await app.cdp('Page.captureScreenshot', { format: 'png' }); const data = shot.data ?? shot.result?.data; fs.mkdirSync(FRAMES, { recursive: true }); fs.writeFileSync(path.join(FRAMES, `${name}.png`), Buffer.from(data, 'base64')); };
    const PUBLISH = '.reorg-top .desk-mode-strip [data-mode-key="publish"]';
    const publishOn = async () => { if (!(await ev("!!document.querySelector('[data-reorg-pub]')"))) await press(PUBLISH, 900); return until("!!document.querySelector('[data-pub-window]')", 'Publish'); };
    const windowOn = async () => { if (await ev("!!document.querySelector('[data-export-window]')")) return true; await publishOn(); await press('[data-pub-window]', 900); return until("!!document.querySelector('[data-export-window] [data-export-before]')", 'the window'); };
    const windowOff = async () => { if (await ev("!!document.querySelector('[data-export-window]')")) await click('[data-export-close]', 500); };
    const line = () => ev("(() => { const l = document.querySelector('[data-export-window] [data-bx-line=\"world\"]'); return l ? l.textContent.replace(/\\s+/g, ' ').trim() : null; })()");
    const before = () => ev("(() => { const b = document.querySelector('[data-export-window] [data-export-before]'); return b ? b.textContent.replace(/\\s+/g, ' ').trim() : null; })()");

    await app.emulateDpr(1, 1920, 1080);
    await app.goto('/');
    await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-first-run-done','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); null");
    await app.reload();
    await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && typeof window.wrizoCreateBinder === 'function' && typeof window.wrizoCreateDrawer === 'function' && !!window.wrizoTheme", { label: 'the seams', timeout: 30000 });
    await ev(`(() => { const W = window; const d = W.wrizoCreateDrawer('Salt Road'); const p = W.wrizoCreateBinder('Draft One', 'book', d.id ?? d);
      const mk = (row, i) => W.wrizoCreateJournalPage({ createdAt: '2026-04-01T00:00:0' + i + '.000Z', origin: 'project', source: 'page', projectId: p.id ?? p, ...row });
      mk({ id: 'cast', text: '', orderIndex: 0, pageType: 'manuscript' }, 0); mk({ id: 'ch-1', text: ${J(ONE)}, orderIndex: 1, pageType: 'manuscript' }, 1);
      mk({ id: 'ppl', pageType: 'board', text: 'People', boxes: ${J(cards(LINE))} }, 2);
      W.wrizoPatchEntry('cast', { orderIndex: 0, pageSettings: { name: 'Characters', builds: { kind: 'characters', board: { id: 'ppl', at: '2026-04-01T00:00:00.000Z' } } } });
      W.wrizoPatchEntry('ch-1', { orderIndex: 1, pageSettings: { name: 'The Ninth Berth' } }); W.wrizoFlushNow(); return true; })()`);
    await ev("window.wrizoTheme.set('machina'); localStorage.setItem('wrizo-mode-page-cast', 'drafting'); location.hash = '#/page/cast'; null");
    await app.reload();
    await app.waitFor("!!document.querySelector('[data-built-list]') && !document.querySelector('.wz-splash')", { label: 'the Characters page', timeout: 25000 }).catch(() => {}); await sleep(1300);
    await ev(`window.__dl = []; window.__blobs = []; HTMLAnchorElement.prototype.click = function () { window.__dl.push(this.download); };
      const keep = URL.createObjectURL.bind(URL); URL.createObjectURL = (b) => { const u = keep(b); if (b instanceof Blob) window.__blobs.push(b); return u; }; null`);

    // she lets Maren's line in and trims it, on What Shows
    const openParts = async () => { if (!(await ev("document.querySelector('.wz-sliver')?.getAttribute('data-open') === 'true'"))) await press('.wz-sliver-grip'); await click('#wz-sliver-tab-parts', 900); };
    await openParts();
    await click('.wz-sliver [data-shows-card="maren"] [data-shows-more]');
    await click('.wz-sliver [data-shows-card="maren"] [data-shows-one="line"]', 900);
    await ev(`(() => { const t = document.querySelector('.wz-sliver [data-shows-card="maren"] textarea[data-shows-held="line"]'); if (!t) return null; t.focus(); Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value').set.call(t, ${J(KEPT)}); t.dispatchEvent(new Event('input', { bubbles: true })); t.blur(); return null; })()`);
    await sleep(900);

    await windowOn();
    const l1 = await line(), b1 = await before();
    await frame('world-window-machina-1920');
    ok('W1 the line says who comes from her world, nothing changed, and the Section is not one with no words', l1 !== null && /^From Your World: 2 People\./.test(l1) && !/Changed/.test(l1) && !/No Words/i.test(b1 ?? ''), { l1, b1 });

    /** Press a way's own arrow and give back what it wrote, as bytes. */
    const out = async (way, type) => {
      await windowOn();
      await ev('window.__blobs.length = 0; window.__dl.length = 0; null');
      await press(`[data-export-quick="${way}"]`, 400);
      await until(`window.__blobs.some((b) => b.type.startsWith(${J(type)}))`, `${way} written`, 30000);
      const got = await ev(`(async () => { const b = window.__blobs.filter((x) => x.type.startsWith(${J(type)})).pop(); if (!b) return null; const a = new Uint8Array(await b.arrayBuffer()); let s = ''; for (let i = 0; i < a.length; i += 0x8000) s += String.fromCharCode(...a.subarray(i, i + 0x8000)); return btoa(s); })()`);
      return got ? Buffer.from(got, 'base64') : null;
    };
    const readAll = async () => {
      const got = {};
      const word = await out('docx', 'application/vnd');
      const z = word ? unzip(word) : {};
      got.word = [...(z['word/document.xml'] ?? '').matchAll(/<w:t[^>]*>([^<]*)<\/w:t>/g)].map((m) => m[1]).join(' ') + ' ' + Object.entries(z).filter(([n]) => n !== 'word/document.xml' && !n.startsWith('word/media/')).map(([, v]) => v).join(' ')
        + ' ' + [...(z['word/document.xml'] ?? '').matchAll(/(?:descr|title|w:name)="([^"]*)"/g)].map((m) => m[1]).join(' ');
      const pdf = await out('pdf', 'application/pdf');
      got.pdf = pdf ? `${pdfWords(pdf)}\n${[...pdf.toString('latin1').matchAll(/\/(?:Title|Author|Subject|Keywords|Alt) \(([^)]*)\)/g)].map((m) => m[1]).join(' ')}` : '';
      got.web = (await out('html', 'text/html'))?.toString('utf8') ?? '';
      got.md = (await out('md', 'text/markdown'))?.toString('utf8') ?? '';
      got.txt = (await out('txt', 'text/plain'))?.toString('utf8') ?? '';
      await windowOn();
      await ev('window.__wzLastCopy = ""; window.__wzLastCopyHtml = ""; null');
      await click('[data-export-copy="text"]', 900);
      got.copy = await ev('window.__wzLastCopy || ""');
      await click('[data-export-copy="formatted"]', 1200);
      got.formatted = await ev('window.__wzLastCopyHtml || ""');
      await windowOff();
      await publishOn();
      got.reading = await ev("(document.querySelector('[data-reorg-pub]')?.innerText || '')");
      return got;
    };
    const saysIt = (got) => Object.entries(got).map(([way, words]) => ({ way, names: /Maren/.test(words) && /Jory/.test(words), line: words.replace(/\s+/g, ' ').includes(KEPT), leaks: leaks(words) }));

    const first = saysIt(await readAll());
    ok('W2 every way out carries the names and her trimmed line, and no other word of her Cards', first.length === 8 && first.every((r) => r.names && r.line && r.leaks.length === 0), first);

    await ev(`window.wrizoPatchEntry('ppl', { boxes: ${J(cards(LATER))} }); window.wrizoFlushNow(); null`); await sleep(1200);
    await windowOn();
    const l3 = await line();
    await frame('world-window-changed-machina-1920');
    const after = saysIt(await readAll());
    ok('W3 her Card changes: the line says so, and the files still say what she let in', l3 !== null && /2 People\./.test(l3) && /1 Card Has Changed\./.test(l3) && after.every((r) => r.names && r.line && r.leaks.length === 0), { l3, after });

    // Characters left out of what goes out
    await windowOn();
    if (!(await ev("!!document.querySelector('[data-export-part=\"cast\"] input')"))) await click('[data-export-fold="out"] button, [data-export-fold="out"]', 500);
    await click('[data-export-part="cast"] input', 900);
    const l4 = await line(), unticked = await ev("document.querySelector('[data-export-part=\"cast\"] input')?.checked === false");
    const without = await out('md', 'text/markdown');
    const names4 = without ? without.toString('utf8') : '';
    ok('W4 unticked, there is no line, and no list of names goes out', unticked && l4 === null && names4.length > 0 && !/^## Characters/m.test(names4) && !names4.includes(KEPT), { unticked, l4, names4: names4.slice(0, 300) });
    await windowOn();
    await click('[data-export-part="cast"] input', 900);
    await windowOff();

    // the Back menu's own Before You Export (the left menu left shut, on Text, so a press has to open it where it belongs)
    await windowOff(); if (await ev("!!document.querySelector('[data-reorg-pub]')")) await press(PUBLISH, 900);
    await openParts(); await click('#wz-sliver-tab-text', 500);
    if (await ev("document.querySelector('.wz-sliver')?.getAttribute('data-open') === 'true'")) await click('.wz-sliver-grip', 600);
    await publishOn();
    if (!(await ev("document.querySelector('.wz-tutor-panel')?.getAttribute('data-open') === 'true'"))) await click('.wz-tutor-grip', 800);
    await click('#wz-tutor-tab-export', 800);
    const back = await ev("(() => { const l = document.querySelector('[data-back-export] [data-bx-note=\"world\"]'); return l ? l.textContent.replace(/\\s+/g, ' ').trim() : null; })()");
    await frame('world-backmenu-machina-1920');
    ok('W5 the Back menu says the same', back !== null && /^From Your World: 2 People\./.test(back) && /1 Card Has Changed\./.test(back), back);

    await press('[data-back-export] [data-bx-note="world"]', 2000);
    const here = await ev(`(() => ({ publish: !!document.querySelector('[data-reorg-pub]'), hash: location.hash, shows: !!document.querySelector('.wz-sliver[data-open="true"] [data-what-shows]') }))()`);
    ok('W7 on that Section itself, the press leaves Publish and opens the left menu on What Shows', !here.publish && here.hash.startsWith('#/page/cast') && here.shows, here);

    // from another Section: the line takes her to Characters, out of Publish, on What Shows
    await ev("location.hash = '#/page/ch-1'; null"); await sleep(1500);
    await windowOn();
    await press('[data-export-window] [data-bx-line="world"]', 2000);
    const there = await ev(`(() => ({ window: !!document.querySelector('[data-export-window]'), publish: !!document.querySelector('[data-reorg-pub]'), hash: location.hash,
      shows: !!document.querySelector('.wz-sliver[data-open="true"] [data-what-shows]'), built: !!document.querySelector('[data-built-list]') }))()`);
    await frame('world-whatshows-machina-1920');
    ok('W6 a press on the line leaves Publish and opens What Shows on the Characters Section', !there.window && !there.publish && there.hash.startsWith('#/page/cast') && there.shows && there.built, there);

    // the control: the same reading, with her whole line let in, finds the sentence she had cut
    // Publish off first: the sheet and the window read her Sections as they open
    await windowOff(); if (await ev("!!document.querySelector('[data-reorg-pub]')")) await press(PUBLISH, 900);
    await ev(`(() => { window.wrizoFlushNow(); const e = JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((x) => x.id === 'cast'); if (!e) return null;
      const ps = e.pageSettings; ps.builds.cards.maren.held.line.mine = ${J(LINE)}; window.wrizoPatchEntry('cast', { pageSettings: ps }); window.wrizoFlushNow(); return null; })()`);
    await sleep(1200);
    const leaked = saysIt(await readAll());
    ok('W0 the reading is not blind: her whole line let in, every way shows the sentence', leaked.length === 8 && leaked.every((r) => r.leaks.some((x) => x.includes('drowned'))), leaked);
  });
} catch (e) { ok('the walk finished', false, e && e.stack ? e.stack.split('\n').slice(0, 4).join(' | ') : String(e)); }

let fails = 0;
for (const c of checks) { if (!c.pass) fails += 1; console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  [${c.detail.slice(0, 1500)}]`}`); }
const missing = NAMES.filter((n) => !checks.some((c) => c.name.startsWith(`${n} `))).length;
console.log(fails === 0 && !missing ? `\nCHARACTERS-BEFORE-EXPORT VERIFY: PASS (${checks.length} checks)` : `\nCHARACTERS-BEFORE-EXPORT VERIFY: FAIL - ${fails + missing}/${NAMES.length} failed`);
process.exit(fails === 0 && !missing ? 0 : 1);
