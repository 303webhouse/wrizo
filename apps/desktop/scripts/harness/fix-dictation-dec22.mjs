// FIX-DICTATION-DEC22 - VOICE's Step 0 (Fable's order, Dec 22, 6:19 am; Nick: "Default is good"). A TEST, not a build: does text that arrives the way DEVICE DICTATION delivers it
// (Win+H on Windows, the phone keyboard's microphone) land correctly in every place she types, in every theme? Nobody can speak into a harness, so this drives the two streams a web page
// actually receives from dictation, through the browser's own trusted input layer (CDP), and reads what lands:
//
//   PHRASES   final text arriving in phrases at the caret            Input.insertText x2                            (beforeinput insertText)
//   HYPO      a phrase shown as it is heard and REVISED while it is   Input.imeSetComposition x3, then the commit    (compositionstart/update/end, beforeinput insertCompositionText:
//             composing ("harbor" -> "harbour"), then committed                                                       what Gboard and Windows voice typing send)
//   TWO       two such phrases, one after the other
//   CORRECT   an EARLIER word replaced after the fact (what phone dictation does, and Free Write forbids): the word is selected, then the correction arrives as insertText
//   REPLACE   the same correction as a beforeinput `insertReplacementText` (a Chromium-on-Android autocorrect / dictation correction): a SYNTHETIC event (CDP cannot send this inputType),
//             so it shows only what the page's own handlers do with it, never what the browser would add; labelled so in every line
//   SCRATCH   "scratch that": delete the last word (Ctrl+Backspace, the editing command deleteWordBackward)
//
// Surfaces (each in Flux, Arbor, Machina): Free Write, Draft, an open Card, the desktop New Note box, the phone's Write page, the phone's Note sheet.
// For each: what is on the screen, what was SAVED (every stored copy of the marker word, in localStorage: 1 = once, 2 = twice), and, on the two page surfaces, the count row's number against
// the words on the page.
//
// WHAT IS ASSERTED (the laws that must hold wherever she dictates): PHRASES, HYPO and TWO each land ONCE, whole and in order, with nothing left over from a hypothesis, on the screen and in
// what is saved; on Free Write and Draft the count row says the number of words on the page. CORRECT, REPLACE and SCRATCH are OBSERVED, never asserted: Free Write is forward-only by design,
// so what it does with a correction is a finding for the plan, not a failure. Each OBSERVE line is `OBSERVE <surface> <theme> <stream>: <LANDS|TWICE|REFUSED|...> {...}`.
// MUT lines prove the reader goes RED on a doubled phrase, a lost one and a wrong count.
// No red-first run is possible for the laws (no product change is made); the MUT lines are this file's proof that its readers can see a fault.
// Run: node scripts/harness/fix-dictation-dec22.mjs   (from apps/desktop; Actions, or a box turn: it drives a browser)
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { withHarness } from '../runtime-verify.mjs';

const PHONE = { sent: [] };   // the phone's stand-in server (url, server) and every body the phone pushed to /api/sync
const DIST = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..', 'dist-web');
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.woff': 'font/woff', '.ico': 'image/x-icon' };
// the phone's page is its own entry (/m/) with its own bundle: the same tiny stand-in as mobile-shell.mjs, signed in, with nothing to sync
function servePhone() {
  const send = (res, code, obj) => { res.writeHead(code, { 'content-type': 'application/json' }); res.end(JSON.stringify(obj)); };
  const server = http.createServer(async (req, res) => {
    const p = decodeURIComponent(req.url.split('?')[0].split('#')[0]);
    let body = ''; for await (const chunk of req) body += chunk;
    if (p === '/auth/signup-status') return send(res, 200, { open: true });
    if (p === '/auth/logout') { res.writeHead(204); return res.end(); }
    if (p.startsWith('/auth/')) return send(res, 200, { id: 'main', email: '', name: 'main' });
    if (p === '/api/sync') { PHONE.sent.push(body); return send(res, 200, { serverTime: new Date().toISOString(), pull: {}, rejected: [] }); }
    if (p === '/api/rail') return send(res, 200, { rail: { pins: {}, boxes: {} } });
    if (p === '/api/prefs') return send(res, 200, { prefs: null });
    if (p.startsWith('/api/')) return send(res, 404, { error: 'not found' });
    let file = path.join(DIST, p);
    if (!file.startsWith(DIST)) { res.writeHead(404); return res.end(); }
    if (fs.existsSync(file) && fs.statSync(file).isDirectory()) file = path.join(file, 'index.html');
    if (!fs.existsSync(file)) file = path.join(DIST, 'index.html');
    res.writeHead(200, { 'content-type': MIME[path.extname(file)] || 'application/octet-stream', 'cache-control': 'no-cache' });
    res.end(fs.readFileSync(file));
  });
  return new Promise((resolve) => server.listen(0, '127.0.0.1', () => resolve({ server, url: `http://127.0.0.1:${server.address().port}` })));
}
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = JSON.stringify;
const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail });
const observed = [];

const THEMES = (process.env.DICT_THEMES || 'flux,plateau,machina').split(',');
const ONLY = process.env.DICT_ONLY ? process.env.DICT_ONLY.split(',') : null;      // a diagnostic run: surfaces to keep
const MARK = 'harbour';
const BASE = 'Start. ';

// ---- the streams --------------------------------------------------------------------------------------------------------------------------------------------------------------------
// each returns the words that should now be at the end of what she dictated, for the law check; CORRECT / REPLACE / SCRATCH are observed only
const STREAMS = {
  PHRASES: { law: true, tail: 'The harbour was quiet and the boats were asleep.',
    run: async (app) => { await app.type('The harbour was quiet '); await sleep(150); await app.type('and the boats were asleep.'); } },
  WORD: { law: true, tail: 'harbour',
    run: async (app) => { await app.ime('harbour'); await sleep(150); } },
  IMEPHRASE: { law: true, tail: 'the harbour was quiet',
    run: async (app) => { await app.ime('the harbour was quiet'); await sleep(150); } },
  HYPO: { law: true, tail: 'the harbour was quiet',
    run: async (app) => {
      for (const hyp of ['the harbor', 'the harbour was', 'the harbour was quiet']) { await app.imeCompose(hyp); await sleep(120); }
      await app.cdp('Input.insertText', { text: 'the harbour was quiet' }); await sleep(150); } },
  TWO: { law: true, mark: 'tide', tail: 'the tide came in',
    run: async (app) => {
      for (const hyp of ['the', 'the tide']) { await app.imeCompose(hyp); await sleep(100); }
      await app.cdp('Input.insertText', { text: 'the tide' }); await sleep(200);
      for (const hyp of [' came', ' came in']) { await app.imeCompose(hyp); await sleep(100); }
      await app.cdp('Input.insertText', { text: ' came in' }); await sleep(150); } },
  CORRECT: { law: false, tail: 'I saw there boats',
    run: async (app, s) => { await app.type('I saw their boats'); await sleep(200); await s.select('their'); await sleep(80); await app.type('there'); await sleep(150); } },
  REPLACE: { law: false, tail: 'I saw there boats',
    run: async (app, s) => {
      await app.type('I saw their boats'); await sleep(200); await s.select('their'); await sleep(80);
      const r = await s.replaceEvent('there'); s.note.replaceEvent = r; await sleep(150); } },
  SCRATCH: { law: false, tail: 'I saw their ',
    run: async (app) => { await app.type('I saw their boats'); await sleep(200); await ctrlBackspace(app); await sleep(150); } },
};
const ctrlBackspace = async (app) => {
  const p = { key: 'Backspace', code: 'Backspace', windowsVirtualKeyCode: 8, nativeVirtualKeyCode: 8, modifiers: 2, commands: ['deleteWordBackward'] };
  await app.cdp('Input.dispatchKeyEvent', { type: 'rawKeyDown', ...p });
  await app.cdp('Input.dispatchKeyEvent', { type: 'keyUp', ...p });
};

// ---- the readers (pure: proven by the MUT lines) -------------------------------------------------------------------------------------------------------------------------------------
const norm = (s) => String(s ?? '').replace(/ /g, ' ').replace(/\s+/g, ' ').trim();
const countWords = (s) => (norm(s).match(/\S+/g) || []).length;
const occurrences = (hay, needle) => (hay.match(new RegExp(needle, 'gi')) || []).length;
// the verdict for a stream that must land once: LANDS, TWICE, REFUSED, or MISPLACED (there but not whole / not in order / not at the end)
const classify = (visible, tail, mark = MARK) => {
  const v = norm(visible), t = norm(tail);
  const n = occurrences(v, mark);
  if (!tail.toLowerCase().includes(mark)) return v.endsWith(t) ? 'LANDS' : v.includes(t) ? 'MISPLACED' : 'REFUSED';
  if (n === 0) return 'REFUSED';
  if (n >= 2) return 'TWICE';
  return v.endsWith(t) ? 'LANDS' : 'MISPLACED';
};
const savedClass = (savedTimes, expected) => savedTimes === expected ? 'SAVED' : savedTimes === 0 ? 'NOT-SAVED' : savedTimes > expected ? 'SAVED-TWICE' : 'SAVED-PARTLY';
{   // MUT: the readers see a fault
  ok('MUT-CLASSIFY a doubled phrase reads TWICE', classify(`${BASE}the harbour was quietthe harbour was quiet`, 'the harbour was quiet') === 'TWICE');
  ok('MUT-CLASSIFY a lost phrase reads REFUSED', classify(BASE, 'the harbour was quiet') === 'REFUSED');
  ok('MUT-CLASSIFY a phrase put before older words reads MISPLACED', classify(`the harbour was quiet ${BASE}`, 'the harbour was quiet') === 'MISPLACED');
  ok('MUT-CLASSIFY a whole phrase at the end reads LANDS', classify(`${BASE}the harbour was quiet`, 'the harbour was quiet') === 'LANDS');
  ok('MUT-COUNT the count reader counts words, not characters', countWords(`${BASE}the tide came in`) === 5 && countWords('') === 0);
  ok('MUT-SAVED a copy saved twice reads SAVED-TWICE, none NOT-SAVED', savedClass(2, 1) === 'SAVED-TWICE' && savedClass(0, 1) === 'NOT-SAVED' && savedClass(1, 1) === 'SAVED');
}

// ---- the surfaces --------------------------------------------------------------------------------------------------------------------------------------------------------------------
const bootDesk = async (app, theme, w = 1366, h = 800) => {
  await app.emulateDpr(1, w, h);
  await app.goto('/');
  await app.evalJs(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','4'); localStorage.setItem('wrizo-theme', ${J(theme)}); null`);
  await app.reload();
  await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'the seams', timeout: 20000 });
  try { await app.waitFor("!document.querySelector('.wz-splash')", { label: 'the splash gone', timeout: 15000 }); } catch { /* it may never have shown */ }
};
// every stored copy of a word, in every localStorage value (the desk's own storage; the phone's)
const storedTimes = (app, word) => app.evalJs(`(() => { let n = 0; for (let i = 0; i < localStorage.length; i++) { const v = localStorage.getItem(localStorage.key(i)) || ''; n += (v.match(new RegExp(${J(word)}, 'gi')) || []).length; } return n; })()`);
// select the first whole occurrence of `word` across the text nodes of a contenteditable, or in a textarea
const SELECT_JS = (rootExpr, word) => `(() => { const root = ${rootExpr}; if (!root) return false;
  if (root.tagName === 'TEXTAREA') { const i = root.value.indexOf(${J(word)}); if (i < 0) return false; root.focus(); root.setSelectionRange(i, i + ${word.length}); return true; }
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT); const nodes = []; let n; let all = '';
  while ((n = w.nextNode())) { nodes.push([n, all.length]); all += n.nodeValue; }
  const i = all.indexOf(${J(word)}); if (i < 0) return false;
  const at = (k) => { for (let j = nodes.length - 1; j >= 0; j--) if (nodes[j][1] <= k) return [nodes[j][0], k - nodes[j][1]]; return null; };
  const a = at(i), b = at(i + ${word.length}); if (!a || !b) return false;
  root.focus(); const r = document.createRange(); r.setStart(a[0], a[1]); r.setEnd(b[0], b[1]); const s = getSelection(); s.removeAllRanges(); s.addRange(r); return true; })()`;
const REPLACE_JS = (rootExpr, data) => `(() => { const root = ${rootExpr}; if (!root) return null; const before = root.tagName === 'TEXTAREA' ? root.value : root.innerText;
  const ev = new InputEvent('beforeinput', { inputType: 'insertReplacementText', data: ${J(data)}, bubbles: true, cancelable: true });
  const notPrevented = root.dispatchEvent(ev); const after = root.tagName === 'TEXTAREA' ? root.value : root.innerText;
  return { synthetic: true, defaultPrevented: !notPrevented, changed: before !== after }; })()`;

const ED = '.forward-only-editor';
const COUNT = '.mode-pmeta > span:first-child';
const pageSurface = (stage) => ({
  hasCount: true,
  open: async (app, theme) => {
    await bootDesk(app, theme);
    await app.evalJs(`window.wrizoCreateJournalPage(${J({ id: 'dict-p', text: BASE, createdAt: '2026-04-01T00:00:00.000Z', origin: 'loose', source: 'page' })})`);
    await app.evalJs(`localStorage.setItem('wrizo-mode-page-dict-p', ${J(stage)}); null`);
    await sleep(400);
    await app.evalJs("location.hash = '#/page/dict-p'");
    await app.waitFor(`!!document.querySelector(${J(ED)})`, { label: 'the page', timeout: 20000 });
    await sleep(900);
    await app.evalJs(`(() => { const ed = document.querySelector(${J(ED)}); ed.focus(); const r = document.createRange(); r.selectNodeContents(ed); r.collapse(false); const s = getSelection(); s.removeAllRanges(); s.addRange(r); return true; })()`);
    await sleep(250);
  },
  read: async (app) => ({
    visible: await app.evalJs(`document.querySelector(${J(ED)}).innerText`),
    count: await app.evalJs(`(() => { const e = document.querySelector(${J(COUNT)}); return e ? e.innerText : null; })()`),
  }),
  select: (app, word) => app.evalJs(SELECT_JS(`document.querySelector(${J(ED)})`, word)),
  replace: (app, data) => app.evalJs(REPLACE_JS(`document.querySelector(${J(ED)})`, data)),
  save: async (app) => { await app.evalJs("location.hash = '#/drawers'"); await sleep(1200); await app.waitFor("typeof window.wrizoFlushNow === 'function'", { label: 'the flush seam', timeout: 20000 }); await app.evalJs('window.wrizoFlushNow && window.wrizoFlushNow()'); await sleep(300); },
  stored: (app) => app.evalJs(`(() => { const rows = JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]'); const r = rows.find((x) => x.id === 'dict-p'); return r ? String(r.text) : ''; })()`),
});
const SURFACES = {
  freewrite: pageSurface('journal'),
  draft: pageSurface('drafting'),
  card: {
    hasCount: false,
    open: async (app, theme) => {
      await bootDesk(app, theme);
      const boxes = [{ id: 'dict-a', kind: 'text', x: 0.3, y: 0.2, w: 0.24, h: 0.12, z: 1, text: BASE.trim() }];
      await app.evalJs(`window.wrizoCreateJournalPage(${J({ id: 'dict-b', text: 'Dictation', pageType: 'board', boxes, createdAt: '2026-04-02T00:00:00.000Z', origin: null, source: null })})`);
      await sleep(500);
      await app.evalJs("location.hash = '#/page/dict-b'");
      await app.waitFor("!!document.querySelector('.board-canvas [data-box-id=\"dict-a\"]')", { label: 'the Board', timeout: 20000 });
      await sleep(800);
      const c = await app.evalJs(`(() => { const e = document.querySelector('.board-canvas [data-box-id="dict-a"]'); const r = e.getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) }; })()`);
      const m = (type, x, y, o = {}) => app.cdp('Input.dispatchMouseEvent', { type, x, y, button: 'left', buttons: type === 'mouseReleased' ? 0 : 1, clickCount: 1, pointerType: 'mouse', ...o });
      await app.mouseMove(c.x, c.y); await m('mousePressed', c.x, c.y); await m('mouseReleased', c.x, c.y); await sleep(60);
      await m('mousePressed', c.x, c.y, { clickCount: 2 }); await m('mouseReleased', c.x, c.y, { clickCount: 2 });
      await app.waitFor("!!document.querySelector('.board-popup .board-popup-editor')", { label: 'the Card open', timeout: 8000 });
      await sleep(400);
      const e = await app.evalJs(`(() => { const r = document.querySelector('.board-popup .board-popup-editor').getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(Math.min(r.bottom - 12, r.top + 40)) }; })()`);
      await m('mousePressed', e.x, e.y); await m('mouseReleased', e.x, e.y); await sleep(200);
    },
    stored: (app) => app.evalJs(`(() => { const rows = JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]'); const r = rows.find((x) => x.id === 'dict-b'); const b = r && (r.boxes || []).find((x) => x.id === 'dict-a'); return b ? String(b.text) : ''; })()`),
    read: async (app) => ({ visible: await app.evalJs("document.querySelector('.board-popup .board-popup-editor').innerText"), count: null }),
    select: (app, word) => app.evalJs(SELECT_JS("document.querySelector('.board-popup .board-popup-editor')", word)),
    replace: (app, data) => app.evalJs(REPLACE_JS("document.querySelector('.board-popup .board-popup-editor')", data)),
    save: async (app) => { await app.evalJs("(() => { const b = document.querySelector('.board-popup-close'); if (b) b.click(); return !!b; })()"); await sleep(700); await app.evalJs("location.hash = '#/drawers'"); await sleep(1200); await app.waitFor("typeof window.wrizoFlushNow === 'function'", { label: 'the flush seam', timeout: 20000 }); await app.evalJs('window.wrizoFlushNow && window.wrizoFlushNow()'); await sleep(300); },
  },
  note: {
    hasCount: false,
    open: async (app, theme) => {
      await bootDesk(app, theme);
      await app.goto('/drawers');
      await app.waitFor("!!document.querySelector('.desk-rail-catch')", { label: 'the rail', timeout: 20000 });
      await app.evalJs("document.querySelector('.desk-rail-catch').click()");
      await app.waitFor("!!document.querySelector('[data-new-note] textarea')", { label: 'New Note', timeout: 10000 });
      await app.evalJs("document.querySelector('[data-new-note] textarea').focus()");
      await app.type(BASE); await sleep(250);
    },
    stored: (app) => app.evalJs("(window.wrizoNotes ? window.wrizoNotes.list().map((n) => n.box.text).join('\\n') : '')"),
    read: async (app) => ({ visible: await app.evalJs("document.querySelector('[data-new-note] textarea').value"), count: null }),
    select: (app, word) => app.evalJs(SELECT_JS("document.querySelector('[data-new-note] textarea')", word)),
    replace: (app, data) => app.evalJs(REPLACE_JS("document.querySelector('[data-new-note] textarea')", data)),
    // Keep puts her words in Notes: that is the saved copy
    save: async (app) => { await app.evalJs("document.querySelector('[data-new-note-keep]') && document.querySelector('[data-new-note-keep]').click()"); await sleep(500); await app.waitFor("typeof window.wrizoFlushNow === 'function'", { label: 'the flush seam', timeout: 20000 }); await app.evalJs('window.wrizoFlushNow && window.wrizoFlushNow()'); await sleep(300); },
  },
};
const phoneSurface = (which) => ({
  hasCount: false,
  phone: true,
  themes: ['phone'],
  // the phone keeps a note in more than one place (the page, the waiting copy, its drafts): the check reads KEY BY KEY, so a word held twice in ONE key is a double and a word held once in two keys is not
  stored: (app) => app.evalJs("(() => { let all = ''; for (let i = 0; i < localStorage.length; i++) { const v = localStorage.getItem(localStorage.key(i)) || ''; all += ' ' + v; } return all; })()"),
  // the Note sheet's words, once Send is pressed, wait in the queue and go to the server: both places are read (a body the phone pushed counts as a key of its own)
  perKey: async (app, word) => {
    const stored = await app.evalJs(`(() => { const out = {}; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); const n = ((localStorage.getItem(k) || '').match(new RegExp(${J(word)}, 'gi')) || []).length; if (n) out[k] = n; } return out; })()`);
    const pushed = Object.fromEntries(PHONE.sent.map((b, i) => [`sync#${i}`, (b.match(new RegExp(word, 'gi')) || []).length]).filter(([, n]) => n));
    return { ...stored, ...pushed };
  },
  open: async (app, theme) => {
    PHONE.sent.length = 0;
    await bootDesk(app, 'flux', 390, 844);
    await app.cdp('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
    if (!PHONE.url) { const sv = await servePhone(); PHONE.url = sv.url; PHONE.server = sv.server; }
    await app.cdp('Page.navigate', { url: `${PHONE.url}/m/#/${which === 'pad' ? 'write' : 'desk'}` });
    await sleep(1200);
    // the stand-in's origin keeps its storage from one scenario to the next: start from none, so a waiting note of an earlier scenario is never counted as this one's
    await app.evalJs('localStorage.clear(); sessionStorage.clear(); null');
    await app.cdp('Page.navigate', { url: `${PHONE.url}/m/#/${which === 'pad' ? 'write' : 'desk'}` });
    await app.cdp('Page.reload', {});
    await sleep(1500);
    if (which === 'pad') {
      await app.waitFor("!!document.querySelector('textarea[data-write-page]')", { label: 'the phone Write page', timeout: 20000 });
      await app.evalJs("document.querySelector('textarea[data-write-page]').focus()");
    } else {
      await app.waitFor("!!document.querySelector('.mc-plus')", { label: 'the phone Desk', timeout: 20000 });
      await app.evalJs("document.querySelector('.mc-plus').click()");
      await app.waitFor("!!document.querySelector('#mc-note')", { label: 'the phone Note sheet', timeout: 10000 });
      await app.evalJs("document.querySelector('#mc-note').focus()");
    }
    await app.type(BASE); await sleep(250);
  },
  read: async (app) => ({ visible: await app.evalJs(`document.querySelector(${J(which === 'pad' ? 'textarea[data-write-page]' : '#mc-note')}).value`), count: null }),
  select: (app, word) => app.evalJs(SELECT_JS(`document.querySelector(${J(which === 'pad' ? 'textarea[data-write-page]' : '#mc-note')})`, word)),
  replace: (app, data) => app.evalJs(REPLACE_JS(`document.querySelector(${J(which === 'pad' ? 'textarea[data-write-page]' : '#mc-note')})`, data)),
  save: async (app) => { if (which === 'note') { await app.evalJs("(() => { const b = document.querySelector('[data-send]'); if (b) b.click(); return !!b; })()"); await sleep(1800); } else await sleep(900); },   // the Write page keeps its words as she types (the waiting note); the Note sheet keeps them when she presses Send, and the stand-in server records what was sent
});
SURFACES.phonepad = phoneSurface('pad');
SURFACES.phonenote = phoneSurface('note');

// ---- the run -------------------------------------------------------------------------------------------------------------------------------------------------------------------------
await withHarness(async (app) => {
  await app.cdp('Page.addScriptToEvaluateOnNewDocument', { source: "if (location.pathname.indexOf('/m/') === 0 && !/[?&]anew/.test(location.search)) history.replaceState(history.state, '', location.pathname + (location.search ? location.search + '&' : '?') + 'anew=0' + location.hash);" });   // THE OLD FRAME, asked for by name (MOBILE-B, Dec 27; Fable, 4:41 am: the new phone is the phone; `?anew=0` keeps the old frame, which still serves the tablet, and this check reads it)
  for (const sid of Object.keys(SURFACES).filter((k) => !ONLY || ONLY.includes(k))) {
    const S = SURFACES[sid];
    for (const theme of (S.themes || THEMES)) {
      for (const [stid, ST] of Object.entries(STREAMS)) {
        const label = `${sid} ${theme} ${stid}`;
        const note = {};
        try {
          await S.open(app, theme);
          const before = (await S.read(app)).visible;
          const surf = { select: (w) => S.select(app, w), replaceEvent: (d) => S.replace(app, d), note };
          await ST.run(app, surf);
          await sleep(500);
          const after = await S.read(app);
          await S.save(app);
          const marker = ST.law ? (ST.mark || MARK) : 'boats';
          const savedText = await S.stored(app);
          const saved = occurrences(String(savedText), marker);
          const anywhere = await storedTimes(app, marker);
          const verdict = ST.law ? classify(after.visible, ST.tail, ST.mark || MARK) : classify(after.visible, ST.tail, 'there');
          let savedV = savedClass(saved, ST.law ? 1 : saved);   // observed streams: the number is shown, no law
          let perKey = null;
          if (S.perKey) { perKey = await S.perKey(app, marker); const counts = Object.values(perKey); savedV = counts.length > 0 && counts.every((n) => n === 1) ? 'SAVED' : counts.length === 0 ? 'NOT-SAVED' : 'SAVED-TWICE'; }
          const words = countWords(after.visible);
          const counted = after.count ? Number((String(after.count).match(/\d+/) || [null])[0]) : null;
          const rec = { stream: stid, surface: sid, theme, verdict, saved: ST.law ? savedV : `${saved}x`, visibleTail: norm(after.visible).slice(-60), wordsOnPage: words, countRow: counted, anywhere, perKey, base: norm(before).slice(0, 20), ...note };
          observed.push(rec);
          // RETIRED with the DICT-1 mend (Dec 22; Fable: the lines "are retired in the same commit"). They asserted the doubled draw was STILL there. Their successor is the LAW lines below, which now hold
          // Free Write's compositions like every other surface's (and fix-dict1-dec22.mjs holds the mend's own edges). The old lines, verbatim:
          //   const openFW = sid === 'freewrite' && ['WORD', 'IMEPHRASE', 'HYPO', 'TWO'].includes(stid) && verdict === 'TWICE';
          //   if (openFW) {   // OPEN DICT-1 (found by this check, Dec 22): reported, not mended here; the line below flips the day it is mended
          //     console.log(`OPEN DICT-1 ${label}: a committed composition is drawn twice on Free Write (saved once; the count row counts it once) ${J(rec)}`);
          //     ok(`OPEN DICT-1 ${label}: the doubled draw is still there (this line goes red the day it is mended, and is then retired with the carve-out)`, verdict === 'TWICE' && savedV === 'SAVED', J(rec));
          if (ST.law) {
            ok(`LAW ${label}: lands once, whole and in order, nothing left of the hypothesis (${verdict})`, verdict === 'LANDS', J(rec));
            ok(`LAW ${label}: what is saved holds the phrase once (${savedV})`, savedV === 'SAVED', J(rec));
            if (S.hasCount && counted !== null) ok(`LAW ${label}: the count row says the words on the page (${counted} vs ${words})`, counted === words, J(rec));
          } else {
            console.log(`OBSERVE ${label}: ${verdict} ${J(rec)}`);
            ok(`OBSERVED ${label}: the scenario ran to its end (a record, not a law)`, true, J(rec));
          }
        } catch (e) {
          ok(`${ST.law ? 'LAW' : 'OBSERVED'} ${label}: the scenario ran`, false, String(e && e.message || e).slice(0, 300));
        }
      }
    }
  }
});

if (PHONE.server) PHONE.server.close();
for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}  [${c.detail}]`);
console.log('DICTATION TABLE ' + J(observed));
{   // the table is kept as a file beside the frames (Actions uploads $RUNNER_TEMP/suite): a passing run keeps no console output
  const dir = path.join(process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite') : os.tmpdir(), 'fix-dictation');
  try { fs.mkdirSync(dir, { recursive: true }); fs.writeFileSync(path.join(dir, 'table.json'), JSON.stringify({ observed, checks }, null, 1)); } catch { /* no place to keep it */ }
}
const pass = checks.length > 0 && checks.every((c) => c.pass);
console.log(`DICTATION VERIFY: ${pass ? 'PASS' : 'FAIL'} (${checks.filter((c) => c.pass).length}/${checks.length})`);
process.exit(pass ? 0 : 1);
