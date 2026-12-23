// POLISH: TWO PICTURES FOR FABLE (today-dec23.md). A CAMERA, never merged.
//  1. THE SEAM, DRAWN: Machina by night, 2560 x 1250, Revise. A real Doc with a page number, a header and a footer on. The app finds its own page breaks; this file then
//     draws the proposed seam by hand before the screen line that holds one (D6), set as the Word file sets a head and a foot (centred, 10 pt, the number where she put it),
//     and moves the app's own break marks to the seam's middle. Nothing here is the build and nothing is saved.
//  2. THE PAPER'S PAGE SETTINGS AND SECTION SETTINGS AS THE APP HAS THEM, to lay beside picture 12 of set 2.
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const q = (s) => JSON.stringify(s);
const OUT = path.join(process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite') : os.tmpdir(), 'seam-camera-dec23');
let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${JSON.stringify(got)}`}`); };
const PARA = 'The morning light came in low across the table, and she began to write what she had been carrying for weeks: the long walk to the mill, the way the water sounded under the boards, and the one sentence that had refused to come until now.';
const TEXT = Array.from({ length: 34 }, (_, i) => (i === 0 ? 'Chapter One\n' : '') + PARA + ' ' + PARA.slice(0, 90 + (i % 5) * 20)).join('\n');
const PAPER = 'The harbour keeps two calendars. The official one runs from January, as the ledgers do. The working one runs from the first warm landing, and nobody has ever written it down.\nLandings rose through the summer and fell by more than two thirds before the new year. The winter figure is not a small summer. It is a different fleet, with fewer boats and longer absences between them.\nThree harbour books survive for the period. Two agree. The third counts a boat that the others do not, and it is the only one kept by someone who was on the quay each morning.';
try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    fs.mkdirSync(OUT, { recursive: true });
    const shot = async (name, clip) => { const s = await app.cdp('Page.captureScreenshot', { format: 'png', ...(clip ? { clip } : {}) }); fs.writeFileSync(path.join(OUT, name + '.png'), Buffer.from(s.data, 'base64')); };
    const click = async (sel, wait = 700) => { const hit = await ev(`(() => { const b = document.querySelector(${q(sel)}); if (!b) return false; b.click(); return true; })()`); await sleep(wait); return hit; };
    const night = async () => { await ev(`document.documentElement.setAttribute('data-room', 'dark'); document.documentElement.setAttribute('data-machina2-room', 'dark'); null`); await sleep(900); };
    const fresh = async (seed, pageId) => {
      await app.goto('/');
      await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); null`);
      await app.reload();
      await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && !!window.wrizoTheme", { label: 'the seams', timeout: 30000 }).catch(() => {});
      await ev(seed);
      await ev(`history.replaceState(null, '', '/?reorg=1&plans=1&notes=1#/page/${pageId}'); null`);
      await app.reload();
      await app.waitFor("!document.querySelector('.wz-splash') && !!document.querySelector('.forward-only-editor')", { label: 'the page', timeout: 25000 }).catch(() => {});
      await sleep(2500);
      await night();
    };
    await app.emulateDpr(1, 2560, 1250);

    // ---- 1. the settings, as built
    await fresh(`(() => { const W = window; W.wrizoTheme.set('machina');
      const drawer = W.wrizoCreateDrawer('Research'); const paper = W.wrizoCreateProject('Two Calendars'); W.wrizoSetProjectDrawer(paper.id, drawer.id); W.wrizoPatchProject(paper.id, { docSettings: { menuType: 'paper' } });
      ['Results', 'Discussion'].forEach((name, i) => W.wrizoCreateJournalPage({ id: 'pp-' + (i + 1), text: name + '\\n' + ${q(PAPER)}, createdAt: '2026-04-0' + (i + 1) + 'T00:00:00.000Z', source: 'page', origin: 'project', projectId: paper.id, orderIndex: i }));
      localStorage.setItem('wrizo-mode-page-pp-1', 'drafting'); W.wrizoFlushNow(); return true; })()`, 'pp-1');
    if (await ev("document.querySelector('.wz-sliver-grip')?.parentElement?.getAttribute('data-open') !== 'true'")) await click('.wz-sliver-grip', 1200);
    await click('#wz-sliver-tab-text', 700);
    await click('[data-style-guide="apa"]', 1100);
    await click('[data-text-fold="pagesetup"]', 900);
    await click('[data-text-fold="sectionsetup"]', 900);
    await sleep(600);
    const folds = await ev("(() => ({ page: !!document.querySelector('[data-text-fold-body=\"pagesetup\"]'), section: !!document.querySelector('[data-text-fold-body=\"sectionsetup\"]'), body: (() => { const b = document.querySelector('.wz-sliver-body'); return b ? [b.clientHeight, b.scrollHeight] : null; })() }))()");
    ok('S1 Page Settings and Section Settings are open on a Paper set by APA', !!folds && folds.page && folds.section, folds);
    await shot('paper-settings-machina-night-2560');
    // the whole tab, its own height, so nothing is cut off
    await ev("(() => { const b = document.querySelector('.wz-sliver-body'); if (b) b.scrollTop = b.scrollHeight; return true; })()"); await sleep(500);
    await shot('paper-settings-foot-machina-night-2560');

    // ---- 2. the seam, drawn
    await fresh(`(() => { const W = window; W.wrizoTheme.set('machina');
      const drawer = W.wrizoCreateDrawer('Fiction'); const mill = W.wrizoCreateProject('The Mill'); W.wrizoSetProjectDrawer(mill.id, drawer.id);
      W.wrizoCreateJournalPage({ id: 'pn-1', text: ${q(TEXT)}, createdAt: '2026-04-01T00:00:00.000Z', source: 'page', origin: 'project', projectId: mill.id });
      W.wrizoPatchEntry('pn-1', { pageSettings: { margins: 'normal', lineSpacing: 1.6, pageNumbers: { on: true, placement: 'bottom-center' }, headers: { on: true, text: 'Chapter One' }, footers: { on: true, text: 'The Mill · Draft 2' } } });
      localStorage.setItem('wrizo-mode-page-pn-1', 'revise'); W.wrizoFlushNow(); return true; })()`, 'pn-1');
    const marks = await app.waitFor("document.querySelectorAll('.wz-pb-pair').length > 0", { label: 'the break marks', timeout: 20000 }).then(() => true).catch(() => false);
    ok('P1 the app finds its own breaks on a Doc of several pages in Revise', marks, await ev("document.querySelectorAll('.wz-pb-pair').length"));
    await ev(`(() => {
      const sc = document.querySelector('.mode-scroll'); const pairs = [...document.querySelectorAll('.wz-pb-pair')];
      const ats = [...new Set(pairs.map((m) => Number(m.getAttribute('data-at'))))].sort((a, b) => a - b);
      const pick = pairs.filter((m) => Number(m.getAttribute('data-at')) === ats[Math.min(1, ats.length - 1)])[0];
      const r = pick.querySelector('i').getBoundingClientRect(); sc.scrollTop += r.top - window.innerHeight * 0.45; return true; })()`);
    await sleep(1100);
    const placed = await ev(`(() => {
      const ed = document.querySelector('.forward-only-editor'); const page = document.querySelector('.mode-page'); const pairs = [...document.querySelectorAll('.wz-pb-pair')];
      const cs = getComputedStyle(ed); const inch = page.getBoundingClientRect().width / 8.5; const mid = window.innerHeight * 0.45;
      const stemY = (m) => { const r = m.querySelector('i').getBoundingClientRect(); return r.top + r.height / 2; };
      const near = pairs.slice().sort((x, y) => Math.abs(stemY(x) - mid) - Math.abs(stemY(y) - mid))[0];
      const centre = stemY(near); const at = Number(near.getAttribute('data-at'));
      const ats = [...new Set(pairs.map((m) => Number(m.getAttribute('data-at'))))].sort((a, b) => a - b); const number = ats.indexOf(at) + 1;
      const group = pairs.filter((m) => Math.abs(stemY(m) - centre) < 4);
      const er = ed.getBoundingClientRect();
      const pos = document.caretPositionFromPoint(er.left + parseFloat(cs.paddingLeft) + 2, centre + 4);
      const range = document.createRange(); range.setStart(pos.offsetNode, pos.offset); range.collapse(true);
      const small = inch * 10 / 72;
      const line = (t) => '<div style="text-align:center;height:' + (small * 1.3) + 'px">' + t + '</div>';
      const band = document.createElement('div'); band.setAttribute('data-camera-seam', ''); band.contentEditable = 'false';
      band.style.cssText = 'display:block;user-select:none;pointer-events:none;box-sizing:border-box;height:' + inch + 'px;margin:' + (0.08 * inch) + 'px 0;font:' + small + 'px/1.3 ' + cs.fontFamily + ';color:' + cs.color + ';opacity:.6;display:flex;flex-direction:column;justify-content:space-between;';
      band.innerHTML = '<div style="padding-top:' + (0.1 * inch) + 'px">' + line('The Mill · Draft 2') + line(String(number)) + '</div>' + '<div style="padding-bottom:' + (0.1 * inch) + 'px">' + line('Chapter One') + '</div>';
      range.insertNode(band);
      const br = band.getBoundingClientRect(); const bandMid = br.top + br.height / 2;
      for (const m of group) for (const piece of m.querySelectorAll('i')) piece.style.transform = 'translateY(' + (bandMid - centre) + 'px)';
      const before = range.cloneRange(); before.setStart(ed, 0); before.setEndBefore(band);
      const pr = page.getBoundingClientRect();
      return { inch: Math.round(inch), number, group: group.length, at, seam: [Math.round(br.top), Math.round(br.height)], page: [Math.round(pr.left), Math.round(pr.width)], ends: before.toString().slice(-40) };
    })()`);
    ok('P2 the seam is drawn before the line that holds a break, with the app\'s marks at its middle', !!placed && placed.group >= 1 && placed.seam[1] > 60, placed);
    console.log('SEAM', JSON.stringify(placed));
    await sleep(120);
    await shot('revise-seam-machina-night-2560');
    if (placed) await shot('revise-seam-close', { x: placed.page[0] - 20, y: placed.seam[0] - 150, width: placed.page[1] + 40, height: placed.seam[1] + 300, scale: 1 });
  });
} catch (e) { console.log('HARNESS ERROR', (e && e.stack) || e); fails += 1; }
console.log(fails === 0 ? `\nSEAM-CAMERA-DEC23: PASS (${count} checks)` : `\nSEAM-CAMERA-DEC23: FAIL - ${fails}/${count}`);
process.exit(fails === 0 ? 0 : 1);
