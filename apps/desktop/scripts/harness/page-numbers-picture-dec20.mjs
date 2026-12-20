// POLISH: THE PAGE-NUMBERS PICTURE (Fable, Dec 19, 1:32 pm / 7:01 pm: "One camera picture, Machina by night, 2560 x 1250, Revise: a page break with a header, a footer and a number on it. It goes to Nick with the question before you build.")
// A CAMERA, never merged. It opens a real Doc long enough for a second page in Revise, lets the app draw its own break marks, then
// DRAWS the proposed seam by hand at the first break (a spacer set into the page in the camera's copy only; nothing is saved):
// the footer and the number at page 1's foot, the header at page 2's head, the T-square marks as the app draws them. Nothing here is the build.
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const q = (s) => JSON.stringify(s);
const OUT = path.join(process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite') : os.tmpdir(), 'page-numbers-picture-dec20');
let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${JSON.stringify(got)}`}`); };
const PARA = 'The morning light came in low across the table, and she began to write what she had been carrying for weeks: the long walk to the mill, the way the water sounded under the boards, and the one sentence that had refused to come until now.';
const TEXT = Array.from({ length: 34 }, (_, i) => (i === 0 ? 'Chapter One\n' : '') + PARA + ' ' + PARA.slice(0, 90 + (i % 5) * 20)).join('\n');
try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    fs.mkdirSync(OUT, { recursive: true });
    const shot = async (name) => { const s = await app.cdp('Page.captureScreenshot', { format: 'png' }); fs.writeFileSync(path.join(OUT, name + '.png'), Buffer.from(s.data, 'base64')); };
    await app.emulateDpr(1, 2560, 1250);
    await app.goto('/');
    await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); null`);
    await app.reload();
    await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && !!window.wrizoTheme", { label: 'the seams', timeout: 30000 }).catch(() => {});
    await ev(`(() => { const W = window; W.wrizoTheme.set('machina');
      const drawer = W.wrizoCreateDrawer('Fiction'); const mill = W.wrizoCreateProject('The Mill'); W.wrizoSetProjectDrawer(mill.id, drawer.id);
      W.wrizoCreateJournalPage({ id: 'pn-1', text: ${q(TEXT)}, createdAt: '2026-04-01T00:00:00.000Z', source: 'page', origin: 'project', projectId: mill.id });
      localStorage.setItem('wrizo-mode-page-pn-1', 'revise'); W.wrizoFlushNow(); return true; })()`);
    await ev(`history.replaceState(null, '', '/?reorg=1&plans=1&notes=1#/write/pn-1'); null`);
    await app.reload();
    await app.waitFor("!document.querySelector('.wz-splash') && !!document.querySelector('.forward-only-editor')", { label: 'the page', timeout: 25000 }).catch(() => {});
    await sleep(2500);
    await ev(`document.documentElement.setAttribute('data-room', 'dark'); null`);
    await sleep(900);
    const marks = await app.waitFor("document.querySelectorAll('.wz-pb-marks > *').length > 0", { label: 'the break marks', timeout: 20000 }).then(() => true).catch(() => false);
    ok('P1 the app draws its own break marks on a two-page Doc in Revise', marks, await ev("document.querySelectorAll('.wz-pb-marks > *').length"));
    const mode = await ev("(() => { const ed = document.querySelector('.forward-only-editor'); return { revise: document.querySelector('[data-mode]') ? document.querySelector('[data-mode]').getAttribute('data-mode') : null, spell: ed ? ed.getAttribute('spellcheck') : null }; })()");
    ok('P2 the page is in Revise (spellcheck on)', mode.spell === 'true', mode);
    // bring the first break to the middle of the window, then set the seam in at it
    const scrolled = await ev(`(() => { const m = document.querySelector('.wz-pb-marks > *'); const sc = document.querySelector('.mode-scroll'); if (!m || !sc) return null; const r = m.getBoundingClientRect(); sc.scrollTop += r.top - window.innerHeight * 0.45; return true; })()`);
    await sleep(900);
    const seam = await ev(`(() => {
      const m = document.querySelector('.wz-pb-marks > *'); const ed = document.querySelector('.forward-only-editor'); const page = document.querySelector('.mode-page');
      if (!m || !ed || !page) return null;
      const mr = m.getBoundingClientRect(); const er = ed.getBoundingClientRect(); const cs = getComputedStyle(ed);
      const inch = page.getBoundingClientRect().width / 8.5;
      // the break line is the top of the next page's first line: the seam goes in just before it
      const x = er.left + parseFloat(cs.paddingLeft) + 6; const y = mr.top + mr.height / 2 + 3;
      const pos = document.caretPositionFromPoint ? document.caretPositionFromPoint(x, y) : null;
      const range = document.createRange();
      if (pos) { range.setStart(pos.offsetNode, pos.offset); } else if (document.caretRangeFromPoint) { const r = document.caretRangeFromPoint(x, y); range.setStart(r.startContainer, r.startOffset); } else return { err: 'no caret from point' };
      range.collapse(true);
      const font = cs.fontFamily; const ink = cs.color;
      const band = document.createElement('div'); band.setAttribute('data-camera-seam', ''); band.contentEditable = 'false';
      band.style.cssText = 'display:block;user-select:none;pointer-events:none;margin:' + (0.18 * inch) + 'px 0;font:' + (0.17 * inch) + 'px/1.2 ' + font + ';color:' + ink + ';opacity:.78;';
      const row = (l, c, r, h) => '<div style="display:flex;justify-content:space-between;align-items:center;height:' + h + 'px;padding:0 0"><span>' + l + '</span><span>' + c + '</span><span>' + r + '</span></div>';
      band.innerHTML = row('The Mill · Draft 2', '1', '', 0.42 * inch)
        + '<div style="height:' + (0.34 * inch) + 'px;border-top:1px dashed currentColor;border-bottom:1px dashed currentColor;margin:' + (0.06 * inch) + 'px -' + (0.4 * inch) + 'px;opacity:.5"></div>'
        + row('', '', 'Chapter One', 0.42 * inch);
      range.insertNode(band);
      return { inch: Math.round(inch), seamTop: Math.round(band.getBoundingClientRect().top), seamH: Math.round(band.getBoundingClientRect().height) };
    })()`);
    ok('P3 the seam is set in at the first break (footer and number at page 1\'s foot, header at page 2\'s head)', !!seam && !seam.err, seam);
    await sleep(700);
    await shot('revise-seam-machina-night-2560');
    const rect = await ev("(() => { const p = document.querySelector('.mode-page'); const r = p.getBoundingClientRect(); return [r.left, r.top, r.width].map(Math.round).join(','); })()");
    console.log('PAGE', rect);
    // the same window with no seam: the marks alone, as today
    await ev("document.querySelector('[data-camera-seam]') && document.querySelector('[data-camera-seam]').remove(); null");
    await sleep(500);
    await shot('revise-today-machina-night-2560');
  });
} catch (e) { console.log('HARNESS ERROR', e && e.stack || e); fails += 1; }
console.log(fails === 0 ? `\nPAGE-NUMBERS-PICTURE-DEC20 CAMERA: PASS (${count} checks)` : `\nPAGE-NUMBERS-PICTURE-DEC20 CAMERA: FAIL - ${fails}/${count}`);
process.exit(fails === 0 ? 0 : 1);
