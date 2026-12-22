// S0 MEASUREMENT FOR THE PAGE NUMBERS (Fable, Dec 22, 7:05 am: "Put the seeded .docx files ... with the screen's count for each in a text file, and I write its counts beside them"). Never merged.
// For each face x line spacing: a three-Section Doc (every Section the same Page Setup) and its one-Section twin (the same words run on), seeded through the app's seams, opened, the screen's own page
// count read off the one list (window.wrizoPageBreaks), and the Word file taken through the app's own Publish button. Also the browser's `line-height: normal` for each face of the roster.
// Writes to the run's artifact: page-numbers-s0/*.docx, screen-counts.tsv, browser-line-heights.tsv. It measures; its checks only say the run is complete.
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const q = (s) => JSON.stringify(s);
let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${JSON.stringify(got)}`}`); };

// ---- the words: fixed, so every run makes the same Doc
const WORDS = ('the river ran under the old stone bridge where she had first seen the lanterns and nobody in the town would say why they burned all night along the quay while the boats came in slow and heavy with salt and the '
  + 'ferry man counted his coins twice before he spoke of the winter that took the mill and the two brothers who never came back from the north road it was a plain story told plainly and she wrote it down in the margin').split(' ');
let seed = 7;
const rnd = (n) => { seed = (seed * 48271) % 2147483647; return seed % n; };
const sentence = () => { const n = 8 + rnd(12); const out = Array.from({ length: n }, () => WORDS[rnd(WORDS.length)]); out[0] = out[0][0].toUpperCase() + out[0].slice(1); return `${out.join(' ')}.`; };
const paragraph = () => Array.from({ length: 4 + rnd(3) }, sentence).join(' ');
const sectionText = () => Array.from({ length: 24 }, paragraph).join('\n\n');

const FACE = {
  'times-new-roman': { name: 'Times New Roman', generic: 'serif', source: 'named', fallback: 'Tinos' },
  arial: { name: 'Arial', generic: 'sans-serif', source: 'named', fallback: 'Arimo' },
  'eb-garamond': { name: 'EB Garamond', generic: 'serif', source: 'bundled' },
  'never-chosen': null,   // no face stored: the screen shows the theme's face (Source Sans 3 in Machina), the Word file says Times New Roman
};
const SPACINGS = [1.2, 1.6, 2.0];
const SIZE = 11;   // the size a new Page is born with
const settings = (spacing, face) => ({ margins: 'normal', lineSpacing: spacing, pageNumbers: { on: false, placement: 'bottom-center' }, headers: { on: false, text: '' }, footers: { on: false, text: '' }, size: SIZE, ...(face ? { face } : {}) });

// the faces whose own `line-height: normal` is read in the browser (the roster, the themes' defaults)
const ROSTER = [
  ['Crimson Pro', 'serif', 'bundled'], ['Lora', 'serif', 'bundled'], ['EB Garamond', 'serif', 'bundled'], ['Source Serif 4', 'serif', 'bundled'], ['Times New Roman', 'serif', 'named', 'Tinos'],
  ['Figtree', 'sans-serif', 'bundled'], ['Source Sans 3', 'sans-serif', 'bundled'], ['Titillium Web', 'sans-serif', 'bundled'], ['Atkinson Hyperlegible', 'sans-serif', 'bundled'],
  ['Arial', 'sans-serif', 'named', 'Arimo'], ['Courier Prime', 'monospace', 'bundled'],
].map(([name, generic, source, fallback]) => ({ name, generic, source, ...(fallback ? { fallback } : {}) }));

// the SAME words in every Doc, so a face or a spacing is the only thing that differs between two files
const TEXTS = [sectionText(), sectionText(), sectionText()];
const docs = [];
for (const f of Object.keys(FACE)) {
  for (const s of SPACINGS) {
    const texts = TEXTS;
    const key = `${f}-${s.toFixed(1)}`;
    docs.push({ key: `${key}-3sections`, face: f, spacing: s, texts });
    docs.push({ key: `${key}-1section`, face: f, spacing: s, texts: [texts.join('\n\n')] });
  }
}

try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    const OUT = path.join(process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite') : os.tmpdir(), 'page-numbers-s0');
    fs.mkdirSync(OUT, { recursive: true });
    const press = async (sel) => {
      const p = await ev(`(() => { const e = document.querySelector(${q(sel)}); if (!e || e.disabled) return null; e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) }; })()`);
      if (!p) return false;
      for (const dx of [-60, -8, 0]) { await app.cdp('Input.dispatchMouseEvent', { type: 'mouseMoved', x: p.x + dx, y: p.y, buttons: 0, pointerType: 'mouse' }); await sleep(120); }
      await sleep(250);
      await app.cdp('Input.dispatchMouseEvent', { type: 'mousePressed', x: p.x, y: p.y, button: 'left', buttons: 1, clickCount: 1, pointerType: 'mouse' });
      await app.cdp('Input.dispatchMouseEvent', { type: 'mouseReleased', x: p.x, y: p.y, button: 'left', buttons: 0, clickCount: 1, pointerType: 'mouse' });
      await sleep(400);
      return true;
    };

    await app.emulateDpr(1, 1366, 768);
    await app.goto('/');
    await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); null");
    await app.reload();
    await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && !!window.wrizoTheme", { label: 'seams', timeout: 30000 });
    await app.waitFor("(JSON.parse(localStorage.getItem('writer-studio-drawers') || '[]')).some((d) => /^top-drawer-/.test(d.id))", { label: 'Top Drawer', timeout: 30000 }).catch(() => {});

    // seed every Doc and a short warm-up page per face (so a face's file is in before a count is made)
    const seeded = await ev(`(() => { const W = window; W.wrizoTheme.set('machina');
      const drawer = W.wrizoCreateDrawer('Measure');
      const page = (id, project, order, text, pageSettings) => { W.wrizoCreateJournalPage({ id, text, createdAt: '2026-04-01T00:00:00.000Z', source: 'page', origin: 'project', projectId: project, orderIndex: order });
        W.wrizoPatchEntry(id, { pageSettings }); localStorage.setItem('wrizo-mode-page-' + id, 'drafting'); };
      ${q(ROSTER)}.forEach((face, i) => { const p = W.wrizoCreateProject('Warm ' + i); W.wrizoSetProjectDrawer(p.id, drawer.id); page('pn-warm-' + i, p.id, 0, 'The harbour was full of boats.', { ...${q(settings(1.6, null))}, face }); });
      ${q(docs.map((d) => ({ key: d.key, texts: d.texts, pageSettings: settings(d.spacing, FACE[d.face]) })))}.forEach((d) => { const p = W.wrizoCreateProject('Measure'); W.wrizoSetProjectDrawer(p.id, drawer.id);
        d.texts.forEach((t, i) => page('pn-' + d.key + '-' + i, p.id, i, t, d.pageSettings)); });
      W.wrizoFlushNow(); return true; })()`);
    ok('S0 seeds every Doc through the seams', seeded === true, seeded);

    const go = async (id) => {
      await ev(`location.hash = ${q(`#/page/${id}`)}; null`);
      await app.waitFor(`(() => { const s = window.wrizoPageBreaks && window.wrizoPageBreaks(); return !!s && s.id === ${q(id)} && !!document.querySelector('.forward-only-editor .wz-row'); })()`, { label: `count of ${id}`, timeout: 60000 });
    };

    await ev("history.replaceState(null, '', '/?reorg=1#/'); null");
    await app.reload();
    await app.waitFor("typeof window.wrizoPageBreaks === 'function' || !!document.querySelector('.wz-arrival')", { label: 'the app', timeout: 30000 }).catch(() => {});

    // ---- warm every face, then read its own `line-height: normal`
    const ratios = [];
    for (let i = 0; i < ROSTER.length; i += 1) {
      await go(`pn-warm-${i}`);
      const face = ROSTER[i];
      const family = face.fallback || (face.source === 'bundled' && !/Courier|Titillium|Atkinson|Chakra/.test(face.name) ? `${face.name} Variable` : face.name);
      const read = await ev(`(async () => { await document.fonts.load('100px "${family}"'); await document.fonts.ready;
        const d = document.createElement('div'); d.style.cssText = 'position:absolute;left:-9999px;top:0;white-space:pre;font-size:100px;line-height:normal;font-family:"${family}"'; d.textContent = 'Hg'; document.body.appendChild(d);
        const h = d.getBoundingClientRect().height; d.remove();
        // does the face really draw (document.fonts.check is true for a family nobody declared): its width against the two generics it would fall to
        const w = (fam) => { const x = document.createElement('span'); x.style.cssText = 'position:absolute;left:-9999px;top:0;white-space:pre;font-size:100px;font-family:' + fam; x.textContent = 'mmmmiiiiWWWWgg'; document.body.appendChild(x); const n = x.getBoundingClientRect().width; x.remove(); return n; };
        const draws = w('"${family}", serif') !== w('serif') || w('"${family}", monospace') !== w('monospace');
        const ed = document.querySelector('.forward-only-editor'); const cs = getComputedStyle(ed);
        return { family: '${family}', loaded: draws && document.fonts.check('100px "${family}"'), normal: h / 100, editorFamily: cs.fontFamily, editorSize: cs.fontSize, editorLine: cs.lineHeight }; })()`);
      ratios.push({ face: face.name, ...read });
    }
    fs.writeFileSync(path.join(OUT, 'browser-line-heights.tsv'), ['face\tfamily read\tfile loaded\tnormal line / em\teditor size\teditor line\teditor family', ...ratios.map((x) => [x.face, x.family, x.loaded ? 'yes' : 'no', x.normal.toFixed(3), x.editorSize, x.editorLine, x.editorFamily].join('\t'))].join('\n') + '\n');
    ok('S0 read `line-height: normal` for every face, with its file loaded', ratios.length === ROSTER.length && ratios.every((x) => x.loaded && x.normal > 0.9), ratios.map((x) => [x.face, x.loaded, x.normal]));

    // ---- the count the screen shows, and the Word file, Doc by Doc
    const rows = ['doc\tface\tline spacing\tsections\tscreen pages (whole Doc)\tfirst section pages\tfont size\tline pitch px\teditor family'];
    let taken = 0;
    for (const d of docs) {
      await go(`pn-${d.key}-0`);
      // the count settles when two reads a second apart agree
      let last = null, now = null;
      for (let i = 0; i < 20; i += 1) {
        await sleep(900);
        now = await ev("(() => { const s = window.wrizoPageBreaks(); const ed = document.querySelector('.forward-only-editor'); const cs = getComputedStyle(ed); return { total: s.total, first: s.breaks.length + 1, size: cs.fontSize, line: cs.lineHeight, family: cs.fontFamily }; })()");
        if (last && JSON.stringify(last) === JSON.stringify(now)) break;
        last = now;
      }
      rows.push([`${d.key}.docx`, d.face, d.spacing.toFixed(1), d.texts.length, now.total, now.first, now.size, now.line, now.family].join('\t'));

      await press('.reorg-top .desk-mode-strip [data-mode-key="publish"]');
      await app.waitFor("!!document.querySelector('[data-reorg-pub] [data-pub-export=\"docx\"]')", { label: 'the Publish view', timeout: 15000 }).catch(() => {});
      await sleep(300);
      const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'pn-s0-'));
      await app.enableDownloads(dir);
      const pressed = await press('[data-reorg-pub] [data-pub-export="docx"]');
      let file = null;
      const deadline = Date.now() + 15000;
      while (pressed && !file && Date.now() < deadline) {
        await sleep(100);
        const names = fs.readdirSync(dir).filter((n) => !n.endsWith('.crdownload'));
        if (names.length === 1) {
          const a = fs.statSync(path.join(dir, names[0])).size;
          await sleep(100);
          if (a > 0 && a === fs.statSync(path.join(dir, names[0])).size) file = fs.readFileSync(path.join(dir, names[0]));
        }
      }
      // the zip is stored (no compression), so the Doc's own words are readable in it
      const first = d.texts[0].slice(0, 30);
      if (file && file.includes(Buffer.from(first, 'utf8'))) { fs.writeFileSync(path.join(OUT, `${d.key}.docx`), file); taken += 1; }
      else ok(`S0 the Word file of ${d.key}`, false, { pressed, got: !!file, first });
      await app.cdp('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 });
      await app.cdp('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 });
      await sleep(300);
    }
    fs.writeFileSync(path.join(OUT, 'screen-counts.tsv'), rows.join('\n') + '\n');
    console.log(rows.join('\n'));
    ok(`S0 took the Word file and the screen's count for all ${docs.length} Docs`, taken === docs.length && rows.length === docs.length + 1, { taken, rows: rows.length - 1 });
  });
} catch (e) {
  count += 1; fails += 1; console.log('HARNESS ERROR: ' + String(e && e.stack || e).slice(0, 1200));
}
console.log(fails ? `PAGE-NUMBERS-S0 CAMERA: FAIL - ${fails}/${count}` : `PAGE-NUMBERS-S0 CAMERA: PASS (${count} checks)`);
process.exit(fails ? 1 : 0);
