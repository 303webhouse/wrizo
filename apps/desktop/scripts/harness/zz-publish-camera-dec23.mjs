// POLISH: PUBLISH AS PAGES, DRAWN, FOR FABLE (Dec 23, 1:22 pm: "then your picture of Publish, to me, before you build"). A CAMERA, never merged.
// Machina by night, 2560 x 1250. The real publishing view of a two-Section Doc with a number, a header and a footer; this file then draws the proposal by hand over it: page 1's header over the words,
// at each page's end its footer and number, a hairline for the edge of the sheet, and the next page's header, and the last page's footer at the end. Where the breaks fall is chosen by eye: nothing is computed.
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const q = (s) => JSON.stringify(s);
const OUT = path.join(process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite') : os.tmpdir(), 'publish-camera-dec23');
let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${JSON.stringify(got)}`}`); };
const PARA = 'The morning light came in low across the table, and she began to write what she had been carrying for weeks: the long walk to the mill, the way the water sounded under the boards, and the one sentence that had refused to come until now';
const text = (n) => Array.from({ length: n }, (_, i) => `${PARA}. ${PARA.slice(0, PARA.indexOf(' ', 60 + (i % 5) * 23))}.`).join('\n');
const SET = (name) => ({ margins: 'normal', lineSpacing: 1.6, name, pageNumbers: { on: true, placement: 'bottom-center' }, headers: { on: true, text: 'Working copy' }, footers: { on: true, text: 'Draft 2' } });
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
      W.wrizoCreateJournalPage({ id: 'pn-1', text: ${q(text(7))}, createdAt: '2026-04-01T00:00:00.000Z', source: 'page', origin: 'project', projectId: mill.id });
      W.wrizoPatchEntry('pn-1', { pageSettings: ${q(SET('Chapter One'))} });
      W.wrizoCreateJournalPage({ id: 'pn-2', text: ${q(text(3))}, createdAt: '2026-04-02T00:00:00.000Z', source: 'page', origin: 'project', projectId: mill.id });
      W.wrizoPatchEntry('pn-2', { pageSettings: ${q(SET('Chapter Two'))} });
      localStorage.setItem('wrizo-mode-page-pn-1', 'revise'); W.wrizoFlushNow(); return true; })()`);
    await ev(`history.replaceState(null, '', '/?reorg=1&plans=1&notes=1#/page/pn-1'); null`);
    await app.reload();
    await app.waitFor("!document.querySelector('.wz-splash') && !!document.querySelector('.forward-only-editor')", { label: 'the page', timeout: 25000 }).catch(() => {});
    await sleep(2500);
    await ev(`document.documentElement.setAttribute('data-room', 'dark'); document.documentElement.setAttribute('data-machina2-room', 'dark'); null`);
    await sleep(900);
    await ev(`(() => { const b = [...document.querySelectorAll('button, [role=tab]')].find((x) => x.textContent.trim().toLowerCase() === 'publish'); if (b) b.click(); return !!b; })()`);
    await app.waitFor("!!document.querySelector('.reorg-pub .reorg-pub-words')", { label: 'the publishing view', timeout: 15000 }).catch(() => {});
    await sleep(1500);
    const drawn = await ev(`(() => {
      const parts = [...document.querySelectorAll('.reorg-pub-part')]; const words = parts.map((p) => p.querySelector('.reorg-pub-words'));
      if (words.length < 2) return null;
      const inch = words[0].clientWidth / 6.5, small = inch * 10 / 72;
      const line = (t) => '<div style="text-align:center;height:' + (small * 1.3) + 'px">' + t + '</div>';
      const block = (html, pad) => { const d = document.createElement('div'); d.style.cssText = 'display:block;box-sizing:border-box;font-size:' + small + 'px;line-height:1.3;opacity:.62;white-space:normal;padding:' + pad; d.innerHTML = html; return d; };
      const head = () => block(line('Working copy'), '0 0 ' + (0.22 * inch) + 'px');
      const foot = (n) => block(line('Draft 2') + line(String(n)), (0.22 * inch) + 'px 0 0');
      const edge = () => { const d = document.createElement('div'); d.style.cssText = 'display:block;height:1px;background:currentColor;opacity:.28;margin:' + (0.3 * inch) + 'px -' + (0.5 * inch) + 'px'; return d; };
      // page 1's header stands at the top of the sheet, over the title; then a break before every 24th screen line, the pages running on from Section to Section; the last page's footer at the end
      const top = document.querySelector('.reorg-pub-title') || parts[0]; top.parentElement.insertBefore(head(), top);
      const range = document.createRange(); const breaks = []; let lines = 0, last = null;
      for (const w of words) {
        const walk = document.createTreeWalker(w, NodeFilter.SHOW_TEXT); let n; last = null;
        while ((n = walk.nextNode())) for (let at = 0; at < n.data.length; at += 1) {
          range.setStart(n, at); range.setEnd(n, at + 1); const r = [...range.getClientRects()].find((x) => x.width > 0 && x.height >= 4); if (!r) continue;
          if (last === null || r.top > last + 4) { if (lines && lines % 24 === 0) breaks.push([n, at]); lines += 1; last = r.top; }
        }
      }
      for (let i = breaks.length - 1; i >= 0; i -= 1) {
        const br = document.createRange(); br.setStart(breaks[i][0], breaks[i][1]); br.collapse(true);
        const seam = document.createElement('span'); seam.style.cssText = 'display:block;white-space:normal'; seam.setAttribute('data-camera-seam', ''); seam.append(foot(i + 1), edge(), head()); br.insertNode(seam);
      }
      parts[parts.length - 1].append(foot(breaks.length + 1));
      return { inch: Math.round(inch), width: words[0].clientWidth, lines, breaks: breaks.length };
    })()`);
    ok('C1 the publishing view is open and the proposal is drawn on it', !!drawn, drawn);
    const to = async (js, name) => { await ev(js + '; null'); await sleep(900); await shot(name); };
    await to("document.querySelector('.reorg-pub-scroll').scrollTop = 0", 'publish-top-machina-night-2560');
    await to("(() => { const s = document.querySelector('[data-camera-seam]'), sc = document.querySelector('.reorg-pub-scroll'); sc.scrollTop += s.getBoundingClientRect().top - window.innerHeight * 0.45; })()", 'publish-break-machina-night-2560');
    await to("(() => { const sc = document.querySelector('.reorg-pub-scroll'); sc.scrollTop = sc.scrollHeight; })()", 'publish-end-machina-night-2560');
  });
} catch (e) { console.log('HARNESS ERROR', (e && e.stack) || e); fails += 1; }
console.log(fails === 0 ? `\nPUBLISH-CAMERA-DEC23: PASS (${count} checks)` : `\nPUBLISH-CAMERA-DEC23: FAIL - ${fails}/${count}`);
process.exit(fails === 0 ? 0 : 1);
