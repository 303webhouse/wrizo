// EXPORT: THE TITLE ROW, IN THE WINDOW (Fable, Dec 27, 4:05 am: "Title, the first row of Whole Document"; reorg/titleFacts.ts). A Page with no name, a letter, and a News Story with a Headline.
//   TL1  a Page with no name: Before You Export says "This Page Has No Title", and Title, the first row, holds a field, "Name This Page"
//   TL2  that line's press puts her in the field
//   TL3  what she types names the Page, the title stands in the preview, the line leaves; then Left, Center and None, Left lit
//   TL4  Center: the Word file's title is centred. None: it is not in the file
//   TL5  "Under the Title" with an author: "by Ada Marsh" once, under the title
//   TL6  a News Story: the Headline's words head the file once, in a heading; neither "Headline" nor the Doc's name is printed; no None, no line
//   TL7  a letter with no name is not asked for one
//   TL8  More's head "Title" is set as the window's small heads, with a little air above (L131; Fable, Dec 27, 6:08). Red on the tree before it
// Red without it: all seven. Run: node scripts/harness/export-title-live-dec27.mjs (from apps/desktop, after pnpm build:web)
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const fs = await import('node:fs');
const path = await import('node:path');

const J = (v) => JSON.stringify(v);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let count = 0, fails = 0;
const ok = (name, pass, detail) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || detail === undefined ? '' : '  :: ' + J(detail).slice(0, 900)}`); };
const FRAMES = process.env.WS_FRAMES || (process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite', 'frames') : '');
const BARE = 'The ferry left before the light came.\n\nOn the far shore a dog was waiting.';
const NAME = 'The Harbor Book', HEAD = 'Harbor to Close for a Week', LEDE = 'The harbor will close on Monday.';

/** A stored zip's files, by name. */
function unzip(b) {
  const out = {};
  for (let at = 0; at + 30 <= b.length && b.readUInt32LE(at) === 0x04034b50;) {
    const size = b.readUInt32LE(at + 18), n = b.readUInt16LE(at + 26), x = b.readUInt16LE(at + 28);
    out[b.slice(at + 30, at + 30 + n).toString()] = b.slice(at + 30 + n + x, at + 30 + n + x + size);
    at += 30 + n + x + size;
  }
  return out;
}
/** The Word file's paragraphs: their words, whether they are centred, their style. */
const parasOf = (buf) => ((unzip(buf)['word/document.xml']?.toString('utf8') ?? '').match(/<w:p[ >][\s\S]*?<\/w:p>/g) ?? []).map((p) => ({
  text: Array.from(p.matchAll(/<w:t(?: [^>]*)?>([^<]*)<\/w:t>/g), (m) => m[1]).join(''), centred: /<w:jc w:val="center"/.test(p), style: /<w:pStyle w:val="([^"]+)"/.exec(p)?.[1] ?? '',
})).filter((p) => p.text);

try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    const until = (cond, label, timeout = 30000) => app.waitFor(cond, { label, timeout }).then(() => true, () => false);
    const press = async (sel, wait = 800) => { const p = await ev(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return false; e.scrollIntoView({ block: 'nearest' }); e.click(); return true; })()`); await sleep(wait); return p; };
    const frame = async (name) => { if (!FRAMES) return; const shot = await app.cdp('Page.captureScreenshot', { format: 'png' }); fs.mkdirSync(FRAMES, { recursive: true }); fs.writeFileSync(path.join(FRAMES, `${name}.png`), Buffer.from(shot.data ?? shot.result?.data, 'base64')); };
    await app.emulateDpr(1, 2560, 1250);
    await app.goto('/');
    await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-2','1'); null");
    await app.reload();
    await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'the seams', timeout: 30000 });
    await ev(`(() => { const W = window, d = W.wrizoCreateDrawer('The Harbor'), p = W.wrizoCreateBinder('Harbor News', 'essay', d.id, 'academic');
      W.wrizoCreateJournalPage({ id: 'bare', text: ${J(BARE)}, createdAt: '2026-12-27T00:00:01.000Z', origin: 'loose', source: 'page', pageType: 'manuscript' });
      // a letter as the Letter preset makes one: a Page not yet named, its one Section named "Letter"
      const q = W.wrizoCreateBinder('Untitled', 'essay', d.id, 'academic');
      W.wrizoCreateJournalPage({ id: 'note', text: 'Dear Ada,\\n\\nThe lamp still works.', createdAt: '2026-12-27T00:00:02.000Z', origin: 'project', source: 'page', projectId: q.id, orderIndex: 0, pageType: 'manuscript' });
      W.wrizoPatchEntry('note', { pageSettings: { name: 'Letter' } });
      [['hl', 'Headline', ${J(HEAD)}], ['ld', 'Lede', ${J(LEDE)}]].forEach(([id, name, text], i) => { W.wrizoCreateJournalPage({ id, text, createdAt: '2026-12-27T00:00:0' + (3 + i) + '.000Z', origin: 'project', source: 'page', projectId: p.id, orderIndex: i, pageType: 'manuscript' }); W.wrizoPatchEntry(id, { pageSettings: { name } }); });
      return W.wrizoFlushNow(); })()`);
    await ev("window.wrizoTheme.set('machina'); window.machina2Clock?.('23:00'); null");

    const W = '[data-export-window]';
    const open = async (id) => {
      await app.reload();
      await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'a new document', timeout: 30000 });
      await ev(`localStorage.setItem('wrizo-mode-page-${id}', 'drafting'); location.hash = '#/page/${id}'; null`);
      await until(`location.hash.includes('/page/${id}') && !!document.querySelector('.forward-only-editor') && !document.querySelector('.wz-splash')`, 'the page', 45000);
      await sleep(1800);
      await ev("window.__blobs = []; if (!window.__spy) { window.__spy = 1; HTMLAnchorElement.prototype.click = function () {}; const real = URL.createObjectURL.bind(URL); URL.createObjectURL = (b) => { if (b instanceof Blob) window.__blobs.push(b); return real(b); }; } null");
      await app.keyCombo('e', { shift: true }); await sleep(900);
      const up = await until(`!!document.querySelector('${W} [data-export-go]')`, 'the window', 15000);
      await press(`${W} [data-export-way="docx"] .wz-export-pick`, 1500);
      return up;
    };
    const word = async () => {
      await ev('window.__blobs.length = 0; null');
      await press(`${W} [data-export-go]`, 400);
      if (!(await until('window.__blobs.some((b) => b.size > 500)', 'written', 20000))) return null;
      const got = await ev("(async () => { const a = new Uint8Array(await window.__blobs.filter((b) => b.size > 500).pop().arrayBuffer()); let s = ''; for (let i = 0; i < a.length; i += 0x8000) s += String.fromCharCode(...a.subarray(i, i + 0x8000)); return btoa(s); })()");
      return parasOf(Buffer.from(got || '', 'base64'));
    };
    const look = () => ev(`(() => { const w = document.querySelector('${W}'); if (!w) return null; const rows = [...w.querySelectorAll('[data-export-format] [data-format-row]')], row = w.querySelector('[data-format-row="title"]'), field = w.querySelector('[data-export-title-name]');
      return { line: w.querySelector('[data-bx-line="noTitle"]')?.textContent ?? null, first: rows[0]?.getAttribute('data-format-row') ?? null, field: field ? field.getAttribute('placeholder') : null,
        picks: row ? [...row.querySelectorAll('[data-format-pick]')].map((b) => b.getAttribute('data-format-pick')) : [], lit: row?.querySelector('[aria-checked="true"]')?.getAttribute('data-format-pick') ?? null,
        heads: [...w.querySelectorAll('[data-export-sheet] h1')].map((h) => h.textContent), on: document.activeElement === field }; })()`);

    // ---- the Page with no name
    const up = await open('bare');
    const a = await look();
    await frame('title-name-2560');
    ok('TL1 a Page with no name: the line says it has no title, and Title, the first row, holds "Name This Page"', up && /This Page Has No Title/.test(a.line ?? '') && a.first === 'title' && a.field === 'Name This Page' && a.picks.length === 0, a);

    await press(`${W} [data-bx-line="noTitle"]`, 700);
    const b = await look();
    ok('TL2 the line puts her in the field', b.on === true, b);

    await app.typeKeys(NAME); await sleep(1400);
    const c = await look();
    await ev("document.activeElement?.blur?.(); null"); await sleep(900);
    const d = await look(), name = await ev("(() => { window.wrizoFlushNow(); return JSON.parse(localStorage.getItem('writer-studio-journal-entries') ?? '[]').find((x) => x.id === 'bare')?.pageSettings?.name ?? null; })()");
    await frame('title-row-2560');
    ok('TL3 typing names the Page, the title stands in the preview, the line leaves; then Left, Center, None with Left lit', c.heads.includes(NAME) && name === NAME && d.line === null && d.field === null && J(d.picks) === J(['title-left', 'title-center', 'title-none']) && d.lit === 'title-left', { c, d, name });

    await press(`${W} [data-format-pick="title-center"]`, 1500);
    const mid = await word();
    await press(`${W} [data-format-pick="title-none"]`, 1500);
    const none = await word();
    const t = (ps) => (ps ?? []).filter((p) => p.text === NAME);
    ok('TL4 Center: the title is centred in the Word file; None: it is not in it', t(mid).length === 1 && t(mid)[0].centred && !!none && t(none).length === 0 && none.length > 0, { mid: mid?.slice(0, 4), none: none?.slice(0, 4) });

    await press(`${W} [data-format-pick="title-left"]`, 900);
    await press(`${W} [data-format-more]`, 900);
    await ev(`(() => { const e = document.querySelector('${W} [data-export-author]'); if (!e) return false; const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set; set.call(e, 'Ada Marsh'); e.dispatchEvent(new Event('input', { bubbles: true })); return true; })()`);
    await sleep(500);
    await press(`${W} [data-format-row="byline"] [role="switch"]`, 1500);
    const by = await word();
    await frame('title-byline-2560');
    const at = (by ?? []).findIndex((p) => p.text === NAME);
    ok('TL5 "Under the Title": "by Ada Marsh" once, under the title', at === 0 && by[1]?.text === 'by Ada Marsh' && by.filter((p) => /Ada Marsh/.test(p.text)).length === 1, by?.slice(0, 4));

    const head = await ev(`(() => { const r = document.querySelector('${W} [data-format-row="title-head"]'), s = r?.querySelector('span'), l = document.querySelector('${W} [data-format-row="byline"] .wz-page-setup-label'); return s ? { words: s.textContent, upper: getComputedStyle(s).textTransform, size: parseFloat(getComputedStyle(s).fontSize), row: l ? parseFloat(getComputedStyle(l).fontSize) : null, air: parseFloat(getComputedStyle(r).marginTop) } : null; })()`);
    ok('TL8 More\'s head "Title" is set as the window\'s small heads, with a little air above', !!head && head.words === 'Title' && head.upper === 'uppercase' && head.air >= 8 && head.size < head.row, head);

    await app.emulateDpr(1, 1366, 768); await sleep(900);
    await frame('title-row-1366');
    await app.emulateDpr(1, 2560, 1250); await sleep(900);

    // ---- the News Story
    await open('hl');
    const e = await look(), news = await word();
    await frame('title-headline-2560');
    const heads = (news ?? []).filter((p) => p.text === HEAD);
    ok('TL6 a News Story: the Headline heads the file once; "Headline" and the Doc\'s name are not printed; no None, no line', heads.length === 1 && /^(Heading1|Title)$/.test(heads[0].style) && news[0]?.text === HEAD && !news.some((p) => p.text === 'Headline' || p.text === 'Harbor News') && news.some((p) => p.text === LEDE) && e.line === null && J(e.picks) === J(['title-left', 'title-center']), { e, news: news?.slice(0, 5) });

    // ---- the letter
    await open('note');
    const f = await look();
    ok('TL7 a letter with no name is not asked for one', f.line === null, f);
  });
} catch (e) { ok('the run ended', false, String((e && e.stack) || e).slice(0, 600)); }
console.log(`EXPORT-TITLE-LIVE-DEC27 VERIFY: ${fails || count !== 8 ? 'FAIL' : 'PASS'} - ${count - fails} of ${count}`);
process.exitCode = fails || count !== 8 ? 1 : 0;
