// EXPORT: WORD'S TABLE OF CONTENTS HAS ITS PAGE NUMBERS FROM ANY SCREEN (Fable, Dec 27, 4:21 am: "Word's Table of Contents has no page numbers (Poetry Collection; the PDF has them, with its dots).
// `countDoc` is there for exactly this: find where it gets lost.") A collection of poems: its Title Page, a Contents that fills itself, two poems. The Word and PDF files are written by the window and read.
//   TP1  from the Title Page (her five fields, no writing surface up): Word's Contents gives each poem its page, the PDF's own
//   TP2  from a poem: the same
//   TP3  from the Title Page the window says as many pages as the PDF has
//   TP0  premise: on the Title Page no writing surface is up, and both files were written from both
// Run: node scripts/harness/export-toc-pages-live-dec27.mjs (from apps/desktop, after pnpm build:web)
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');

const J = (v) => JSON.stringify(v);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let count = 0, fails = 0;
const ok = (name, pass, detail) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || detail === undefined ? '' : '  :: ' + J(detail).slice(0, 900)}`); };
const TP = ['>> ', '', '>< The Salt Road', '>< by', '>< Rosa Vell'].join('\n');
const A = 'At low water the road comes up', B = 'It keeps the hour and the hand';

/** A stored zip's files, by name, as text. */
function unzip(b) {
  const out = {};
  for (let at = 0; at + 30 <= b.length && b.readUInt32LE(at) === 0x04034b50;) {
    const size = b.readUInt32LE(at + 18), n = b.readUInt16LE(at + 26), x = b.readUInt16LE(at + 28);
    out[b.slice(at + 30, at + 30 + n).toString()] = b.slice(at + 30 + n + x, at + 30 + n + x + size);
    at += 30 + n + x + size;
  }
  return out;
}
/** Each page of the app's own PDF (store/pdfWriter.ts: uncompressed, one Td and Tj a run): its lines from the top, as words. */
function pdfPages(b) {
  const s = b.toString('latin1'), objs = new Map();
  for (const m of s.matchAll(/(\d+) 0 obj\n/g)) {
    const at = m.index + m[0].length, h = s.slice(at, at + 4000).match(/^<<([\s\S]*?)>>\nstream\n/);
    if (h) objs.set(Number(m[1]), { d: h[1], st: b.subarray(at + h[0].length, at + h[0].length + Number(h[1].match(/\/Length (\d+)/)[1])) });
    else objs.set(Number(m[1]), { d: s.slice(at, s.indexOf('\nendobj', at)) });
  }
  const of = (d, key) => objs.get(Number(d.match(new RegExp(`/${key} (\\d+) 0 R`))[1]));
  const tree = [...objs.values()].find((o) => /\/Type \/Pages\b/.test(o.d));
  const kids = [...tree.d.match(/\/Kids \[([^\]]*)\]/)[1].matchAll(/(\d+) 0 R/g)].map((m) => objs.get(Number(m[1])));
  const maps = new Map();
  const mapOf = (n) => { if (!maps.has(n)) maps.set(n, new Map([...of(objs.get(n).d, 'ToUnicode').st.toString('latin1').matchAll(/<([0-9A-Fa-f]{4})> <([0-9A-Fa-f]+)>/g)].map((p) => [p[1].toUpperCase(), String.fromCharCode(...p[2].match(/.{4}/g).map((h) => parseInt(h, 16)))]))); return maps.get(n); };
  return kids.map((page) => {
    const fonts = new Map([...(page.d.match(/\/Font << ([\s\S]*?) >>/)?.[1] ?? '').matchAll(/\/F(\d+) (\d+) 0 R/g)].map((m) => [m[1], Number(m[2])]));
    const rows = new Map();
    for (const m of of(page.d, 'Contents').st.toString('latin1').matchAll(/BT \/F(\d+) [\d.]+ Tf (-?[\d.]+) (-?[\d.]+) Td <([0-9A-Fa-f]*)> Tj ET/g)) {
      const map = mapOf(fonts.get(m[1])), y = Number(m[3]);
      if (!rows.has(y)) rows.set(y, []);
      rows.get(y).push([Number(m[2]), (m[4].match(/.{4}/g) ?? []).map((g) => map.get(g.toUpperCase()) ?? '?').join('')]);
    }
    return [...rows].sort((a, c) => c[0] - a[0]).map(([, r]) => r.sort((a, c) => a[0] - c[0]).map((x) => x[1]).join(''));
  });
}
const pdfContents = (pages) => Object.fromEntries((pages.find((p) => p.includes('Table of Contents')) ?? []).map((l) => l.match(/^(.*?)\s*\.{3,}\s*(\d+)$/)).filter(Boolean).map((m) => [m[1].trim(), Number(m[2])]));
// (its own lines alone, told by their dot leader: a poem's first line is also its name there, and the poem's own paragraph says no page)
const wordContents = (xml) => Object.fromEntries(Array.from(xml.matchAll(/<w:p>([\s\S]*?)<\/w:p>/g), (m) => m[1]).filter((p) => p.includes('w:leader="dot"')).map((p) => Array.from(p.matchAll(/<w:t(?: [^>]*)?>([^<]*)<\/w:t>/g), (t) => t[1])).filter((w) => w.length >= 1 && (w[0] === A || w[0] === B)).map((w) => [w[0], /^\d+$/.test(w[1] ?? '') ? Number(w[1]) : null]));

try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    const until = (cond, label, timeout = 30000) => app.waitFor(cond, { label, timeout }).then(() => true, () => false);
    const press = async (sel, wait = 800) => { const p = await ev(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return null; e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(); return r.width ? { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) } : null; })()`); if (!p) return false; await app.mouseMove(p.x, p.y); await app.mouseDown(p.x, p.y); await app.mouseUp(p.x, p.y); await sleep(wait); return true; };
    await app.emulateDpr(1, 2560, 1250);
    await app.goto('/');
    await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); null");
    await app.reload();
    await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'the seams', timeout: 30000 });
    await ev(`(() => { const W = window, d = W.wrizoCreateDrawer('Salt Poems'), p = W.wrizoCreateBinder('Salt Poems', 'book', d.id); W.wrizoPatchProject(p.id, { docSettings: { menuType: 'poem' } });
      let n = 0; const mk = (id, name, text, extra) => { n += 1; W.wrizoCreateJournalPage({ id, text, createdAt: '2026-12-27T00:00:0' + n + '.000Z', origin: 'project', source: 'page', projectId: p.id, orderIndex: n, pageType: 'manuscript' }); W.wrizoPatchEntry(id, { pageSettings: { name, ...(extra || {}) } }); };
      mk('t-title', 'Title Page', ${J(TP)}, { template: 'title' });
      mk('t-toc', 'Table of Contents', '');
      mk('t-a', 'Poem 1', ${J(`${A}\nwhite as a held breath.`)});
      mk('t-b', 'Poem 2', ${J(`${B}\nthat would not let it swing.`)});
      return W.wrizoFlushNow(); })()`);
    const W = '[data-export-window]';
    const seen = {};
    for (const [key, page] of [['title', 't-title'], ['poem', 't-a']]) {
      await app.reload();
      await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'a new document', timeout: 30000 });
      await ev(`localStorage.setItem('wrizo-mode-page-${page}', 'drafting'); location.hash = '#/page/${page}'; null`);
      await until(`location.hash.includes('/page/${page}') && !!document.querySelector(${key === 'title' ? "'.wz-title-sheet, .mode-scroll input, .mode-scroll textarea'" : "'.forward-only-editor'"}) && !document.querySelector('.wz-splash')`, key, 45000);
      await sleep(1800);
      await ev(`window.__blobs = []; HTMLAnchorElement.prototype.click = function () {}; const real = URL.createObjectURL.bind(URL); URL.createObjectURL = (b) => { const u = real(b); if (b instanceof Blob) window.__blobs.push(b); return u; }; null`);
      const up = await ev("!!document.querySelector('.forward-only-editor')");
      await app.keyCombo('e', { shift: true }); await sleep(900);
      const out = async (way, type) => {
        await press(`${W} [data-export-way="${way}"] .wz-export-pick`, 900);
        if (!(await until(`!!document.querySelector('${W} [data-export-go]')`, way, 15000))) return null;
        await sleep(1600);
        const said = way === 'docx' ? await ev(`document.querySelector('${W} [data-export-first-page] span')?.textContent ?? null`) : null;
        await ev('window.__blobs.length = 0; null');
        await press(`${W} [data-export-go]`, 400);
        if (!(await until(`window.__blobs.some((b) => b.size > 1000 && b.type.includes(${J(type)}))`, `${way} written`, 60000))) return null;
        const got = await ev(`(async () => { const a = new Uint8Array(await window.__blobs.filter((b) => b.type.includes(${J(type)})).pop().arrayBuffer()); let s = ''; for (let i = 0; i < a.length; i += 0x8000) s += String.fromCharCode(...a.subarray(i, i + 0x8000)); return btoa(s); })()`);
        return { said, buf: Buffer.from(got || '', 'base64') };
      };
      const word = await out('docx', 'wordprocessingml'), pdf = await out('pdf', 'pdf');
      const pages = pdf ? pdfPages(pdf.buf) : [];
      seen[key] = { up, word: word ? wordContents(unzip(word.buf)['word/document.xml'].toString('utf8')) : null, pdf: pdfContents(pages), pages: pages.length, said: word?.said ?? null };
    }
    console.log(`WHAT WAS SEEN: ${J(seen)}`);
    const same = (s) => !!s.word && [A, B].every((k) => Number.isInteger(s.pdf[k]) && s.word[k] === s.pdf[k]);
    ok('TP1 from the Title Page, no writing surface up, Word\'s Contents gives each poem its page, the PDF\'s own', same(seen.title ?? {}), seen.title);
    ok('TP2 from a poem, the same', same(seen.poem ?? {}), seen.poem);
    ok('TP3 from the Title Page the window says as many pages as the PDF has', seen.title?.said === `Page 1 of ${seen.title?.pages}`, seen.title);
    ok('TP0 premise: no writing surface up on the Title Page, one up on the poem, and both files written from both', seen.title?.up === false && seen.poem?.up === true && !!seen.title?.word && !!seen.poem?.word && seen.title?.pages > 1 && seen.poem?.pages > 1, seen);
  });
} catch (e) { ok('the run ended', false, String((e && e.stack) || e).slice(0, 600)); }
console.log(`EXPORT-TOC-PAGES-LIVE-DEC27 VERIFY: ${fails || count !== 4 ? 'FAIL' : 'PASS'} - ${count - fails} of ${count}`);
process.exitCode = fails || count !== 4 ? 1 : 0;
