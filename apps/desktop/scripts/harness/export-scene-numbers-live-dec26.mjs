// SCENE NUMBERS IN A SCREENPLAY'S EXPORT, ON THE SCREEN (EXPORT, L124; Fable, Dec 26: "a screenplay's Export has no Scene Numbers. A row under Script: Off · Left · Both Sides. Counted as the
// file is made, from the headings that go out; nothing is stored on her script and nothing changes on her Page"). The files' rules without a browser: export-scene-numbers-unit-dec26.mjs.
//   LN1   the row stands under Script Layout, Off chosen, above the line about the layout
//   LN2   Left: the pictured pages number each heading in the left margin, through the whole script; a number she typed is that scene's
//   LN3   Both Sides: the same at both margins
//   LN4   the PDF, Fountain and Final Draft files carry them
//   LN5   This Page counts its own headings from 1
//   LN6   closed, to the Desk and back, no reload: Both Sides is kept with the document
//   LN7   This Project: each screenplay as chosen for it (Harbor numbered, Hill not)
//   LN8   Off again: the files as before, her typed number back in its heading
//   LN9   a stage play has no row
//   LN10  her script is as it was: the choice is all that is kept
// Run: node scripts/harness/export-scene-numbers-live-dec26.mjs (from apps/desktop, after pnpm build:web; or Actions)
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const J = (v) => JSON.stringify(v);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let count = 0, fails = 0;
const ok = (name, pass, detail = '') => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass ? '' : `  [${J(detail).slice(0, 900)}]`}`); };
const FRAMES = process.env.WS_FRAMES || (process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite', 'frames') : '');

// a PDF's own text, page by page, as [row, column, words] (the reading of export-win-screenplay-dec23.mjs)
function readPdf(buf) {
  const s = buf.toString('latin1');
  const obj = {};
  for (const m of s.matchAll(/(\d+) 0 obj\n([\s\S]*?)\nendobj/g)) obj[m[1]] = m[2];
  const stream = (n) => { const b = obj[n] || ''; const at = b.indexOf('stream\n'); return at < 0 ? '' : b.slice(at + 7, b.lastIndexOf('\nendstream')); };
  const kids = (Object.values(obj).find((b) => /\/Type\s*\/Pages\b/.test(b)) || '').match(/\/Kids\s*\[([^\]]*)\]/);
  const ids = kids ? [...kids[1].matchAll(/(\d+) 0 R/g)].map((m) => m[1]) : [];
  const maps = {};
  const mapOf = (fontId) => {
    if (maps[fontId]) return maps[fontId];
    const t = (obj[fontId] || '').match(/\/ToUnicode (\d+) 0 R/);
    const map = {};
    for (const block of stream(t ? t[1] : '').matchAll(/beginbfchar([\s\S]*?)endbfchar/g)) {
      for (const m of block[1].matchAll(/<([0-9A-F]{4})>\s*<([0-9A-F]+)>/g)) map[m[1]] = String.fromCharCode(...m[2].match(/.{4}/g).map((h) => parseInt(h, 16)));
    }
    return (maps[fontId] = map);
  };
  return ids.map((id) => {
    const body = obj[id] || '';
    const fonts = {};
    for (const m of body.matchAll(/\/(F\d) (\d+) 0 R/g)) fonts[m[1]] = m[2];
    const contents = body.match(/\/Contents (\d+) 0 R/);
    const rows = new Map();
    for (const m of stream(contents ? contents[1] : '').matchAll(/BT \/(F\d) 12 Tf (-?[\d.]+) (-?[\d.]+) Td <([0-9A-F]*)> Tj ET/g)) {
      const map = mapOf(fonts[m[1]]);
      const text = (m[4].match(/.{4}/g) || []).map((g) => map[g] ?? '?').join('');
      const col = Math.round((Number(m[2]) - 108) / 7.2), row = Math.floor((720 - Number(m[3])) / 12);
      const line = rows.get(row) || [];
      line.push([col, text]);
      rows.set(row, line);
    }
    return [...rows.entries()].sort((a, b) => a[0] - b[0]).map(([row, parts]) => {
      parts.sort((a, b) => a[0] - b[0]);
      return [row, parts];
    });
  });
}
// the numbered headings of a PDF: [left number, heading, right number] wherever a number stands in a margin
const numberedIn = (pages) => pages.flatMap((rows) => rows.filter(([, parts]) => parts.some(([c]) => c < 0 || c > 60))
  .map(([, parts]) => [parts.filter(([c]) => c < 0).map((p) => p[1]).join(''), parts.filter(([c]) => c >= 0 && c <= 60).map((p) => p[1]).join(' '), parts.filter(([c]) => c > 60).map((p) => p[1]).join('')]));

// a .zip's parts as they stand (stored, uncompressed)
function unzip(buf) {
  const out = {};
  let at = 0;
  while (buf && at + 30 <= buf.length && buf.readUInt32LE(at) === 0x04034b50) {
    const size = buf.readUInt32LE(at + 18), nameLen = buf.readUInt16LE(at + 26), extra = buf.readUInt16LE(at + 28);
    const start = at + 30 + nameLen + extra;
    out[buf.subarray(at + 30, at + 30 + nameLen).toString('utf8')] = buf.subarray(start, start + size).toString('utf8');
    at = start + size;
  }
  return out;
}

const HARBOR = [['1', 'INT. HARBOR - DAY'], ['12A', 'EXT. QUAY - NIGHT'], ['7', 'INT. ROOM'], ['4', 'EXT. HILL - DAWN'], ['5', 'INT. CAVE']];
const NUMS = HARBOR.map((h) => h[0]);

try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    const until = (cond, label, timeout = 30000) => app.waitFor(cond, { label, timeout }).then(() => true, () => false);
    const frame = async (name) => { if (!FRAMES) return; const shot = await app.cdp('Page.captureScreenshot', { format: 'png' }); const data = shot.data ?? shot.result?.data; fs.mkdirSync(FRAMES, { recursive: true }); fs.writeFileSync(path.join(FRAMES, `${name}.png`), Buffer.from(data, 'base64')); };
    const press = async (sel, wait = 800) => { const p = await ev(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return null; e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(); return r.width ? { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) } : null; })()`);
      if (!p) return false; await app.mouseMove(p.x, p.y); await app.mouseDown(p.x, p.y); await app.mouseUp(p.x, p.y); await sleep(wait); return true; };
    const download = async (act) => {
      const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ln-'));
      await app.enableDownloads(dir);
      await act();
      const deadline = Date.now() + 15000;
      while (Date.now() < deadline) {
        await sleep(100);
        const names = fs.readdirSync(dir).filter((x) => !x.endsWith('.crdownload'));
        if (names.length === 1) {
          const size = fs.statSync(path.join(dir, names[0])).size;
          await sleep(80);
          if (size > 0 && size === fs.statSync(path.join(dir, names[0])).size) return { name: names[0], buf: fs.readFileSync(path.join(dir, names[0])) };
        }
      }
      return { name: null, buf: null };
    };

    await app.emulateDpr(1, 2560, 1250);
    await app.goto('/'); await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); null");
    await app.reload(); await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'the seams', timeout: 30000 });
    await ev(`(() => { const W = window;
      const born = (id, text, extra, k) => W.wrizoCreateJournalPage({ id, text, source: 'page', createdAt: '2026-12-26T00:00:0' + k + '.000Z', ...extra });
      const script = (id, set, order, name, scenesOf, k, more) => {
        const scenes = scenesOf.map(([h, words], i) => ({ id: id + 'h' + i, heading: { id: id + 'h' + i, t: 'scene', text: h }, body: [{ id: id + 'a' + i, t: 'action', text: words }] }));
        born(id, scenesOf.flat().join('\\n\\n'), { pageType: 'script', origin: 'project', projectId: set.id, orderIndex: order }, k);
        W.wrizoPatchEntry(id, { script: { v: 1, scenes }, pageSettings: { name, level: 0, ...(more || {}) } }); };
      const salt = W.wrizoCreateDrawer('Salt Road');
      const harbor = W.wrizoCreateBinder('Harbor', 'screenplay', salt.id);
      born('tp', 'Nan Odile\\n\\n>< Harbor\\n>< by\\n>< Nan Odile', { origin: 'project', projectId: harbor.id, orderIndex: 0 }, 0);
      W.wrizoPatchEntry('tp', { pageSettings: { template: 'title', name: 'Title Page', level: 0 } });
      script('s1', harbor, 1, 'One', [['int. harbor - day', 'The boat leaves.'], ['ext. quay - night #12A#', 'Nobody waits.'], ['7 int. room', 'She sleeps.']], 1);
      script('s2', harbor, 2, 'Two', [['ext. hill - dawn', 'Light comes up.'], ['int. cave', 'It drips.']], 2);
      const hill = W.wrizoCreateBinder('Hill', 'screenplay', salt.id);
      script('h1', hill, 1, 'Only', [['ext. ridge - noon', 'Wind over the grass.']], 3);
      const garden = W.wrizoCreateDrawer('The Garden');
      const play = W.wrizoCreateBinder('Gate Play', 'screenplay', garden.id);
      script('g1', play, 1, 'Act', [['The garden.', 'A bench.']], 4, { scriptForm: 'stage' });
      return W.wrizoFlushNow(); })()`);
    await ev("window.wrizoTheme.set('machina'); window.machina2Clock?.('23:00'); null");
    await app.reload(); await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'a new document', timeout: 30000 });
    const visit = async (id) => { await ev(`localStorage.setItem('wrizo-mode-page-${id}', 'drafting'); location.hash = '#/page/${id}'; null`); const there = await until(`location.hash.includes('/page/${id}') && !!document.querySelector('.script-sheet .script-el') && !document.querySelector('.wz-splash')`, `the page ${id}`, 60000); await sleep(1500); return there; };

    const W = '[data-export-window]';
    const open = async () => {
      if (!(await ev(`!!document.querySelector('${W}')`))) { await app.keyCombo('e', { shift: true }); await sleep(900); }
      const there = await until(`!!document.querySelector('${W} [data-export-way="fountain"]')`, 'the window', 20000);
      await sleep(1200);   // (she opens on her last way out, a text one among them: each check then picks its own)
      return there;
    };
    const close = async () => { for (const t of ['keyDown', 'keyUp']) await app.cdp('Input.dispatchKeyEvent', { type: t, key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 }); await until(`!document.querySelector('${W}')`, 'closed', 5000); };
    const way = (w) => press(`${W} [data-export-way="${w}"] .wz-export-pick`, 1200);
    const quick = (w) => download(() => press(`${W} [data-export-quick="${w}"]`, 300));
    const text = async (w) => (await quick(w)).buf?.toString('utf8') ?? '';
    const row = () => ev(`(() => { const r = document.querySelector('${W} [data-export-numbers] [data-format-row="scene-numbers"]'); const n = document.querySelector('${W} [data-export-note="layout"]');
      return { label: r?.querySelector('.wz-page-setup-label')?.textContent ?? null, picks: r ? [...r.querySelectorAll('[data-format-pick]')].map((b) => [b.getAttribute('data-format-pick'), b.textContent, b.getAttribute('aria-checked')]) : [],
        note: n?.textContent.trim() ?? null, above: !!r && !!n && r.getBoundingClientRect().width > 0 && r.getBoundingClientRect().bottom <= n.getBoundingClientRect().top + 0.5 }; })()`);
    const chosen = () => ev(`document.querySelector('${W} [data-export-numbers] [aria-checked="true"]')?.getAttribute('data-format-pick') ?? null`);
    const pick = (v) => press(`${W} [data-export-numbers] [data-format-pick="${v}"]`, 1400);
    const step = (dir) => press(`${W} [data-export-pager] button:${dir > 0 ? 'last' : 'first'}-of-type`, 350);
    // every pictured sheet: its label, what stands in each margin, and its headings
    const sheet = () => ev(`(() => { const s = document.querySelector('${W} .wz-export-preview svg[data-export-sheet="pdf"]'); if (!s) return null;
      const t = [...s.querySelectorAll('text')].map((e) => [Number(e.getAttribute('x')), Number(e.getAttribute('y')), e.textContent]).sort((a, b) => a[1] - b[1] || a[0] - b[0]);
      return { label: document.querySelector('${W} [data-export-pager] span')?.textContent.trim() ?? '', left: t.filter((r) => r[0] < 107).map((r) => r[2]), right: t.filter((r) => r[0] > 541).map((r) => r[2]),
        heads: t.filter((r) => r[0] >= 107 && /^(?:\\d+ )?(?:INT|EXT)\\./.test(r[2])).map((r) => r[2]) }; })()`);
    const sheets = async () => {
      for (let i = 0; i < 6; i += 1) await step(-1);
      const seen = [];
      for (let i = 0; i < 8; i += 1) { const s = await sheet(); if (!s || seen[seen.length - 1]?.label === s.label) break; seen.push(s); await step(1); }
      return seen;
    };
    const toPage1 = async () => { for (let i = 0; i < 6; i += 1) await step(-1); for (let i = 0; i < 6; i += 1) { if ((await sheet())?.label.startsWith('Page 1')) break; await step(1); } };
    const margins = (list, side) => list.map((s) => s[side]).filter((x) => x.length);
    const headings = (list) => list.flatMap((s) => s.heads);
    const scripts = () => ev(`JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').filter((e) => ['s1', 's2', 'h1'].includes(e.id)).map((e) => [e.id, (e.script?.scenes || []).map((s) => s.heading?.text)]).sort()`);

    await visit('s1');
    const before = await scripts();
    const opened = await open();
    await way('pdf-script');
    await ev(`document.querySelector('${W} [data-export-numbers]')?.scrollIntoView({ block: 'center' }); null`); await sleep(400);
    const r1 = await row();
    await frame('numbers-row-2560');
    // SUPERSEDED (Fable, Dec 26, 4:03 am: a sentence reads as a sentence), the old line verbatim:
    //   ok('LN1 the row stands under Script Layout, Off chosen, above the line about the layout', opened && r1.label === 'Scene Numbers' && J(r1.picks) === J([['off', 'Off', 'true'], ['left', 'Left', 'false'], ['both', 'Both Sides', 'false']]) && r1.above && r1.note === 'Standard Script Layout. Margins, Spacing and Page Numbers Are Fixed.', r1);
    ok('LN1 the row stands under Script Layout, Off chosen, above the line about the layout', opened && r1.label === 'Scene Numbers' && J(r1.picks) === J([['off', 'Off', 'true'], ['left', 'Left', 'false'], ['both', 'Both Sides', 'false']]) && r1.above && r1.note === 'Standard script layout. Margins, spacing and page numbers are fixed.', r1);

    const off = await sheets();
    await pick('left');
    const left = await sheets();
    await toPage1(); await frame('numbers-left-2560');
    ok('LN2 Left: each heading numbered in the left margin through the whole script, her typed numbers as hers; nothing at the right',
      margins(off, 'left').length === 0 && J(margins(left, 'left')) === J([NUMS.slice(0, 3), NUMS.slice(3)]) && margins(left, 'right').length === 0 && J(headings(left)) === J(HARBOR.map((h) => h[1])) && headings(off).includes('7 INT. ROOM'), { off, left });

    await pick('both');
    const both = await sheets();
    await toPage1(); await frame('numbers-both-2560');
    await app.emulateDpr(1, 1366, 768); await sleep(1200);
    await ev(`document.querySelector('${W} [data-export-numbers]')?.scrollIntoView({ block: 'center' }); null`); await sleep(400);
    await frame('numbers-both-1366'); await app.emulateDpr(1, 2560, 1250); await sleep(900);
    ok('LN3 Both Sides: the same number at both margins', J(margins(both, 'left')) === J([NUMS.slice(0, 3), NUMS.slice(3)]) && J(margins(both, 'right')) === J(margins(both, 'left')), { both });

    const pdfGot = await download(() => press(`${W} [data-export-go]`, 300));
    const pdfRows = pdfGot.buf ? numberedIn(readPdf(pdfGot.buf)) : [];
    const ftn = await text('fountain'), fdx = await text('fdx');
    const inFtn = ftn.split('\n').filter((l) => /#[0-9A-Z]+#$/.test(l));
    const inFdx = [...fdx.matchAll(/<Paragraph Type="Scene Heading" Number="([^"]*)">\s*<Text>([^<]*)<\/Text>/g)].map((m) => [m[1], m[2]]);
    ok('LN4 the PDF, Fountain and Final Draft files carry them',
      J(pdfRows) === J(HARBOR.map(([n, h]) => [n, h, n])) && J(inFtn) === J(HARBOR.map(([n, h]) => `${h} #${n}#`)) && !ftn.includes('\\#') && J(inFdx) === J(HARBOR), { pdfRows, inFtn, inFdx });

    await close();
    await visit('s2');
    await open();
    await way('pdf-page');
    const at2 = await chosen();
    const one = await sheets();
    ok('LN5 This Page counts its own headings from 1', at2 === 'both' && J(margins(one, 'left')) === J([['1', '2']]) && J(margins(one, 'right')) === J([['1', '2']]), { at2, one });

    await close();
    await ev("location.hash = '#/'; null"); await sleep(2000);
    await visit('s1');
    await open();
    await way('pdf-script');
    const kept = await chosen(), again = await sheets();
    ok('LN6 closed, to the Desk and back, no reload: Both Sides is kept with the document', kept === 'both' && J(margins(again, 'right')) === J([NUMS.slice(0, 3), NUMS.slice(3)]), { kept, again });

    await press(`${W} [data-export-scope-pick="project"]`, 1500);
    await until(`!!document.querySelector('${W} [data-export-way="fountain"]')`, 'the Project\'s ways', 15000);
    await way('fountain');
    await frame('numbers-project-2560');
    const zip = await download(() => press(`${W} [data-export-go]`, 400));
    const files = zip.buf ? unzip(zip.buf) : {};
    const harborFile = files['Harbor.fountain'] ?? '', hillFile = files['Hill.fountain'] ?? '';
    ok('LN7 This Project: each screenplay as chosen for it', NUMS.every((n) => harborFile.includes(` #${n}#`)) && hillFile.includes('EXT. RIDGE - NOON') && !/#[0-9A-Z]+#/.test(hillFile), { names: Object.keys(files), harborFile: harborFile.slice(0, 300), hillFile });

    await close();
    await visit('s1');
    await open();
    await pick('off');
    const plainFtn = await text('fountain'), plainFdx = await text('fdx');
    ok('LN8 Off again: no numbers, her typed number back in its heading', !/ #[0-9A-Z]+#$/m.test(plainFtn) && plainFtn.includes('EXT. QUAY - NIGHT \\#12A\\#') && plainFtn.includes('.7 INT. ROOM') && !plainFdx.includes('Number='), { plainFtn: plainFtn.slice(0, 400) });
    await pick('both');   // (her pick is left as Both Sides for the looks below)

    await close();
    await visit('g1');
    await open();
    const play = await row();
    await frame('numbers-play-2560');
    // SUPERSEDED (Fable, Dec 26, 4:03 am: a sentence reads as a sentence), the old line verbatim:
    //   ok('LN9 a stage play has no row; the line about the layout stands', play.picks.length === 0 && play.note === 'Standard Script Layout. Margins, Spacing and Page Numbers Are Fixed.', play);
    ok('LN9 a stage play has no row; the line about the layout stands', play.picks.length === 0 && play.note === 'Standard script layout. Margins, spacing and page numbers are fixed.', play);
    await close();

    await visit('s1');
    const after = await scripts(), shown = await ev("[...document.querySelectorAll('.script-sheet .script-el')].map((e) => e.textContent)");
    ok('LN10 her script is as it was: the choice is all that is kept', J(after) === J(before) && shown.some((t) => t.includes('#12A#')) && shown.some((t) => /^7 /.test(t)), { before, after, shown });

    // ---- the four looks, at both sizes
    for (const room of ['arbor', 'flux', 'nomad']) {
      await ev(`window.wrizoTheme.set(${J(room === 'arbor' ? 'plateau' : room)}); window.machina2Clock?.('23:00'); null`); await sleep(1500);   // (Arbor's theme is 'plateau')
      await open(); await way('pdf-script'); await toPage1();
      await ev(`document.querySelector('${W} [data-export-numbers]')?.scrollIntoView({ block: 'center' }); null`); await sleep(400);
      await frame(`numbers-look-${room}-2560`);
      await app.emulateDpr(1, 1366, 768); await sleep(1200); await ev(`document.querySelector('${W} [data-export-numbers]')?.scrollIntoView({ block: 'center' }); null`); await sleep(300); await frame(`numbers-look-${room}-1366`); await app.emulateDpr(1, 2560, 1250); await sleep(700);
      await close();
    }
  });
} catch (e) { ok('the run ended', false, String((e && e.stack) || e).slice(0, 600)); }
console.log(`EXPORT-SCENE-NUMBERS-LIVE-DEC26 VERIFY: ${fails || count !== 10 ? 'FAIL' : 'PASS'} - ${count - fails} of ${count}`);
process.exitCode = fails || count !== 10 ? 1 : 0;
