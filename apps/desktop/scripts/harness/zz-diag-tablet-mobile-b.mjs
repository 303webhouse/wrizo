// A FINGER SCROLLS HER WORDS (MOBILE-B; the tablet walk, Dec 25). Every writing field said touch-action: none, for the pen's sake, so on a tablet a finger's swipe over her words did nothing:
// a long Page moved only by its thin margins. S1: with no touch screen nothing is changed. S2-S3: on a touch screen a swipe over the words of a long Page, and of a long screenplay, scrolls it.
// S4: with Ink open the same finger draws, and the Page stays. S5: once a pen shows itself, the field is as it was for the pen (store/penHold.ts).
// S6-S7 (Fable, Dec 25, 8:55 pm: it holds while a pen is near, not for the sitting): a pen crossing from one thing to another is still near; gone about a second, the finger scrolls again.
// Run (from apps/desktop, after build:web): node scripts/harness/tablet-scroll-dec25.mjs (a box turn)
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const EXPECTED = 7;
let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${JSON.stringify(got).slice(0, 500)}`}`); };

try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    const soft = async (expr, timeout = 8000) => { try { await app.waitFor(expr, { label: expr.slice(0, 60), timeout }); return true; } catch { return false; } };
    await app.emulateDpr(1, 1180, 820);
    await app.goto('/');
    await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-theme','machina'); null");
    await app.reload();
    await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'seams', timeout: 30000 });
    await ev(`(() => {
      const now = Date.now(); const when = (n) => new Date(now - n * 60000).toISOString();
      const lines = Array.from({ length: 80 }, (_, i) => 'Line ' + (i + 1) + ' of the night watch, counted and written down.');
      window.wrizoCreateJournalPage({ id: 's1', text: lines.join('\\n'), createdAt: when(9), origin: 'loose', source: 'page', pageType: 'manuscript' });
      const heading = { id: 'h', t: 'scene', text: 'INT. LAMP ROOM - NIGHT' };
      const body = Array.from({ length: 60 }, (_, i) => ({ id: 'a' + i, t: 'action', text: 'She counts boat ' + (i + 1) + ' and writes it down.' }));
      window.wrizoCreateJournalPage({ id: 'sc', text: [heading, ...body].map((x) => x.text).join('\\n\\n'), createdAt: when(5), origin: 'loose', source: 'page', pageType: 'script' });
      window.wrizoPatchEntry('sc', { script: { v: 1, scenes: [{ id: 'h', heading, body }] } });
      localStorage.setItem('wrizo-mode-page-s1', 'drafting'); window.wrizoFlushNow(); return null; })()`);

    const open = async (id, field) => {
      await ev("location.hash = '#/'; null"); await sleep(600);
      await ev(`location.hash = '#/page/${id}'; null`);
      await soft(`!!document.querySelector('${field}') && !document.querySelector('.wz-splash')`, 30000);
      await sleep(1500);
    };
    // the box that scrolls her words, where they stand, and what the field says
    const look = (field) => ev(`(() => { const f = document.querySelector('${field}'); if (!f) return null; let s = f.parentElement; while (s && !(s.scrollHeight > s.clientHeight + 40 && /auto|scroll/.test(getComputedStyle(s).overflowY))) s = s.parentElement; const r = f.getBoundingClientRect(), b = s && s.getBoundingClientRect(); return { x: r.left + Math.min(r.width / 2, 200), top: s ? Math.round(s.scrollTop) : null, room: s ? s.scrollHeight - s.clientHeight : 0, low: b ? Math.min(b.bottom, innerHeight) - 60 : 0, high: b ? b.top + 60 : 0, ta: f.style.touchAction, hw: f.getAttribute('handwriting') }; })()`);
    const toTop = (field) => ev(`(() => { let s = document.querySelector('${field}')?.parentElement; while (s && !(s.scrollHeight > s.clientHeight + 40 && /auto|scroll/.test(getComputedStyle(s).overflowY))) s = s.parentElement; if (s) s.scrollTop = 0; return null; })()`);
    const touch = (type, pts) => app.cdp('Input.dispatchTouchEvent', { type, touchPoints: pts });
    const drag = async (from, to) => {
      await touch('touchStart', [from]); await sleep(30);
      for (let i = 1; i <= 14; i += 1) { await touch('touchMove', [{ x: from.x + (to.x - from.x) * i / 14, y: from.y + (to.y - from.y) * i / 14 }]); await sleep(20); }
      await sleep(120); await touch('touchEnd', []); await sleep(1200);
    };
    const swipe = async (field) => {
      await toTop(field); await sleep(600);
      const b = await look(field);
      await drag({ x: b.x, y: b.low }, { x: b.x, y: b.high });
      return { before: b, after: await look(field) };
    };

    await open('s1', '.forward-only-editor');
    const mouse = await look('.forward-only-editor');
    ok('S1 with no touch screen the field is as it was: touch-action none, handwriting off', mouse?.ta === 'none' && mouse.hw === 'false', mouse);

    await app.cdp('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
    await open('s1', '.forward-only-editor');
    const page = await swipe('.forward-only-editor');
    ok('S2 on a touch screen a swipe up over the words of a long Page scrolls it', page.before.room > 400 && page.after.top > 200, page);

    await open('sc', '.script-el-active');
    // from the line she is writing, the one field there that said touch-action none
    const line = () => ev(`(() => { const e = document.querySelector('.script-el-active'); let s = e && e.parentElement; while (s && !(s.scrollHeight > s.clientHeight + 40 && /auto|scroll/.test(getComputedStyle(s).overflowY))) s = s.parentElement; if (!e || !s) return null; const r = e.getBoundingClientRect(); return { x: r.left + Math.min(r.width / 2, 120), y: r.top + r.height / 2, top: Math.round(s.scrollTop), room: s.scrollHeight - s.clientHeight }; })()`);
    await ev("document.querySelector('.script-el-active')?.scrollIntoView({ block: 'center' }); null"); await sleep(700);
    const was = await line();
    if (was) await drag({ x: was.x, y: was.y }, { x: was.x, y: was.top > was.room / 2 ? Math.min(800, was.y + 260) : Math.max(20, was.y - 260) });
    const now = await line();
    ok('S3 and a swipe that starts on the line she is writing scrolls a long screenplay', !!was && !!now && was.room > 400 && Math.abs(now.top - was.top) > 100, { was, now });

    await open('s1', '.forward-only-editor');
    await ev("document.querySelector('.wz-sliver-grip')?.click(); true"); await sleep(700);
    await ev("[...document.querySelectorAll('.wz-pgedge--left .wz-drawer-tab')].find((b) => /ink/i.test(b.id + ' ' + b.textContent))?.click(); true");
    await soft("!!document.querySelector('.wz-ink-sheet canvas')", 6000); await sleep(1500);
    console.log('DIAG ' + JSON.stringify(await ev("(() => { const s = document.querySelector('.desk-frame-stage'); const r = (q) => { const e = document.querySelector(q); if (!e) return null; const b = e.getBoundingClientRect(); return [Math.round(b.left), Math.round(b.top), Math.round(b.right), Math.round(b.bottom)]; }; const p = r('.forward-only-editor'); const hit = p ? document.elementFromPoint((p[0] + p[2]) / 2, p[1] + 100) : null; return { w: innerWidth, grip: r('.wz-sliver-grip'), open: document.querySelector('.wz-sliver')?.getAttribute('data-open'), tabs: [...document.querySelectorAll('.wz-pgedge--left .wz-drawer-tab')].map((b) => (b.id + ' ' + b.getAttribute('data-on'))), sheet: r('.wz-ink-sheet'), canvas: r('.wz-ink-sheet canvas'), editor: p, hit: hit && String(hit.getAttribute('class') || hit.tagName).slice(0, 60), over: s && s.getAttribute('data-over'), yld: s && s.getAttribute('data-yield'), underRail: s && s.hasAttribute('data-under-rail') }; })()")));
    { const { writeFileSync, mkdirSync } = await import('node:fs'); const dir = (process.env.RUNNER_TEMP || 'F:/wrizo-work/lanes/mobile-b-tmp') + '/suite/diag'; mkdirSync(dir, { recursive: true }); writeFileSync(dir + '/s4.png', Buffer.from(await app.screenshot(), 'base64')); }
    await toTop('.forward-only-editor'); await sleep(600);
    const painted = () => ev("[...document.querySelectorAll('canvas')].reduce((sum, c) => { if (c.width < 2) return sum; const g = c.getContext('2d'); if (!g) return sum; const d = g.getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 20) n += 1; return sum + n; }, 0)");
    const at = await look('.forward-only-editor');
    const p0 = await painted();
    await drag({ x: at.x - 60, y: at.low - 40 }, { x: at.x + 40, y: at.high + 80 });
    const p1 = await painted(), after = await look('.forward-only-editor');
    ok('S4 with Ink open the same finger draws over her words, and the Page stays where it was', p1 > p0 + 40 && after.top === at.top, { painted: [p0, p1], top: [at.top, after.top] });

    await app.cdp('Input.dispatchMouseEvent', { type: 'mouseMoved', x: at.x, y: at.high + 40, pointerType: 'pen' });
    await sleep(700);
    const penned = await look('.forward-only-editor');
    ok('S5 once a pen shows itself the field is touch-action none again', penned?.ta === 'none' && at.ta === 'manipulation', { before: at.ta, after: penned?.ta });

    // Ink shut, so a finger here is a finger on her words and nothing else
    await ev("document.querySelector('.wz-pgedge--left[data-open=true]') && document.querySelector('.wz-sliver-grip')?.click(); true"); await sleep(1500);
    const pen = (type, sel) => ev(`document.querySelector('${sel}')?.dispatchEvent(new PointerEvent('${type}', { pointerType: 'pen', bubbles: true })); true`);
    await pen('pointerover', '.forward-only-editor');
    await pen('pointerout', '.forward-only-editor'); await pen('pointerover', 'body');
    await sleep(1600);
    const crossed = await look('.forward-only-editor');
    ok('S6 a pen that crosses from one thing to another is still near: the field stays', crossed?.ta === 'none', crossed);

    await pen('pointerout', '.forward-only-editor');
    await sleep(300);
    const soon = await look('.forward-only-editor');
    await sleep(1400);
    const later = await look('.forward-only-editor');
    const again = await swipe('.forward-only-editor');
    ok('S7 the pen gone about a second, the finger scrolls her Page again', soon?.ta === 'none' && later?.ta === 'manipulation' && again.after.top > 200, { soon: soon?.ta, later: later?.ta, top: [again.before.top, again.after.top] });
  });
} catch (e) { console.log('ERROR ' + (e?.stack || e)); fails += 1; }
console.log(`\nTABLET-SCROLL-DEC25 VERIFY: ${fails === 0 && count === EXPECTED ? 'PASS' : 'FAIL'} (${count - fails}/${EXPECTED})`);
process.exit(fails === 0 && count === EXPECTED ? 0 : 1);
