// arbor-top-back-dec24.mjs - ARBOR'S "WORLD →" (AND "← BACK") ON THE TOP RAIL IS DRESSED (VISUAL-B's walk, Dec 24: beside her Page it stood as the browser's own grey button, and by night its cream word could not
// be read on it). Machina and Flux dress .reorg-top-back; Arbor had no rule (styles/25-reorg-arbor-top.css). Beside her Page with the World, at 2560, by night and by day:
//   A1, A2  the button is drawn as the rail's own: no grey ground, the rail's face, its word 4.5 to 1 or better on the bar
// Verdict: `ARBOR-TOP-BACK VERIFY: PASS|FAIL`. Run on Actions (harness.yml), never on the box without a turn.
import { withHarness } from '../runtime-verify.mjs';

if (process.env.HARNESS_PARKED === '1') { console.log('ARBOR-TOP-BACK PARKED: PASS (0 records)'); process.exit(0); }
Object.assign(process.env, { WS_REORG: '1', WS_PLACE: '1', WS_ANON: '1' });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms)), J = JSON.stringify, AT = '2026-04-01T00:00:00.000Z';
const checks = [], ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: String(detail).slice(0, 500) });
const def = (id, name) => ({ id: `kind-${id}`, kind: 'connection', x: 0, y: 0, w: 0, h: 0, z: 0, updatedAt: AT, cardKindDef: { id, name, fields: [] } });
const BOARDS = [['ab-cast', 'People', [def('person', 'Person'), { id: 'maren', kind: 'text', x: 0.05, y: 0.05, w: 0.2, h: 0.1, z: 1, text: 'Maren Oake', cardKind: 'person', updatedAt: AT }]]];

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const soft = async (e, timeout = 15000) => { try { await app.waitFor(e, { label: e.slice(0, 60), timeout }); return true; } catch { return false; } };
  const press = async (sel, wait = 1400) => { const p = await ev(`(() => { const b = [...document.querySelectorAll(${J(sel)})].find((e) => e.getBoundingClientRect().width > 0); if (!b) return null; const r = b.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; })()`); if (!p) return false; await app.cdp('Input.dispatchMouseEvent', { type: 'mouseMoved', x: p.x, y: p.y }); await app.cdp('Input.dispatchMouseEvent', { type: 'mousePressed', x: p.x, y: p.y, button: 'left', clickCount: 1 }); await app.cdp('Input.dispatchMouseEvent', { type: 'mouseReleased', x: p.x, y: p.y, button: 'left', clickCount: 1 }); await sleep(wait); return true; };
  let n = 0;
  for (const room of ['dark', 'light']) {
    n += 1;
    await app.emulateDpr(1, 2560, 1250); await app.goto('/?reorg=1');
    await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete', '1'); localStorage.setItem('wrizo-splash-hold', '50'); localStorage.setItem('wrizo-tutor-disclosure-seen', '1'); localStorage.setItem('wrizo-theme', 'plateau'); null");
    await app.reload(); await soft("typeof window.wrizoCreateJournalPage === 'function'"); await sleep(600);
    await ev(`(() => { const d = window.wrizoCreateDrawer('The Salt Road'); const set = window.wrizoCreateProject('Chapters', 'creative'); window.wrizoSetProjectDrawer(set.id, d.id);
      window.wrizoCreateJournalPage({ id: 'ab-page', text: 'The harbour book.', createdAt: ${J(AT)}, source: 'page', origin: 'project', projectId: set.id });
      for (const [id, text, boxes] of ${J(BOARDS)}) window.wrizoCreateJournalPage({ id, text, pageType: 'board', createdAt: ${J(AT)}, source: 'page', origin: 'project', projectId: set.id, boxes });
      window.wrizoPatchEntry('ab-page', { pageSettings: { menuType: 'paper' } }); localStorage.setItem('wrizo-mode-page-ab-page', 'drafting');
      window.wrizoFlushNow(); return true; })()`);
    await sleep(400);
    await ev("history.replaceState(null, '', '/?reorg=1#/page/ab-page'); null"); await app.reload();
    await soft("!!document.querySelector('[data-world-door]') && !!document.querySelector('.forward-only-editor')"); await soft("!document.querySelector('.wz-splash')");
    await ev(`document.documentElement.setAttribute('data-room', '${room}'); null`); await sleep(1200);
    await press('[data-world-door]', 2200);
    await press('[data-world-split="all"]', 1800);
    const stood = await soft("!!document.querySelector('.reorg-top [data-top-world]')");
    await app.mouseMove(2557, 1247); await sleep(600);
    const m = await ev(`(() => { const b = document.querySelector('.reorg-top [data-top-world]'); if (!b) return null; const s = getComputedStyle(b);
      const rgba = (c) => { const v = (c || '').match(/[\\d.]+/g); if (!v) return [0, 0, 0, 0]; const x = v.map(Number); return /^color\\(/.test(c) ? [x[0] * 255, x[1] * 255, x[2] * 255, x[3] ?? 1] : [x[0], x[1], x[2], x[3] ?? 1]; };
      let bar = [0, 0, 0, 1]; for (let e = b.parentElement; e; e = e.parentElement) { const c = rgba(getComputedStyle(e).backgroundColor); if (c[3] > .9) { bar = c; break; } }
      const lum = (c) => { const f = (v) => { const u = v / 255; return u <= .03928 ? u / 12.92 : ((u + .055) / 1.055) ** 2.4; }; return .2126 * f(c[0]) + .7152 * f(c[1]) + .0722 * f(c[2]); };
      const ground = rgba(s.backgroundColor), under = ground[3] > .5 ? ground : bar, a = lum(rgba(s.color)), z = lum(under);
      return { ground: s.backgroundColor, face: s.fontFamily.slice(0, 40), ratio: Math.round((Math.max(a, z) + .05) / (Math.min(a, z) + .05) * 100) / 100, bar: bar.slice(0, 3) }; })()`);
    ok(`A${n} by ${room === 'dark' ? 'night' : 'day'}: "World →" is drawn as the rail's own, its word 4.5 to 1 or better`, stood && m && /rgba\(0, 0, 0, 0\)|transparent/.test(m.ground) && m.ratio >= 4.5, J({ stood, m }));
  }
});

for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  [${c.detail}]`}`);
const failed = checks.filter((c) => !c.pass).length;
console.log(failed || checks.length !== 2 ? `ARBOR-TOP-BACK VERIFY: FAIL (${failed} of ${checks.length})` : `ARBOR-TOP-BACK VERIFY: PASS (${checks.length} checks)`);
process.exit(failed || checks.length !== 2 ? 1 : 0);
