// PAGE SETUP ON A PAGE WHOSE SETTINGS ARE ONLY PARTLY WRITTEN (Fable, Dec 3, 5:31 pm: "Nick switched from Arbor to Machina and got a blank screen, and it stays blank after a refresh").
// The line: PagePanel.tsx, `current.lineSpacing.toFixed(1)`. A Page may hold a kind, a template or a style guide and nothing else (the sample seed saves them that way: the same two acts as here,
// a Page created through the seam and then its settings patched). Page Setup read such a record as whole, and one throw blanks the window.
// SUPERSEDED (POLISH, Dec 16; Fable's order of 6:20 pm: the new Text tab is on for everyone, and there Page Setup opens from an icon at the tab's foot, so P1 and P3 press that icon first; their readings are unchanged). The line as it stood, verbatim:
// // Machina draws Page Setup at the foot of the Front menu's TEXT tab; Arbor and Flux behind the Front menu's kind button. Each is opened with a real pointer.
// Machina draws Page Setup behind the icon at the foot of the Front menu's TEXT tab; Arbor and Flux behind the Front menu's kind button. Each is opened with a real pointer.
//   P0  the Page holds the partial record (the case is real)
//   P1  Machina: TEXT open, Page Setup stands, line spacing reads 1.6 and Normal is chosen; nothing thrown
//   P2  Machina: after a reload on that Page the app still draws
//   P3  Machina: pressing Narrow saves a whole record, her kind kept
//   P4  Arbor and Flux: kind button, Page Setup, the same reading; nothing thrown
//   P5  the sheet of a partly written Page wears the fallback's line spacing and margin
//   P6  her saved defaults lack fields: a new Page is still born whole (Fable, Dec 3, 5:50 pm)
// Run (repo root; the Actions harness): node apps/desktop/scripts/harness/page-setup-partial.mjs
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_FLOURISH: '1', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const { menuAt } = await import('../menu-at.mjs');   // [EXPORT, Dec 25] the Edge: a press on the open menu's own tab shuts it

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'} ${name}${pass || !detail ? '' : '  ' + String(detail).slice(0, 1200)}`); };
const J = (v) => JSON.stringify(v);
const CATCH = `window.__errs = []; addEventListener('error', (e) => window.__errs.push(String((e.error && e.error.stack) || e.message).slice(0, 400)));`;
const STATE = `(() => { const root = document.getElementById('root'); const setup = [...document.querySelectorAll('.wz-page-setup')].find((e) => e.getClientRects().length);
  return { open: !!document.querySelector('.wz-sliver[data-open="true"]'), theme: document.documentElement.getAttribute('data-theme'), kids: root ? root.children.length : 0, errs: (window.__errs || []).slice(0, 2),
    setup: !!setup, leading: setup ? (setup.querySelector('.wz-page-setup-value') || {}).textContent : null,
    chosen: setup ? [...setup.querySelectorAll('.wz-page-setup-seg [role="radio"][aria-checked="true"]')].map((b) => b.textContent.trim()) : [] }; })()`;
const reads = (s, theme) => !!s && s.open && s.theme === theme && s.kids > 0 && s.errs.length === 0 && s.setup && s.leading === '1.6' && s.chosen.includes('Normal');

try { await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  // a real pointer: the control is scrolled to, must be what stands at its own middle, and is pressed there
  const press = async (find, label) => {
    const look = `(() => { const el = (${find}); if (!el) return { missing: true }; el.scrollIntoView({ block: 'center', inline: 'nearest' }); const r = el.getBoundingClientRect(); const x = r.left + r.width / 2, y = r.top + r.height / 2;
      const hit = document.elementFromPoint(x, y); const name = (e) => e ? (e.tagName + (e.id ? '#' + e.id : '') + '.' + String(e.getAttribute('class') || '').trim().split(' ').join('.')).slice(0, 90) : null;
      return { x, y, w: Math.round(r.width), h: Math.round(r.height), seen: r.width > 4 && r.height > 4 && !!hit && (el === hit || el.contains(hit)), hit: name(hit), hitIn: name(hit && hit.parentElement), vis: getComputedStyle(el).visibility }; })()`;
    let at = null;
    for (let i = 0; i < 12; i += 1) { at = await ev(look); if (at && at.seen) break; await sleep(300); }
    if (!at || !at.seen) { console.log(`  not reached: ${label} ${J(at)}`); return false; }
    await app.mouseMove(at.x, at.y); await app.mouseDown(at.x, at.y); await app.mouseUp(at.x, at.y);
    await sleep(700);
    return true;
  };
  const state = async () => { try { return await ev(STATE); } catch (e) { return { hung: String((e && e.message) || e).slice(0, 200) }; } };
  const open = async (theme, id) => {
    await ev(`localStorage.setItem('wrizo-theme', '${theme}'); localStorage.setItem('wrizo-mode-page-${id}', 'drafting'); history.replaceState(null, '', '/#/page/${id}'); true`);
    await app.reload();
    await app.waitFor("!!document.querySelector('.forward-only-editor') || !!(window.__errs && window.__errs.length)", { label: 'the page', timeout: 20000 }).catch(() => {});
    await sleep(1400);
  };
  // (Fable, Dec 25: what is inside the fold comes on its first opening, over the wire, so the reading waits for it and not for a clock)
  const stands = () => app.waitFor("[...document.querySelectorAll('.wz-page-setup')].some((e) => e.getClientRects().length > 0)", { label: 'Page Setup inside its fold', timeout: 8000 }).catch(() => {});
  const frontOpen = async () => {
    const shut = await ev("!document.querySelector('.wz-sliver[data-open=\"true\"]')");
    return shut ? press("document.querySelector('.wz-sliver-grip')", 'the Front grip') : true;
  };

  await app.cdp('Page.addScriptToEvaluateOnNewDocument', { source: CATCH });
  await app.emulateDpr(1, 1920, 1000);
  await app.goto('/');
  await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-theme','machina'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','4'); true");
  await app.reload();
  await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && typeof window.wrizoPatchEntry === 'function'", { label: 'the seams', timeout: 20000 });
  const held = await ev(`(() => { const W = window; const project = W.wrizoCreateProject('The Mill');
    return ['ps-machina', 'ps-plateau', 'ps-flux'].map((id, i) => { W.wrizoCreateJournalPage({ id, text: 'The rain had not stopped for three days.', createdAt: '2026-04-0' + (i + 1) + 'T00:00:00.000Z', source: 'page', origin: 'project', projectId: project.id, orderIndex: i });
      const row = W.wrizoPatchEntry(id, { pageSettings: { kind: 'research' } }); return row && row.pageSettings; }); })()`);
  ok('P0: each Page holds the partial record: a kind and nothing else', Array.isArray(held) && held.length === 3 && held.every((s) => J(s) === J({ kind: 'research' })), J(held));

  await open('machina', 'ps-machina');
  const grip = await frontOpen();
  const tab = await menuAt(app, 'left', 'text', 700);
// SUPERSEDED (POLISH, Dec 18; Nick's word of 11:03 am, Fable's order of 12:10 pm: Page Setup is a fold on the Text tab, no foot icon). P1, P3 and P4 reached it by the icon and by the kind button's row. As they stood, verbatim:
//   await press("document.querySelector('.wz-sliver [data-v2-setup]')", 'the Page Setup icon');
  // SUCCESSOR (FIX; Nick, Dec 30, 7:14: in the Text menu Page Settings and Section Settings stand under Settings, shut as the menu comes; it is pressed first, as she would)
  await press("document.querySelector('[data-text-fold=\"settings\"][aria-expanded=\"false\"]')", 'the Settings row');
  await press("document.querySelector('[data-text-fold=\"pagesetup\"]')", 'the Page Setup fold');
  await stands();
  const s1 = await state();
  ok('P1 [Machina]: the TEXT tab opens, Page Setup stands and reads 1.6 and Normal, nothing thrown', reads(s1, 'machina'), J({ grip, tab, ...s1 }));

  await app.reload();
  await sleep(2600);
  const cold = await state();
  ok('P2 [Machina]: after a reload on that Page the app draws and nothing is thrown', cold.theme === 'machina' && cold.kids > 0 && cold.errs.length === 0, J(cold));

  await frontOpen();
  await menuAt(app, 'left', 'text', 700);
//   await press("document.querySelector('.wz-sliver [data-v2-setup]')", 'the Page Setup icon');
//   const narrow = await press("[...document.querySelectorAll('.wz-page-setup [role=\"radio\"]')].find((b) => b.getClientRects().length && b.textContent.trim() === 'Narrow')", 'Narrow');
// P3 now presses Narrow in SECTION SETUP: it writes this Section only, so the other two Pages of the Doc stay as P5 reads them (Page Setup would dress all three; PS3 in page-section-setup-dec18.mjs reads that)
  // SUCCESSOR (FIX; Nick, Dec 30, 7:14: in the Text menu Page Settings and Section Settings stand under Settings, shut as the menu comes; it is pressed first, as she would)
  await press("document.querySelector('[data-text-fold=\"settings\"][aria-expanded=\"false\"]')", 'the Settings row');
  await press("document.querySelector('[data-text-fold=\"sectionsetup\"]')", 'the Section Setup fold');
  // what is inside a fold is fetched when it first opens: wait for its Narrow (Fable, Dec 25)
  await app.waitFor("[...document.querySelectorAll('[data-text-fold-body=\"sectionsetup\"] .wz-page-setup [role=\"radio\"]')].some((b) => b.getClientRects().length && b.textContent.trim() === 'Narrow')", { label: 'Narrow inside the Section Setup fold', timeout: 8000 }).catch(() => {});
  const narrow = await press("[...document.querySelectorAll('[data-text-fold-body=\"sectionsetup\"] .wz-page-setup [role=\"radio\"]')].find((b) => b.getClientRects().length && b.textContent.trim() === 'Narrow')", 'Narrow');
  const saved = await ev('window.wrizoFlushNow(); true').then(() => app.localJSON('writer-studio-journal-entries')).then((rows) => ((rows || []).find((r) => r.id === 'ps-machina') || {}).pageSettings || null).catch((e) => String(e));
  ok('P3 [Machina]: pressing Narrow saves a whole record, her kind kept', narrow && !!saved && saved.margins === 'narrow' && saved.lineSpacing === 1.6 && saved.kind === 'research' && !!saved.pageNumbers && !!saved.headers && !!saved.footers, J({ narrow, saved }));

  for (const [theme, name] of [['plateau', 'Arbor'], ['flux', 'Flux']]) {
    await open(theme, `ps-${theme}`);
    const g = await frontOpen();
//     const sec = await press("document.querySelector('#wz-sliver-tab-parts')", 'the SECTIONS tab');
//     const kind = await press("[...document.querySelectorAll('[data-doc-kind]')].find((e) => e.getClientRects().length)", 'the kind button');
//     const item = await press("document.querySelector('[data-doc-menu-item=\"setup\"]')", 'Page Setup');
    const sec = await menuAt(app, 'left', 'text', 700);
    const kind = true;
    // P3 wrote Narrow to the first Section, which is the Page's reading; each Page here is read in its own Section Setup fold
    // SUCCESSOR (FIX; Nick, Dec 30, 7:14: in the Text menu Page Settings and Section Settings stand under Settings, shut as the menu comes; it is pressed first, as she would)
    await press("document.querySelector('[data-text-fold=\"settings\"][aria-expanded=\"false\"]')", 'the Settings row');
    const item = await press("document.querySelector('[data-text-fold=\"sectionsetup\"]')", 'the Section Setup fold');
    await stands();
    const s = await state();
// SUPERSEDED (POLISH, Dec 18): the name read the kind button's row. As it stood, verbatim:
// ok(`P4 [${name}]: the kind button's Page Setup stands and reads 1.6 and Normal, nothing thrown`, reads(s, theme), J({ g, sec, kind, item, ...s }));
    ok(`P4 [${name}]: the Text tab's Page Setup fold stands and reads 1.6 and Normal, nothing thrown`, reads(s, theme), J({ g, sec, kind, item, ...s }));
  }

  // P5: the sheet of a partly written Page is dressed in the fallback's measures, not left with a line height of "undefined" (which the browser drops)
  await open('plateau', 'ps-flux');
  const dress = await ev(`(() => { const el = document.querySelector('[style*="--wz-page-margin-in"]'); return el ? { line: el.style.lineHeight, margin: el.style.getPropertyValue('--wz-page-margin-in') } : null; })()`);
  ok('P5: the sheet of a partly written Page wears 1.6 and the normal margin', !!dress && dress.line === '1.6' && dress.margin === '1', J(dress));

  // P6: her saved defaults lack fields (margins only): no new Page is born partial, by either birth (the app's own, and a seeded call)
  await ev("localStorage.setItem('writer-studio-page-defaults', JSON.stringify({ margins: 'wide' })); history.replaceState(null, '', '/#/'); true");
  await app.reload();
  await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'the seams again', timeout: 20000 });
  const born = await ev("(() => { const own = window.wrizoCreateJournalPage(), seeded = window.wrizoCreateJournalPage({ id: 'ps-born', text: 'A new page.' }); return [own && own.pageSettings, seeded && seeded.pageSettings]; })()");
  const whole = (x) => !!x && x.margins === 'wide' && x.lineSpacing === 1.6 && !!x.pageNumbers && x.pageNumbers.placement === 'bottom-center' && !!x.headers && x.headers.text === '' && !!x.footers && x.footers.text === '';
  ok('P6: with defaults that hold margins only, a new Page is born whole, her wide margins kept', Array.isArray(born) && born.every(whole), J(born));
}); } catch (e) { console.log('HARNESS ERROR', (e && e.stack) || e); ok('HARNESS ' + String((e && e.message) || e).slice(0, 300), false); }

const bad = checks.filter((c) => !c.pass).length;
if (process.env.HARNESS_PARKED === '1') console.log('\nPAGE-SETUP-PARTIAL PARKED: PASS (0 records) - a new file; it parks nothing of its own');
console.log(bad ? `\nPAGE-SETUP-PARTIAL VERIFY: FAIL - ${bad}/${checks.length} failed` : `\nPAGE-SETUP-PARTIAL VERIFY: PASS (${checks.length} checks)`);
process.exit(bad || !checks.length ? 1 : 0);
