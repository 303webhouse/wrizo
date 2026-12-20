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
    await ev(`history.replaceState(null, '', '/?reorg=1&plans=1&notes=1#/page/pn-1'); null`);
    await app.reload();
    await app.waitFor("!document.querySelector('.wz-splash') && !!document.querySelector('.forward-only-editor')", { label: 'the page', timeout: 25000 }).catch(() => {});
    await sleep(2500);
    await ev(`document.documentElement.setAttribute('data-room', 'dark'); document.documentElement.setAttribute('data-machina2-room', 'dark'); null`);
    await sleep(900);
    const marks = await app.waitFor("document.querySelectorAll('.wz-pb-marks > *').length > 0", { label: 'the break marks', timeout: 20000 }).then(() => true).catch(() => false);
    ok('P1 the app draws its own break marks on a two-page Doc in Revise', marks, await ev("document.querySelectorAll('.wz-pb-marks > *').length"));
    const mode = await ev("(() => { const ed = document.querySelector('.forward-only-editor'); return { revise: document.querySelector('[data-mode]') ? document.querySelector('[data-mode]').getAttribute('data-mode') : null, spell: ed ? ed.getAttribute('spellcheck') : null }; })()");
    ok('P2 the page is in Revise (spellcheck on)', mode.spell === 'true', mode);
    // the marks the app drew, as it drew them
    const dump = await ev(`(() => [...document.querySelectorAll('.wz-pb-marks > *')].slice(0, 12).map((m) => { const r = m.getBoundingClientRect(); return [m.tagName, m.className, Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)].join(' '); }))()`);
    console.log('MARKS', JSON.stringify(dump));
    // bring a break that is NOT the page's first line to the middle of the window; set the seam in at it and move the app's own marks to the seam's middle
    const seam = await ev(`(() => {
      const sc = document.querySelector('.mode-scroll'); const ed = document.querySelector('.forward-only-editor'); const page = document.querySelector('.mode-page');
      const layer = document.querySelector('.wz-pb-marks'); if (!sc || !ed || !page || !layer) return null;
      const kids = [...layer.children];
      const edTop = ed.getBoundingClientRect().top;
      // the second mark group on the page (the first break below the first page) when there is one
      const ys = [...new Set(kids.map((m) => Math.round(m.getBoundingClientRect().top)))].sort((x, y) => x - y);
      const y0 = ys.find((y) => y > edTop + 400) ?? ys[0];
      sc.scrollTop += y0 - window.innerHeight * 0.45;
      return { ys, y0 };
    })()`);
    await sleep(900);
    const placed = await ev(`(() => {
      const ed = document.querySelector('.forward-only-editor'); const page = document.querySelector('.mode-page'); const layer = document.querySelector('.wz-pb-marks');
      const kids = [...layer.children]; const cs = getComputedStyle(ed);
      const inch = page.getBoundingClientRect().width / 8.5;
      const mid = window.innerHeight * 0.45;
      const near = kids.map((m) => ({ m, r: m.getBoundingClientRect() })).sort((a, b) => Math.abs(a.r.top - mid) - Math.abs(b.r.top - mid));
      const y0 = near[0].r.top; const group = near.filter((k) => Math.abs(k.r.top - y0) < 40).map((k) => k.m);
      const gy = Math.min(...group.map((m) => m.getBoundingClientRect().top)); const gh = Math.max(...group.map((m) => m.getBoundingClientRect().bottom)) - gy; const centre = gy + gh / 2;
      const er = ed.getBoundingClientRect();
      const x = er.left + parseFloat(cs.paddingLeft) - 4; const y = centre + 4;
      const pos = document.caretPositionFromPoint(x, y);
      const range = document.createRange(); range.setStart(pos.offsetNode, pos.offset); range.collapse(true);
      const font = cs.fontFamily; const ink = cs.color;
      const band = document.createElement('div'); band.setAttribute('data-camera-seam', ''); band.contentEditable = 'false';
      const row = (l, c, r) => '<div style="display:flex;justify-content:space-between;align-items:center;height:' + (0.3 * inch) + 'px"><span style="flex:1;text-align:left">' + l + '</span><span style="flex:1;text-align:center">' + c + '</span><span style="flex:1;text-align:right">' + r + '</span></div>';
      band.style.cssText = 'display:block;user-select:none;pointer-events:none;margin:' + (0.2 * inch) + 'px 0 ' + (0.2 * inch) + 'px;font:' + (0.17 * inch) + 'px/1 ' + font + ';color:' + ink + ';opacity:.62;';
      band.innerHTML = row('The Mill · Draft 2', '1', '') + '<div style="height:' + (0.46 * inch) + 'px"></div>' + row('', '', 'Chapter One');
      range.insertNode(band);
      const br = band.getBoundingClientRect(); const bandMid = br.top + br.height / 2;
      for (const m of group) m.style.transform = 'translateY(' + (bandMid - centre) + 'px)';
      return { inch: Math.round(inch), group: group.length, seamTop: Math.round(br.top), seamH: Math.round(br.height), moved: Math.round(bandMid - centre) };
    })()`);
    const seamOk = await ev("!!document.querySelector('[data-camera-seam]')");
    ok('P3 the seam is set in at a break (footer and number at the page\'s foot, header at the next page\'s head), the app\'s marks at its middle', !!placed && seamOk, { seam, placed });
    await sleep(150);
    await shot('revise-seam-machina-night-2560');
    const rect = await ev("(() => { const p = document.querySelector('.mode-page'); const r = p.getBoundingClientRect(); return [r.left, r.top, r.width].map(Math.round).join(','); })()");
    console.log('PAGE', rect);
    // the same window with no seam: the marks alone, as today
    await ev("null");
    await sleep(100);
  });
} catch (e) { console.log('HARNESS ERROR', e && e.stack || e); fails += 1; }
console.log(fails === 0 ? `\nPAGE-NUMBERS-PICTURE-DEC20 CAMERA: PASS (${count} checks)` : `\nPAGE-NUMBERS-PICTURE-DEC20 CAMERA: FAIL - ${fails}/${count}`);
process.exit(fails === 0 ? 0 : 1);
