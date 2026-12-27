// EVERY PRESET, OUT OF THE DOOR (PRESETS-B's scratch walk; nothing is built or kept in the app). Each kind: made at New, filled with the sample words, exported by the app's own Export window.
//   node zz-outdoor/walk.mjs work,everyday      (inside a box turn)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { WORDS, TITLES } from './zz-od-words.mjs';
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const HERE = path.dirname(fileURLToPath(import.meta.url));
const ALL = JSON.parse(fs.readFileSync(path.join(HERE, 'zz-od-presets.json'), 'utf8'));
const want = (process.env.ZZ_WANT || '').split(',').filter(Boolean);
const list = ALL.filter((p) => want.includes(p.fam) || want.includes(p.id));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms)), J = JSON.stringify;
const TYPES = ['S', 'A', 'C', 'P', 'D'];   // Ctrl + 1..5 (scriptKeys TYPE_CYCLE)
const SUB = !!process.env.ZZ_SUB;   // the same files with As a Submission switched on
const GUIDE = process.env.ZZ_GUIDE || '';   // the same Page with its style guide picked, as a student would ('mla' or 'apa')
const OUT = path.join(HERE, '..', '..', 'zz-od-out');

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const soft = async (e, t = 15000) => { try { await app.waitFor(e, { label: e.slice(0, 60), timeout: t }); return true; } catch { return false; } };
  const press = async (sel, wait = 500) => {
    const at = await ev(`(() => { const e = [...document.querySelectorAll(${J(sel)})].find((x) => x.getClientRects().length); if (!e) return null; e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) }; })()`);
    if (!at) return false;
    await app.mouseMove(at.x, at.y); await app.mouseDown(at.x, at.y); await app.mouseUp(at.x, at.y); await sleep(wait); return true;
  };
  const ctrl = async (digit) => { for (const type of ['rawKeyDown', 'keyUp']) await app.cdp('Input.dispatchKeyEvent', { type, key: digit, code: 'Digit' + digit, windowsVirtualKeyCode: 48 + Number(digit), modifiers: 2 }); await sleep(60); };
  const spy = () => ev(`(() => { window.__prints = []; window.__dl = []; window.__blobs = [];
    window.print = () => {};
    new MutationObserver((l) => { for (const m of l) for (const n of m.addedNodes) { if (n.nodeName !== 'IFRAME' || !n.hasAttribute('data-print-frame')) continue;
      n.contentWindow.print = () => { window.__prints.push('<!doctype html>' + n.contentDocument.documentElement.outerHTML); }; } }).observe(document.body, { childList: true });
    HTMLAnchorElement.prototype.click = function () { window.__dl.push(this.download); };
    window.__errors = []; window.addEventListener('error', (e) => window.__errors.push(String(e.message))); window.addEventListener('unhandledrejection', (e) => window.__errors.push(String(e.reason && e.reason.stack || e.reason))); const ce = console.error.bind(console); console.error = (...x) => { window.__errors.push(x.map(String).join(' ').slice(0, 300)); ce(...x); };
    const real = URL.createObjectURL.bind(URL); URL.createObjectURL = (b) => { const u = real(b); if (b instanceof Blob) window.__blobs.push(b); return u; }; return null; })()`);
  await app.emulateDpr(1, 1366, 768);
  const submission = async (log) => {
    const on = await ev("document.querySelector('[data-switch=\"exportSubmission\"]')?.getAttribute('aria-checked') ?? null");
    if (on === null) { if (!log.notes.includes('no As a Submission here')) log.notes.push('no As a Submission here'); return; }
    log.submission = true;
    if (on === 'true') { await sleep(1500); return; }
    await press('[data-switch="exportSubmission"]', 900);
    const n = await ev("document.querySelectorAll('[data-export-submission] input:not([type=checkbox]):not([type=radio])').length");
    for (let i = 0; i < n; i += 1) {
      await ev(`(() => { const e = [...document.querySelectorAll('[data-export-submission] input:not([type=checkbox]):not([type=radio])')][${i}]; e.scrollIntoView({ block: 'nearest' }); e.focus(); e.select(); return null; })()`);
      await app.typeKeys(i === 0 ? 'Marin Hale' : 'marin.hale@example.com'); await sleep(200);
    }
    await sleep(1800);
    log.hollow = await ev("!!document.querySelector('[data-export-window] [data-export-none], [data-export-window] [data-export-hollow]')");
  };

  for (const p of list) {
    const dir = path.join(OUT, p.id); fs.mkdirSync(dir, { recursive: true });
    const log = { id: p.id, label: p.label, fam: p.fam, notes: [] };
    try {
      await app.goto('/');
      await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-first-run-done','1'); localStorage.setItem('wrizo-splash-hold','50'); null");
      await app.reload();
      await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'seams', timeout: 20000 });
      await ev("window.wrizoCreateJournalPage({ id: 'od-a', text: 'x', createdAt: '2026-04-01T00:00:00.000Z', source: 'page', origin: 'loose' }); window.wrizoFlushNow(); null");
      await ev("history.replaceState(null, '', '/?reorg=1#/page/od-a'); null");
      await app.reload();
      await soft("!!document.querySelector('[data-reorg-rail]')", 20000); await soft("!document.querySelector('.wz-splash')"); await sleep(500);
      // New, as she would: Every Preset, the kind's own name
      if (!(await ev("!!document.querySelector('[data-onelist]')"))) await press('[data-reorg-rail] [data-category="reorg-docs"]', 700);
      await press('[data-onelist] [data-new="window"]', 700);
      await press('[data-new-every]', 600);
      await app.typeKeys(p.label); await sleep(400);
      const before = await ev('location.hash');
      if (!(await press(`[data-new-window] [data-new-preset=${J(p.id)}]`, 900))) { log.notes.push('not found in Every Preset'); throw new Error('not found'); }
      await soft(`location.hash !== ${J(before)}`); await sleep(700);
      let doc = await ev(`(() => { window.wrizoFlushNow(); const id = (/#\\/page\\/([^/?#]+)/.exec(location.hash) || [])[1]; const e = JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((x) => x.id === id);
        return e && e.projectId ? window.wrizoParts.partsOfDoc(e.projectId).map((s) => ({ id: s.id, name: s.named ? s.name : '' })) : [{ id, name: '' }]; })()`);
      if (GUIDE) {
        await app.keyCombo('k'); await sleep(500); await app.typeKeys(GUIDE === 'mla' ? 'MLA' : 'APA'); await sleep(900);
        log.find = await ev("[...document.querySelectorAll('[data-find-row]')].map((e) => e.dataset.findRow).slice(0, 8)");
        await ev("[...document.querySelectorAll('[data-find-row]')].find((e) => /styleguide|style-guide|guide/i.test(e.dataset.findRow))?.click()"); await sleep(900);
        log.guidePicked = await press(`[data-style-guide="${GUIDE}"]`, 1500);
        await ev('window.wrizoFlushNow(); null'); await sleep(600);
        doc = await ev(`(() => { const id = (/#\\/page\\/([^/?#]+)/.exec(location.hash) || [])[1]; const e = JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((x) => x.id === id);
          return e && e.projectId ? window.wrizoParts.partsOfDoc(e.projectId).map((s) => ({ id: s.id, name: s.named ? s.name : '' })) : [{ id, name: '' }]; })()`);
        log.guide = await ev(`(() => { const id = (/#\\/page\\/([^/?#]+)/.exec(location.hash) || [])[1]; return window.wrizoDocSettings?.styleGuideOf(id) ?? null; })()`);
      }
      log.sections = doc.map((s) => s.name);
      if (TITLES[p.id]) { log.title = TITLES[p.id]; await ev(`(() => { const id = (/#\\/page\\/([^/?#]+)/.exec(location.hash) || [])[1]; const e = JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((x) => x.id === id);
        if (e && e.projectId) window.wrizoPatchProject(e.projectId, { title: ${J(TITLES[p.id])} }); else window.wrizoParts.renamePart(id, ${J(TITLES[p.id])}); window.wrizoFlushNow(); return null; })()`); }
      const words = { 'Heading Block': 'Ada Marsh\nProfessor Vale\nEnglish 101\n3 March 2027', ...(WORDS[p.id] || {}) };   // (a paper is born with its guide now: she fills the block)
      for (const s of doc) {
        const w = words[s.name] ?? (doc.length === 1 ? Object.values(words)[0] : undefined);
        if (typeof w === 'string') await ev(`window.wrizoPatchEntry(${J(s.id)}, { text: ${J(w)} }); window.wrizoFlushNow(); null`);
      }
      for (const s of doc) if (words.__names?.[s.name]) await ev(`window.wrizoParts.renamePart(${J(s.id)}, ${J(words.__names[s.name])}); window.wrizoFlushNow(); null`);
      for (const s of doc) {
        const w = words[s.name];
        if (!Array.isArray(w)) continue;
        await ev(`localStorage.setItem('wrizo-mode-page-${s.id}', 'drafting'); location.hash = '#/page/${s.id}'; null`);
        if (!(await soft("!!document.querySelector('.script-el')", 8000))) { log.notes.push(`no script sheet for ${s.name}`); continue; }
        await sleep(500);
        await press('.script-el:last-of-type', 300);
        for (let i = 0; i < w.length; i += 1) {
          const [k, text] = w[i];
          await ctrl(String(TYPES.indexOf(k) + 1));
          await app.cdp('Input.insertText', { text }); await sleep(120);
          if (await ev("!!document.querySelector('.script-autocomplete')")) { await app.key('Escape'); await sleep(120); }
          if (i < w.length - 1) { await app.key('Enter'); await sleep(150); }
        }
        await sleep(900); await ev('window.wrizoFlushNow(); null');
        log.elements = (log.elements || []).concat([[await ev("document.querySelectorAll('.script-el').length"), w.length]]);
      }
      // out of the door: the first Section, then the app's own Export
      // (from a script Section where there is one: a play's Title Page offers the plain document, its Acts the script)
      const first = (doc.find((s) => Array.isArray(words[s.name])) || doc[0]).id;
      await ev(`localStorage.setItem('wrizo-mode-page-${first}', 'drafting'); history.replaceState(null, '', '/?reorg=1#/page/${first}'); null`);
      await app.reload();
      await soft("!!document.querySelector('[data-reorg-rail]')", 20000); await soft("!document.querySelector('.wz-splash')"); await sleep(1200);
      await spy();
      await press('[data-top-export]', 1500);
      if (!(await soft("!!document.querySelector('[data-export-window]')", 8000))) { log.notes.push('no export window'); throw new Error('no export'); }
      await sleep(900);
      log.ways = await ev("[...document.querySelectorAll('[data-export-way]')].map((b) => b.getAttribute('data-export-way'))");
      log.head = await ev("(document.querySelector('[data-export-window]')?.innerText || '').split('\\n').slice(0, 4).join(' | ')");
      if (log.ways.includes('docx')) {
        await press('[data-export-way="docx"]', 700);
        if (SUB) await submission(log);
        const n = await ev('window.__blobs.length');
        await press('[data-export-go]', 800);
        if (await soft(`window.__blobs.length > ${n}`, 20000)) {
          const b64 = await ev("new Promise((r) => { const f = new FileReader(); f.onload = () => r(String(f.result).split(',')[1]); f.readAsDataURL(window.__blobs[window.__blobs.length - 1]); })");
          fs.writeFileSync(path.join(dir, 'word.docx'), Buffer.from(b64, 'base64'));
          log.docxName = await ev('window.__dl[window.__dl.length - 1] || null');
        } else log.notes.push('Word not made');
      }
      const pdfWay = log.ways.includes('pdf') ? 'pdf' : log.ways.includes('pdf-script') ? 'pdf-script' : null;
      if (pdfWay) {
        await press(`[data-export-way="${pdfWay}"]`, 2500);
        if (SUB) await submission(log);
        const n = await ev('window.__blobs.length');
        await press('[data-export-go]', 900);
        if (await soft(`window.__blobs.length > ${n}`, 40000)) {
          const b64 = await ev("new Promise((r) => { const f = new FileReader(); f.onload = () => r(String(f.result).split(',')[1]); f.readAsDataURL(window.__blobs[window.__blobs.length - 1]); })");
          fs.writeFileSync(path.join(dir, 'app.pdf'), Buffer.from(b64, 'base64'));
          log.pdfName = await ev('window.__dl[window.__dl.length - 1] || null');
        } else { log.notes.push('PDF not made'); log.said = await ev("(document.querySelector('[data-export-window]')?.innerText || '').replace(/\\s+/g, ' ').slice(0, 900)"); log.go = await ev("(() => { const b = document.querySelector('[data-export-go]'); return b ? [b.textContent, b.disabled, b.getAttribute('aria-disabled')] : null; })()"); log.errors = await ev("(window.__errors || []).slice(0, 4)"); }
      }
    } catch (e) { log.notes.push(String(e.message || e).slice(0, 200)); }
    fs.writeFileSync(path.join(dir, 'log.json'), JSON.stringify(log));
    console.log(`${p.id}: ${log.notes.length ? log.notes.join('; ') : 'ok'} | ${(log.sections || []).length} sections | ${log.head || ''}`.slice(0, 300));
  }

});
let n = 0;
const TOP = SUB ? 'out-sub' : GUIDE ? 'out-guide' : 'out';
for (const p of list) for (const f of ['log.json', 'word.docx', 'app.pdf']) {
  const at = path.join(OUT, p.id, f);
  if (fs.existsSync(at)) { console.log(`@@FILE ${TOP}/${p.id}/${f} ${fs.readFileSync(at).toString('base64')}`); n += 1; }
}
console.log(`ZZ-OD VERIFY: FAIL - kept on purpose, ${n} files (expected ${list.length})`);
process.exitCode = 1;
