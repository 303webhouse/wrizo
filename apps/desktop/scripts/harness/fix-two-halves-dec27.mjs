// TWO HALVES ON A SMALL LAPTOP (FIX; Fable, Dec 26: the other half could never be wider than what her whole sheet leaves, 418 at 1366 and 341 at 1180). It may lie over her
// Page's empty right margin, as the menus do at these sizes; and a person beside her Page in a narrow column sets each field under its label.
// At 1366 x 768 and 1180 x 820, four looks, the grip drawn as far as it goes:
//   W1  the half is at least 495 wide at 1366, 425 at 1180
//   W2  no word of hers and no column of her words lies under it, her Page stays clear of the rail and keeps its size
//   W3  no control of her Page lies under it, and it lies over the Page (a press there is the half's)
//   P1  a person beside her Page, the column under 420: every field stands under its label; P2 at 1920, the column wider: beside it, as before
// Red on 31773e9f2. Run: node scripts/harness/fix-two-halves-dec27.mjs (from apps/desktop; Actions or a box turn)
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
import fs from 'node:fs';
import path from 'node:path';
const { withHarness } = await import('../runtime-verify.mjs');
const FRAMES = process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite', 'frames') : null;
if (FRAMES) fs.mkdirSync(FRAMES, { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms)), J = JSON.stringify, AT = '2026-04-01T00:00:00.000Z';
const checks = [], ok = (name, pass, detail) => { checks.push(!!pass); console.log((pass ? 'PASS  ' : 'FAIL  ') + name + (pass || detail === undefined ? '' : '  ' + J(detail).slice(0, 700))); };

const PROSE = Array.from({ length: 14 }, (_, i) => `The water had been in the kitchen before it was in the street, and Maren Oake stood on the third stair and counted what was floating, ${i + 1}.`).join('\n\n');
const card = (id, x, text, extra = {}) => ({ id, kind: 'text', x, y: 0.05, w: 0.18, h: 0.14, z: 1, text, updatedAt: AT, ...extra });
const BOXES = [{ id: 'kd', kind: 'connection', x: 0, y: 0, w: 0, h: 0, z: 0, updatedAt: AT, cardKindDef: { id: 'person', name: 'Person', fields: [{ id: 'alsocalled', name: 'Also Called', type: 'text' }, { id: 'born', name: 'Born', type: 'text' }, { id: 'eyes', name: 'Eyes', type: 'text' }] } },
  card('maren', 0.05, 'Maren Oake\nHarbormaster of Varn. Counts every hull twice.', { cardKind: 'person', fields: { alsocalled: 'Mar, the Counter', born: 'Ledger 391', eyes: 'Gray' } })];

try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js), soft = async (e, t = 15000) => { try { await app.waitFor(e, { label: e.slice(0, 60), timeout: t }); return true; } catch { return false; } };
    const shot = async (name) => { if (FRAMES) fs.writeFileSync(path.join(FRAMES, `${name}.png`), Buffer.from(await app.screenshot(), 'base64')); };
    const start = async (theme, W, H) => {
      await app.emulateDpr(1, W, H); await app.goto('/');
      await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','0'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','9'); localStorage.setItem('wrizo-theme','${theme}'); ${theme === 'nomad' ? "localStorage.setItem('wrizo-nomad','1'); localStorage.setItem('wrizo-nomad-doors-named','1');" : ''} history.replaceState(null, '', '/?reorg=1#/'); true`);
      await app.reload();
      await soft("typeof window.wrizoCreateJournalPage === 'function' && !document.querySelector('.wz-splash')", 30000);
      await ev(`(() => { const W = window, d = W.wrizoCreateDrawer('The Salt Road'), s = W.wrizoCreateProject('Chapters', 'creative'); W.wrizoSetProjectDrawer(s.id, d.id);
        W.wrizoCreateJournalPage({ id: 'th', text: ${J(PROSE)}, createdAt: ${J(AT)}, source: 'page', origin: 'project', projectId: s.id, orderIndex: 0 });
        W.wrizoCreateJournalPage({ id: 'th-cast', text: 'People', pageType: 'board', createdAt: ${J(AT)}, source: 'page', origin: 'project', projectId: s.id, boxes: ${J(BOXES)} });
        W.wrizoFlushNow(); localStorage.setItem('wrizo-mode-page-th', 'drafting'); location.hash = '#/page/th'; return true; })()`);
      await soft("!!document.querySelector('.desk-frame-stage .mode-page .forward-only-editor') && !!window.wrizoSplit", 30000);
      await sleep(1500);
    };
    const paper = () => ev("(() => { const p = document.querySelector('.desk-frame-stage .mode-page'); return p ? Math.round(p.getBoundingClientRect().width) : 0; })()");
    const open = async (ref) => { await ev(`window.wrizoSplit.open('th', { entryId: ${J(ref)} }); null`); await soft("!!document.querySelector('.wz-split-asset .wz-split-grip')", 15000); await sleep(1400); };
    const drag = async (toX) => {
      const g = await ev("(() => { const r = document.querySelector('.wz-split-grip').getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) }; })()");
      await app.mouseMove(g.x, g.y); await app.mouseDown(g.x, g.y);
      // the button is held as she moves (app.mouseMove sends none, and the divider did not follow)
      for (let i = 1; i <= 6; i += 1) { await app.cdp('Input.dispatchMouseEvent', { type: 'mouseMoved', x: Math.round(g.x + (toX - g.x) * i / 6), y: g.y, button: 'left', buttons: 1, pointerType: 'mouse' }); await sleep(40); }
      await app.mouseUp(toX, g.y); await sleep(900);
    };
    const see = () => ev(`(() => {
      const p = document.querySelector('.desk-frame-stage .mode-page'), half = document.querySelector('.wz-split-asset'), strip = document.querySelector('.desk-frame-strip');
      if (!p || !half || !strip) return null;
      const r = p.getBoundingClientRect(), k = r.width / p.offsetWidth, cs = getComputedStyle(p), a = half.getBoundingClientRect(), s = strip.getBoundingClientRect();
      const colRight = r.right - parseFloat(cs.paddingRight) * k;
      let inked = 0; const walk = document.createTreeWalker(p.querySelector('.forward-only-editor'), NodeFilter.SHOW_TEXT), range = document.createRange();
      for (let n = walk.nextNode(); n; n = walk.nextNode()) { range.selectNodeContents(n); for (const q of range.getClientRects()) if (q.width) inked = Math.max(inked, q.right); }
      const under = [...document.querySelectorAll('.desk-frame-host :is(button, [role="button"], input, select, textarea, a[href])')]
        .filter((e) => !half.contains(e) && e.checkVisibility({ checkVisibilityCSS: true, checkOpacity: true }))
        .filter((e) => { const q = e.getBoundingClientRect(); return q.width && q.right > a.left + 1 && q.left < a.right - 1 && q.bottom > a.top + 1 && q.top < a.bottom - 1; })
        .map((e) => (e.getAttribute('aria-label') || e.textContent || String(e.className)).trim().slice(0, 30));
      const hit = document.elementFromPoint(a.left + 24, a.top + a.height / 2);
      return { half: Math.round(a.width), left: Math.round(a.left), column: Math.round(colRight), inked: Math.round(inked), pageLeft: Math.round(r.left), rail: Math.round(s.right), page: Math.round(r.width), under, mine: !!hit?.closest('.wz-split-asset') };
    })()`);
    const fields = () => ev(`(() => { const c = document.querySelector('.wz-split-asset .wz-who.beside'); if (!c) return null; const rows = [...c.querySelectorAll('.wz-cf-row')].map((row) => { const t = row.querySelector('dt')?.getBoundingClientRect(), d = row.querySelector('dd')?.getBoundingClientRect(); return t && d && t.width && d.width ? (d.top >= t.bottom - 1 ? 'under' : d.left >= t.right - 1 ? 'beside' : 'other') : null; }).filter(Boolean); return { column: Math.round(c.getBoundingClientRect().width), rows }; })()`);

    for (const theme of ['machina', 'plateau', 'flux', 'nomad']) {
      for (const [W, H, least] of [[1366, 768, 495], [1180, 820, 425]]) {
        try {
          await start(theme, W, H);
          await open('th-cast');
          const was = await paper();
          await drag(W - 6);   // out to its narrowest, then as far the other way as it goes
          const narrow = await see();
          await drag(10);
          const m = await see();
          await shot(`halves-${theme}-${W}`);
          ok(`[${theme} ${W}] W1 the half goes to at least ${least} wide, from its narrowest`, !!m && !!narrow && narrow.half < 360 && m.half >= least, { narrow: narrow?.half, ...m });
          ok(`[${theme} ${W}] W2 nothing of her words lies under it, her Page clears the rail and keeps its size`, !!m && m.column <= m.left && m.inked > 0 && m.inked <= m.left && m.pageLeft >= m.rail + 8 && Math.abs(m.page - was) <= 1, { was, ...m });
          ok(`[${theme} ${W}] W3 no control lies under it, and a press over the Page's margin is the half's`, !!m && m.under.length === 0 && m.mine, m);
        } catch (e) { ok(`[${theme} ${W}] ran to its end`, false, String(e).slice(0, 300)); }
      }
      try {
        await start(theme, 1366, 768); await open('who:th-cast:maren'); await drag(1360); await sleep(400);
        const n = await fields();
        await shot(`person-${theme}-1366`);
        ok(`[${theme}] P1 a person beside her Page under 420 wide: each field under its label`, !!n && n.column < 420 && n.rows.length >= 3 && n.rows.every((x) => x === 'under'), n);
        await start(theme, 1920, 1040); await open('who:th-cast:maren'); await drag(10);
        const w = await fields();
        ok(`[${theme}] P2 the column wider: beside its label, as before`, !!w && w.column >= 420 && w.rows.length >= 3 && w.rows.every((x) => x === 'beside'), w);
      } catch (e) { ok(`[${theme}] the person ran to its end`, false, String(e).slice(0, 300)); }
    }
  });
} catch (e) { ok('the run ended by itself', false, String(e?.stack || e).slice(0, 400)); }
const fails = checks.filter((x) => !x).length;
console.log(`\nFIX-TWO-HALVES-DEC27 VERIFY: ${fails || checks.length < 32 ? 'FAIL' : 'PASS'} (${checks.length - fails}/${checks.length})`);
process.exit(fails || checks.length < 32 ? 1 : 0);
