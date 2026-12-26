// EVERY BUTTON SAYS ITS NAME (Fable, Dec 26, from a walk with a screen reader's rules). In Nomad the World's door in the rail had no name at all while the names stood off: its word was not drawn, and nothing said it.
//   EB1..EB4  Machina, Arbor, Flux, Nomad at 1366 x 768, the rail's names off: on the Shelf, her Page with each of its six menus, Find or Do, the Export window, a Board, an opened Card, the Trash, the New window, the rail's own lists, Themes and
//             Settings, every button, link and field she can see has a name a screen reader says: its words, its label or its title
//   EB5  the mutant: the World's door with its label taken away is found
// Red without it: EB4. Run: node scripts/harness/every-button-named-dec26.mjs (from apps/desktop; Actions or the box).
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_NOMAD: '1', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const J = (v) => JSON.stringify(v), sleep = (ms) => new Promise((r) => setTimeout(r, ms)), EXPECTED = 5;
let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${J(got).slice(0, 1400)}`}`); };
const LOOKS = [['machina', 'Machina'], ['plateau', 'Arbor'], ['flux', 'Flux'], ['nomad', 'Nomad']];
// her eye finds it, and nothing says it: neither its label, the words it is labelled by, the words drawn in it, its title, nor a picture's own name
const NAMELESS = `(() => {
  const drawn = (e) => { const s = getComputedStyle(e); return s.display !== 'none' && s.visibility !== 'hidden'; };
  const words = (n) => n.nodeType === 3 ? n.nodeValue : n.nodeType !== 1 || !drawn(n) || n.getAttribute('aria-hidden') === 'true' ? '' : (n.getAttribute('aria-label') || (n.tagName === 'IMG' ? n.getAttribute('alt') : '') || [...n.childNodes].map(words).join(' ') || n.querySelector?.(':scope > title')?.textContent || '');
  const named = (e) => [e.getAttribute('aria-label'), (e.getAttribute('aria-labelledby') || '').split(' ').map((id) => document.getElementById(id)?.textContent || '').join(' '), words(e), e.getAttribute('title'), e.labels ? [...e.labels].map((l) => l.textContent).join(' ') : '', e.placeholder].some((w) => (w || '').trim());
  const out = [];
  for (const e of document.querySelectorAll('button, a[href], [role="button"], [role="tab"], [role="menuitem"], input:not([type="hidden"]), select, textarea')) {
    const b = e.getBoundingClientRect(); if (b.width < 4 || b.height < 4 || !drawn(e) || e.closest('[aria-hidden="true"]') || e.disabled) continue;
    if (!named(e)) out.push(e.outerHTML.slice(0, 150));
  }
  return [...new Set(out)];
})()`;

try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js), until = (cond, label, timeout = 20000) => app.waitFor(cond, { label, timeout }).then(() => true, () => false);
    const ready = async () => { await app.reload(); await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && !!window.wrizoPatchEntry", { label: 'the seams', timeout: 30000 }); };
    const key = async (k, code, vk, mod = 0) => { for (const type of ['rawKeyDown', 'keyUp']) await app.cdp('Input.dispatchKeyEvent', { type, key: k, code, windowsVirtualKeyCode: vk, nativeVirtualKeyCode: vk, modifiers: mod }); };
    await app.emulateDpr(1, 1366, 768); await app.goto('/');
    await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete', '1'); localStorage.setItem('wrizo-splash-hold', '50'); localStorage.setItem('wrizo-tutor-disclosure-seen', '1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version', '5'); localStorage.setItem('wrizo-nomad-tour', 'done'); localStorage.setItem('wrizo-mode-page-b0', 'drafting'); null"); await ready();
    await ev(`(() => { const W = window, dr = W.wrizoCreateDrawer('The Salt Road'), book = W.wrizoCreateProject('The Ninth Boat', 'creative'); W.wrizoSetProjectDrawer(book.id, dr.id);
      ['Low Water', 'The Second Count'].forEach((name, i) => { W.wrizoCreateJournalPage({ id: 'b' + i, text: 'Maren Oake counted what was floating.', createdAt: '2026-04-01T00:00:00.000Z', source: 'page', origin: 'project', projectId: book.id, orderIndex: i, pageType: 'manuscript' }); W.wrizoPatchEntry('b' + i, { pageSettings: { menuType: 'story', name } }); });
      W.wrizoCreateJournalPage({ id: 'bd', text: 'Ideas', createdAt: '2026-04-01T00:00:00.000Z', source: 'page', origin: 'project', projectId: book.id, pageType: 'board', boxes: [{ id: 't1', kind: 'text', text: 'A thread', x: 0.05, y: 0.05, w: 0.2, h: 0.1, z: 1 }, { id: 'p1', kind: 'text', cardKind: 'person', text: 'Maren Oake\\nHarbormaster of Varn.', x: 0.4, y: 0.05, w: 0.2, h: 0.2, z: 2 }] });
      W.wrizoCreateJournalPage({ id: 'loose', text: 'A loose page', createdAt: '2026-04-02T00:00:00.000Z', source: 'page', origin: 'loose' }); W.wrizoFlushNow(); return null; })()`); await sleep(2500); await ready();
    let n = 0;
    for (const [theme, look] of LOOKS) {
      const found = {}, seen = []; const look_ = async (where) => { const list = await ev(NAMELESS); seen.push(where); if (list.length) found[where] = list; };
      await ev(`window.wrizoTheme.set('${theme}'); null`); await sleep(1300);
      await ev("location.hash = '#/shelf-board'; null"); await until("!!document.querySelector('.board-canvas .board-box')", 'the Shelf'); await sleep(900); await look_('the Shelf');
      await ev("location.hash = '#/page/b0'; null"); await until("!!document.querySelector('.forward-only-editor')", 'her Page', 30000); await sleep(1100);
      if ((await ev("document.querySelector('[data-reorg-rail]').getAttribute('data-rail-names') !== 'off'"))) { await ev("document.querySelector('[data-rail-word=\"Settings\"]').click(); null"); await until("!!document.querySelector('[data-rail-names-switch]')", 'the switch'); await ev("document.querySelector('[data-rail-names-switch] button, button[data-rail-names-switch], [data-rail-names-switch]').click(); null"); await sleep(500); await ev("document.querySelector('[data-rail-word=\"Settings\"]').click(); null"); await sleep(400); }
      await look_('her Page, the names off');
      for (const tab of ['text', 'names', 'sections', 'plan', 'notes', 'feedback']) { await ev(`window.wrizoOpenMenuAt('${tab}'); null`); await sleep(900); await look_(`the ${tab} menu`); }
      await key('k', 'KeyK', 75, 2); await sleep(500); await look_('Find or Do'); await key('Escape', 'Escape', 27); await sleep(300);
      await key('E', 'KeyE', 69, 10); await until("!!document.querySelector('.wz-export')", 'the Export window', 8000); await sleep(1300); await look_('the Export window'); await key('Escape', 'Escape', 27); await sleep(600);
      for (const w of ['Projects', 'Pages', 'Boards', 'Themes', 'Settings']) { await ev(`document.querySelector('[data-rail-word="${w}"]')?.click(); null`); await sleep(700); await look_(`${w} in the rail`); await ev(`document.querySelector('[data-rail-word="${w}"]')?.click(); null`); await sleep(250); }
      await ev("location.hash = '#/page/bd'; null"); await until("!!document.querySelector('.board-box[data-box-id=\"t1\"]')", 'the Board'); await sleep(1100); await look_('a Board');
      await ev("(() => { const e = document.querySelector('.board-box[data-box-id=\"t1\"]'), r = e.getBoundingClientRect(); e.dispatchEvent(new MouseEvent('dblclick', { bubbles: true, clientX: r.x + 20, clientY: r.y + 20 })); return null; })()"); await sleep(900); await look_('an opened Card'); await key('Escape', 'Escape', 27); await sleep(400);
      n += 1; ok(`EB${n} ${look}: every button, link and field on ${seen.length} screens says its name`, seen.length >= 17 && Object.keys(found).length === 0, found);
    }
    await ev("location.hash = '#/page/b0'; null"); await until("!!document.querySelector('[data-world-door]')", 'the World door', 8000); await sleep(700);
    const planted = await ev(`(() => { const e = document.querySelector('[data-world-door]'); if (!e) return 'no door'; e.removeAttribute('aria-label'); e.removeAttribute('title'); return 'planted'; })()`), after = await ev(NAMELESS);
    ok('EB5 (mutant) the door to the World with its label taken away is found', planted === 'planted' && after.some((x) => x.includes('data-world-door')), { planted, after });
  });
} catch (e) { ok('the run ended before its end', false, String(e?.stack ?? e).slice(0, 700)); }
console.log(!fails && count === EXPECTED ? `\nEVERY-BUTTON-NAMED-DEC26 VERIFY: PASS (${count} checks)` : `\nEVERY-BUTTON-NAMED-DEC26 VERIFY: FAIL - ${fails}/${count} failed (expected ${EXPECTED} checks)`);
process.exit(!fails && count === EXPECTED ? 0 : 1);
