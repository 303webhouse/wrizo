// THE WALK, Dec 24 (POLISH): WHERE DID I SAY THAT? NAMES EACH SECTION WHOLE. A group's heading is "Project · Section" and it was cut from its end, so at 1366 the Section's name, the half that tells two groups apart,
// was the half that went (Nomad showed "CHAPTERS · …" for both).
//   P   premise: each arm showed one name's lines in two groups
//   N   no heading's name is cut, across or down
//   S   each heading shows its Section's name, and the two differ
//   K   the count and "This Page" still stand on the heading, inside the list's width
// Run: node scripts/harness/said-heading-whole-dec24.mjs (from apps/desktop; Actions or the box).
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const { oldSign } = await import('../menu-at.mjs');

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'} ${name}${detail ? '  ' + String(detail).slice(0, 700) : ''}`); };
const J = (v) => JSON.stringify(v);
const T = '2026-04-01T00:00:00.000Z';
const def = (id, name) => ({ id: `kind-${id}`, kind: 'connection', x: 0, y: 0, w: 0, h: 0, z: 0, updatedAt: T, cardKindDef: { id, name, fields: [] } });
const card = (id, text) => ({ id, kind: 'text', x: 0.05, y: 0.05, w: 0.2, h: 0.1, z: 1, text, cardKind: 'person', updatedAt: T });

try { await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const soft = async (expr, timeout = 15000) => { try { await app.waitFor(expr, { label: expr.slice(0, 60), timeout }); return true; } catch { return false; } };
  const press = async (sel, wait = 900) => { { const by = await oldSign(app, sel); if (by !== null) return by; }   /* NOMAD, Dec 26: Nomad's one floating sign (scripts/menu-at.mjs) */
    const pt = await ev(`(() => { const b = [...document.querySelectorAll(${J(sel)})].find((e) => e.getBoundingClientRect().width > 0); if (!b) return null; b.scrollIntoView({ block: 'nearest' }); const r = b.getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) }; })()`);
    if (!pt) return false;
    await app.mouseDown(pt.x, pt.y); await sleep(50); await app.mouseUp(pt.x, pt.y); await sleep(wait);
    return true;
  };
  for (const theme of ['machina', 'plateau', 'flux', 'nomad']) {
    await app.emulateDpr(1, 1366, 768);
    await app.goto('/');
    await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','5'); localStorage.setItem('wrizo-theme', ${J(theme)}); ${theme === 'nomad' ? "localStorage.setItem('wrizo-nomad', '1');" : ''} true`);
    await app.reload();
    await soft("typeof window.wrizoCreateJournalPage === 'function' && !document.querySelector('.wz-splash')", 30000);
    await ev(`(() => { const W = window; const drawer = W.wrizoCreateDrawer('The Salt Road'), set = W.wrizoCreateProject('Chapters', 'creative'); W.wrizoSetProjectDrawer(set.id, drawer.id);
      const make = (e, i) => W.wrizoCreateJournalPage({ ...e, projectId: set.id, createdAt: '${T}', origin: 'project', source: 'page', orderIndex: i });
      make({ id: 'page-road', text: 'Maren Oake counted the hulls at dawn.' }, 0); W.wrizoPatchEntry('page-road', { pageSettings: { name: 'The Harbour' } });
      make({ id: 'page-two', text: 'Maren Oake shut the sluice at dusk.' }, 1); W.wrizoPatchEntry('page-two', { pageSettings: { name: 'The Sluice' } });
      make({ id: 'board-cast', pageType: 'board', text: 'People', boxes: ${J([def('person', 'Person'), card('maren', 'Maren Oake\nHarbourmaster.')])} }, 2);
      localStorage.setItem('wrizo-mode-page-page-road', 'revise'); W.wrizoFlushNow(); return true; })()`);
    await ev(`history.replaceState(null, '', '/?reorg=1&plans=1&notes=1${theme === 'nomad' ? '&nomad=1' : ''}#/'); true`);
    await app.reload();
    await soft("!!document.querySelector('.wz-arrival') && !document.querySelector('.wz-splash')", 30000);
    await ev("location.hash = '#/page/page-road'; true");
    await soft("!!document.querySelector('.forward-only-editor')");
    await sleep(1600);
    if (await ev("document.querySelector('.wz-tutor-panel')?.getAttribute('data-open') !== 'true'")) {
      if (theme === 'nomad') { for (const type of ['rawKeyDown', 'keyUp']) await app.cdp('Input.dispatchKeyEvent', { type, key: ']', code: 'BracketRight', windowsVirtualKeyCode: 221, modifiers: 2 }); await sleep(1100); }
      else await press('.wz-tutor-grip', 1100);
    }
    // a press on the open menu's own tab shuts it (the joined menus): press it only when Feedback is not already standing
    if (await ev("document.getElementById('wz-tutor-tab-tutor')?.getAttribute('aria-selected') !== 'true' || document.querySelector('.wz-tutor-panel')?.getAttribute('data-open') !== 'true'")) await press('#wz-tutor-tab-tutor', 900);
    // menus piece D (Dec 25): on a Page the two doors stand in Feedback's "Checks" row, shut until she opens it
    if (await ev("!!document.querySelector('[data-fb-foot=checks] > button[aria-expanded=false]')")) await press('[data-fb-foot=checks] > button[aria-expanded=false]', 500);
    await press('[data-said-door]', 1600);
    await press('[data-said="list"] [data-said-row]', 1600);
    const read = await ev(`[...document.querySelectorAll('[data-said="card"] [data-said-group]')].map((g) => { const h = g.querySelector('.wz-said-grouphead'), n = g.querySelector('[data-said-pagename]'), num = h.querySelector('.wz-said-num'), here = h.querySelector('[data-said-thispage]');
      const hr = h.getBoundingClientRect(), inside = (e) => !e || (e.getBoundingClientRect().width > 0 && e.getBoundingClientRect().right <= hr.right + 1);
      return { name: n.textContent, across: n.scrollWidth - n.clientWidth, down: n.scrollHeight - n.clientHeight, width: n.clientWidth, num: inside(num), here: inside(here) }; })`);
    ok(`P ${theme}: one name's lines stand in two groups`, read.length === 2, J(read));
    ok(`N ${theme}: no heading's name is cut`, read.length === 2 && read.every((g) => g.across <= 1 && g.down <= 1), J(read.map((g) => [g.name, g.across, g.down, g.width])));
    ok(`S ${theme}: each heading shows its Section's name`, read.length === 2 && read.some((g) => /The Harbour/.test(g.name)) && read.some((g) => /The Sluice/.test(g.name)) && read.every((g) => g.across <= 1 && g.down <= 1), J(read.map((g) => g.name)));
    ok(`K ${theme}: the count and This Page stand on the heading`, read.length === 2 && read.every((g) => g.num && g.here), J(read.map((g) => [g.num, g.here])));
  }
}); } catch (e) { console.log('HARNESS ERROR', (e && e.stack) || e); checks.push({ name: 'harness', pass: false }); }
const failed = checks.filter((c) => !c.pass).length;
console.log(failed ? `\nSAID-HEADING-WHOLE: FAIL - ${failed}/${checks.length}` : `\nSAID-HEADING-WHOLE: PASS (${checks.length} checks)`);
process.exit(failed ? 1 : 0);
