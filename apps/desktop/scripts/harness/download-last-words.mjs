// "DOWNLOAD EVERYTHING" HOLDS HER LAST WORDS (Fable, Dec 3, 10:19 pm): Settings' button built the file from the saved copy and saved nothing first, so words still waiting in an editor were missing from it.
// Read live on the redesign as it ships, real keys and a real pointer: she types, then presses Settings and Download everything at once. The file is caught as the browser is handed it, and Everything.md is
// read out of it.
//
//   for a Page and for a screenplay:  D0 the word is on the screen and not yet in the device's copy; D1 both presses come inside the 2 s autosave; D2 Everything.md holds the word.
//
// She is signed in; the page answers the account's own half of the download with an empty copy, so the word can only come from Everything.md.
//
// Run (repo root; the Actions harness, or a box turn):  node apps/desktop/scripts/harness/download-last-words.mjs
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default' });
const { withHarness } = await import('../runtime-verify.mjs');

const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : JSON.stringify(detail) });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const ROWS = 'writer-studio-journal-entries';

// The menus fade while she types and come back when the mouse moves, so the pointer goes there first, as hers would, and then must be able to reach the thing.
let missed = null;
const press = async (app, pick) => {
  const where = () => app.evalJs(`(() => { const e = ${pick}; if (!e) return { found: false }; e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(); const x = r.left + r.width / 2, y = r.top + r.height / 2; const h = document.elementFromPoint(x, y); return { found: true, x, y, reached: r.width > 1 && !!h && (h === e || e.contains(h)), hit: h ? h.tagName + '.' + String(h.className).slice(0, 80) : null }; })()`);
  let at = await where();
  for (let i = 0; i < 6 && at.found; i += 1) {
    await app.cdp('Input.dispatchMouseEvent', { type: 'mouseMoved', x: at.x - (i % 2), y: at.y, button: 'none', pointerType: 'mouse' });
    await sleep(80);
    at = await where();
    if (at.reached) break;
  }
  if (!at.found || !at.reached) { missed = at; return false; }
  for (const type of ['mousePressed', 'mouseReleased']) await app.cdp('Input.dispatchMouseEvent', { type, x: at.x, y: at.y, button: 'left', clickCount: 1, pointerType: 'mouse' });
  return true;
};
const one = (sel) => `[...document.querySelectorAll(${JSON.stringify(sel)})].find((n) => n.getBoundingClientRect().width > 1)`;

// Everything.md, read out of the stored (uncompressed) zip the browser was handed
const EVERYTHING = `(async () => { const blob = (window.__zips || []).slice(-1)[0]; if (!blob) return null; const b = new Uint8Array(await blob.arrayBuffer()); const v = new DataView(b.buffer); const dec = new TextDecoder();
  for (let i = 0; i + 30 <= b.length && v.getUint32(i, true) === 0x04034b50;) { const size = v.getUint32(i + 18, true), n = v.getUint16(i + 26, true), x = v.getUint16(i + 28, true); const name = dec.decode(b.subarray(i + 30, i + 30 + n)); const start = i + 30 + n + x;
    if (name === 'Everything.md') return dec.decode(b.subarray(start, start + size)); i = start + size; }
  return null; })()`;

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const until = async (js, ms = 15000) => { for (let i = 0; i < ms / 150; i += 1) { if (await ev(`!!(${js})`).catch(() => false)) return true; await sleep(150); } return false; };
  const stored = (id) => ev(`(() => { const row = (JSON.parse(localStorage.getItem('${ROWS}') || '[]')).find((r) => r.id === '${id}'); return row ? JSON.stringify([row.text, row.script || null]) : ''; })()`);

  await app.emulateDpr(1, 1366, 768);
  await app.goto('/');
  await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','4'); localStorage.setItem('wrizo-theme','plateau'); history.replaceState(null, '', '/?reorg=1#/'); true");
  await app.reload();
  await app.waitFor("!!document.querySelector('.wz-arrival') && typeof window.wrizoCreateJournalPage === 'function'", { timeout: 20000, label: 'the Desk, signed in' });
  await ev(`(() => { const W = window; const p = W.wrizoCreateProject('The Mill');
    W.wrizoCreateJournalPage({ id: 'dl-page', text: 'The rain had not stopped.', createdAt: '2026-04-01T00:00:00.000Z', source: 'page', origin: 'project', projectId: p.id, orderIndex: 0 });
    const h = 'dl-script-h';
    W.wrizoCreateJournalPage({ id: 'dl-script', text: '', pageType: 'script', script: { v: 1, scenes: [{ id: h, heading: { id: h, t: 'scene', text: 'INT. MILL' }, body: [] }] }, createdAt: '2026-04-02T00:00:00.000Z', source: null, origin: 'project', projectId: p.id, orderIndex: 1 });
    W.wrizoFlushNow(); return true; })()`);

  for (const [tag, id, field, line, word] of [
    ['Page', 'dl-page', '.forward-only-editor', '.forward-only-editor', 'quartzloft'],
    ['screenplay', 'dl-script', '.script-sheet .script-el-active', '.script-sheet .script-el', 'marlinspike'],
  ]) {
    await ev(`localStorage.setItem('wrizo-mode-page-${id}', 'drafting'); history.replaceState(null, '', '/?reorg=1#/page/${id}'); true`);
    await app.reload();
    await until(`document.querySelector('${line}') && document.querySelector('[data-reorg-rail]') && !document.querySelector('.wz-splash')`, 20000);
    // the file is caught as the browser is handed it; the account's half is an empty copy
    await ev(`(() => { window.__zips = []; const make = URL.createObjectURL.bind(URL); URL.createObjectURL = (o) => { if (o && o.type === 'application/zip') window.__zips.push(o); return make(o); };
      const click = HTMLAnchorElement.prototype.click; HTMLAnchorElement.prototype.click = function () { if (this.download) return undefined; return click.call(this); };
      const real = window.fetch.bind(window); window.fetch = (u, o) => (String(u).includes('/api/account/export') ? Promise.resolve(new Response(JSON.stringify({ tables: {} }), { status: 200, headers: { 'Content-Type': 'application/json' } })) : real(u, o)); return true; })()`);
    await sleep(1500);
    await press(app, one(line));
    await sleep(2600);   // anything the press itself saves is saved before the word is typed
    await ev(`(() => { const a = document.querySelector('${field}'); if (!a) return false; a.focus(); const r = document.createRange(); r.selectNodeContents(a); r.collapse(false); const s = getSelection(); s.removeAllRanges(); s.addRange(r); return true; })()`);
    await app.typeKeys(' ' + word);
    const typedAt = Date.now();
    const shown = (await ev(`(document.querySelector('${field}') || {}).textContent || ''`)).toLowerCase().includes(word);
    const early = (await stored(id)).toLowerCase().includes(word);
    ok(`D0 [${tag}]: the word is on the screen and not yet in the device's copy`, shown && !early, { shown, early });
    missed = null;
    const opened = await press(app, one('[data-reorg-rail] [data-category="settings"]'));
    await until("document.querySelector('button[data-download-everything]')", 900);
    const savedByThen = (await stored(id)).toLowerCase().includes(word);   // told in the report: whether opening Settings had already saved it
    const pressed = await press(app, "document.querySelector('button[data-download-everything]')");
    const after = Date.now() - typedAt;
    ok(`D1 [${tag}]: Settings and Download everything are pressed by a real pointer inside the 2 s autosave`, opened && pressed && after < 1900, { opened, pressed, after, missed, savedByThen });
    await until('(window.__zips || []).length > 0', 15000);
    const md = await ev(EVERYTHING);
    ok(`D2 [${tag}]: Everything.md in the download holds the word`, typeof md === 'string' && md.toLowerCase().includes(word), { savedByThen, md: md === null ? null : md.slice(0, 400) });
    console.log(`MEASURE [${tag}]: ${JSON.stringify({ after, savedByThen })}`);
  }
});

let bad = 0;
for (const c of checks) { console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  -- ${c.detail.slice(0, 600)}`}`); if (!c.pass) bad += 1; }
if (process.env.HARNESS_PARKED === '1') console.log('DOWNLOAD-LAST-WORDS PARKED: PASS (0 records) - a new file; it parks nothing of its own');
console.log(bad ? `\nDOWNLOAD-LAST-WORDS VERIFY: FAIL - ${bad}/${checks.length} failed` : `\nDOWNLOAD-LAST-WORDS VERIFY: PASS (${checks.length} checks)`);
process.exit(bad || !checks.length ? 1 : 0);
