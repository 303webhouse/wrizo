// SCRIPT (Fable, Dec 22, 12:05 pm: "three faults in the screenplay come first"; faults 1 and 2, on one tip).
//   THE FALSE SCREENPLAY: Page Kind offered "Screenplay" on an ordinary Page. It saved a label and changed nothing (the Page kept its Ink, fonts and bullets), while the head of Sections said
//   "Screenplay" and offered a script's presets. The chip goes; an ordinary Page already labelled reads as Standard and gets the ordinary presets; no saved value is rewritten.
//   PAGE SETTINGS ON A SCRIPT: the folds were drawn and nothing reads them (ScriptEditor, scriptPdf, scriptExport). A script is offered none, in every theme.
//   KIND     (Machina and Nomad, the themes that draw Page Kind) the row offers Normal and Research only
//   LABEL    (Machina and Nomad) an ordinary Page already labelled reads Normal, and its saved value is as it was
//   HEAD     (four themes) that Page's Sections head reads as a plain Page's does and offers the ordinary presets
//   SCRIPT   (four themes, control) a real script still reads Screenplay at that head and offers a script's presets
//   SETUP    (four themes) a script's Front menu draws no Page Settings and no Section Settings
//   PROSE    (four themes, control) an ordinary Page of the same Doc still draws both
//   NOTE     (four themes) a script's first tab holds its eight kinds of line and no line about its format (successor, TUTOR-B, Dec 22; it was: one line where the tab would stand empty)
//   ACTS     (Machina) a preset, and a Quick Preset, on a labelled Page make ordinary Sections, never scripts
//
// Run (repo root; the Actions harness, or a box turn):  node apps/desktop/scripts/harness/script-faults-dec22.mjs
import { withHarness } from '../runtime-verify.mjs';
import { menuAt } from '../menu-at.mjs';   // [EXPORT, Dec 25] the Edge: a press on the open menu's own tab shuts it

process.env.WS_PLACE = '1';
process.env.WS_REORG = '1';
const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : JSON.stringify(detail) });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

const DRESS = { margins: 'normal', lineSpacing: 1.6, pageNumbers: { on: false, placement: 'bottom-center' }, headers: { on: false, text: '' }, footers: { on: false, text: '' } };
const LABELLED = { ...DRESS, kind: 'screenplay' };
const SCRIPT = { v: 1, scenes: [{ id: 's1', heading: { id: 's1', t: 'scene', text: 'INT. MILL - NIGHT' }, body: [{ id: 'b1', t: 'action', text: 'The wheel turns. Water runs over the second step.' }] }] };
const THEMES = [['machina', true], ['nomad', true], ['plateau', false], ['flux', false]];   // [theme, does it draw Page Kind]

// the TEXT tab as she sees it: what of Page Settings and Page Kind stands in it
const TEXT = `(() => { const vis = (e) => e.getClientRects().length > 0; const all = (s) => [...document.querySelectorAll('.wz-sliver ' + s)];
  return { on: document.querySelector('#wz-sliver-tab-text')?.getAttribute('aria-selected') === 'true', sections: all('.wz-sliver-section').filter(vis).length,
    page: all('[data-text-fold="pagesetup"]').length, section: all('[data-text-fold="sectionsetup"]').length, zones: all('.wz-page-setup').length,
    note: all('[data-script-layout-note]').filter(vis).map((b) => (b.textContent || '').trim()).join('|'), kinds: all('[data-page-kind]').filter(vis).map((b) => b.dataset.pageKind), checked: all('[data-page-kind][aria-checked="true"]').filter(vis).map((b) => b.dataset.pageKind) }; })()`;
const rows = "JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]')";

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const click = async (sel, wait = 500) => { const did = await ev(`(() => { const e = document.querySelector(${JSON.stringify(sel)}); if (!e) return false; e.click(); return true; })()`); await sleep(wait); return did; };
  const open = async (theme, id) => {
    await ev(`localStorage.setItem('wrizo-theme', '${theme}'); ${theme === 'nomad' ? "localStorage.setItem('wrizo-nomad', '1');" : "localStorage.removeItem('wrizo-nomad');"} localStorage.setItem('wrizo-mode-page-${id}', 'drafting'); history.replaceState(null, '', '/?reorg=1${theme === 'nomad' ? '&nomad=1' : ''}#/page/${id}'); true`);
    await app.reload();
    await app.waitFor("!!document.querySelector('.desk-frame-stage') && !document.querySelector('.wz-splash') && typeof window.wrizoFlushNow === 'function'", { label: `${theme} ${id}`, timeout: 30000 });
    await sleep(1400);
    if (await ev("document.querySelector('.wz-sliver-grip')?.parentElement?.getAttribute('data-open') !== 'true'")) await click('.wz-sliver-grip', 900);
    return ev("document.documentElement.getAttribute('data-theme')");
  };
  const textTab = async () => { await menuAt(app, 'left', 'text', 500); return ev(TEXT); };
  // SUPERSEDED (PRESETS-B, Dec 25: Sections has one +; From a Preset stands behind the mark beside New Section (menu review, piece F)). As it stood:
  //> const head = async () => { await click('#wz-sliver-tab-parts'); return ev("(document.querySelector('.wz-sliver [data-doc-kind] span')?.textContent || '').trim()"); };
  const head = async () => { await menuAt(app, 'left', 'parts', 500); await click('.wz-sliver [data-doc-menu-item="special"]', 300); const word = await ev("(document.querySelector('.wz-sliver [data-doc-kind] span')?.textContent || '').trim()"); await click('.wz-sliver [data-doc-menu-item="special"]', 200); return word; };
  // SUPERSEDED (PRESETS-B, Dec 25: Sections has one +; From a Preset stands behind the mark beside New Section (menu review, piece F)). As it stood:
  //> const openPresets = async () => { await click('.wz-sliver [data-doc-kind]', 300); await click('.wz-sliver [data-doc-menu-item="presets"]', 400); return ev("[...document.querySelectorAll('.wz-sliver [data-preset-group]')].map((g) => g.dataset.presetGroup)"); };
  const openPresets = async () => { await click('.wz-sliver [data-doc-menu-item="special"]', 300); await click('.wz-sliver [data-doc-kind]', 300); await click('.wz-sliver [data-doc-menu-item="presets"]', 400); return ev("[...document.querySelectorAll('.wz-sliver [data-preset-group]')].map((g) => g.dataset.presetGroup)"); };
  const kindOf = (id) => ev(`(window.wrizoFlushNow(), ((${rows}.find((e) => e.id === '${id}') || {}).pageSettings || {}).kind ?? null)`);
  const docOf = (id) => ev(`(() => { window.wrizoFlushNow(); const all = ${rows}; const me = all.find((e) => e.id === '${id}') || {}; return all.filter((e) => !e.deletedAt && me.projectId && e.projectId === me.projectId).map((e) => ({ id: e.id, type: e.pageType || null, name: (e.pageSettings || {}).name || null })); })()`);

  await app.emulateDpr(1, 2560, 1250);
  await app.goto('/');
  await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','5'); true");
  await app.reload();
  await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && typeof window.wrizoCreateProject === 'function'", { label: 'the seed seams', timeout: 30000 });
  await ev(`(() => { const W = window; const mill = W.wrizoCreateProject('The Mill');
    const page = (id, n, more) => W.wrizoCreateJournalPage({ id, createdAt: '2026-04-01T00:00:0' + n + '.000Z', source: 'page', origin: 'project', projectId: mill.id, orderIndex: n, ...more });
    page('sf-prose', 0, { text: 'Chapter One\\nThe rain had not stopped for three days.' });
    page('sf-label', 1, { text: 'The wheel turns.' });
    page('sf-script', 2, { text: '', pageType: 'script', script: ${JSON.stringify(SCRIPT)} });
    for (const id of ['sf-loose-a', 'sf-loose-q']) W.wrizoCreateJournalPage({ id, text: 'Notes for the mill.', createdAt: '2026-04-02T00:00:00.000Z', source: 'page', origin: 'loose' });
    // the create seam keeps no pageSettings (the first red run read a label of null): the old label goes on through the patch seam
    for (const id of ['sf-label', 'sf-loose-a', 'sf-loose-q']) W.wrizoPatchEntry(id, { pageSettings: ${JSON.stringify(LABELLED)} });
    W.wrizoFlushNow(); return true; })()`);

  for (const [theme, hasKind] of THEMES) {
    const wornPlain = await open(theme, 'sf-prose');
    const plain = await textTab();
    const plainHead = await head();
    // PARKED (EXPORT, Dec 25: the Text menu draws no Page Kind chips in the new frame (menu-review brief, piece B: Type in Page Settings is the one place); Nomad keeps them). As it stood, verbatim:
    //   if (hasKind) ok(`KIND ${theme}: Page Kind offers Normal and Research, and no Screenplay`, wornPlain === theme && plain.on && same(plain.kinds, ['normal', 'research']) && same(plain.checked, ['normal']), { worn: wornPlain, plain });
    // PARKED, NOT DELETED (NOMAD, Dec 25: Nomad has the Text menu every look has; Fable, 12:53 pm). It stood as
    //> if (hasKind && theme === 'nomad') ok(`KIND ${theme}: Page Kind offers Normal and Research, and no Screenplay`, wornPlain === theme && plain.on && same(plain.kinds, ['normal', 'research']) && same(plain.checked, ['normal']), { worn: wornPlain, plain });
    if (hasKind) ok(`KIND ${theme} [successor]: the Text menu draws no Page Kind chips, and no Screenplay`, wornPlain === theme && plain.on && plain.page === 1 && plain.kinds.length === 0, { worn: wornPlain, plain });
    ok(`PROSE ${theme} (control): an ordinary Section draws Page Settings and Section Settings`, wornPlain === theme && plain.on && plain.page === 1 && plain.section === 1, { worn: wornPlain, plain });

    const wornLabel = await open(theme, 'sf-label');
    const labelled = await textTab();
    if (hasKind) {
      const stored = await kindOf('sf-label');
      // PARKED (EXPORT, Dec 25: the same: no chips to read in the new frame's Text menu; Nomad keeps them). As it stood, verbatim:
      //   ok(`LABEL ${theme}: an ordinary Page already labelled Screenplay reads Normal, and the saved value is as it was`, wornLabel === theme && labelled.on && same(labelled.checked, ['normal']) && stored === 'screenplay', { worn: wornLabel, labelled, stored });
      // PARKED, NOT DELETED (NOMAD, Dec 25: Nomad has the Text menu every look has; Fable, 12:53 pm). It stood as
      //> if (theme === 'nomad') ok(`LABEL ${theme}: an ordinary Page already labelled Screenplay reads Normal, and the saved value is as it was`, wornLabel === theme && labelled.on && same(labelled.checked, ['normal']) && stored === 'screenplay', { worn: wornLabel, labelled, stored });
      ok(`LABEL ${theme} [successor]: an ordinary Page already labelled Screenplay shows no Page Kind to read, and the saved value is as it was`, wornLabel === theme && labelled.on && labelled.page === 1 && labelled.kinds.length === 0 && stored === 'screenplay', { worn: wornLabel, labelled, stored });
    }
    const labelHead = await head();
    const labelGroups = await openPresets();
    const storedAfter = await kindOf('sf-label');
    const wornScript = await open(theme, 'sf-script');
    const script = await textTab();
    const scriptHead = await head();
    const scriptGroups = await openPresets();
    ok(`HEAD ${theme}: that Page's Sections head reads as a plain Page's does, with the ordinary presets`,
      wornLabel === theme && !!plainHead && labelHead === plainHead && labelGroups.includes('creative') && !labelGroups.includes('screenplay') && storedAfter === 'screenplay',
      { plainHead, labelHead, labelGroups, storedAfter });
    // SUPERSEDED (Fable, Dec 22: the box that wore the Page's kind is gone; the door reads Presets on every Page). As it stood: ok(`SCRIPT ${theme} (control): a real script reads as a screenplay at that head, not as a plain Page, and offers a script's presets`, wornScript === theme && !!scriptHead && scriptHead !== plainHead && same(scriptGroups, ['screenplay']), { worn: wornScript, scriptHead, scriptGroups });
    // PARKED (SCRIPT, Dec 24: a script's Presets offer the stage plays too, under Stage). As it stood:
    //>ok(`SCRIPT ${theme} (control): a real script's Presets offer a script's presets alone`, wornScript === theme && same(scriptGroups, ['screenplay']), { worn: wornScript, scriptHead, scriptGroups });
    ok(`SCRIPT ${theme} (control): a real script's Presets offer a script's presets alone`, wornScript === theme && same(scriptGroups, ['screenplay', 'stage']), { worn: wornScript, scriptHead, scriptGroups });
    // PARKED (EXPORT, Dec 25: a script's Tags is the menu's foot row (piece M), so in the new frame its Text tab draws no .wz-sliver-section; the eight kinds say the menu is drawn). As the lines stood, verbatim:
    //   ok(`SETUP ${theme}: a script's Front menu draws no Page Settings and no Section Settings`, wornScript === theme && script.on && script.sections > 0 && script.page === 0 && script.section === 0 && script.zones === 0, { worn: wornScript, script });
    //   ok(`NOTE ${theme}: a script's first tab is its eight kinds of line, with no line about its format`, wornScript === theme && script.note === '' && script.sections > 0 && eight === 8, { script, eight });
    await textTab();
    const drawn = await ev("[...document.querySelectorAll('.wz-sliver [data-script-element]')].filter((e) => e.getClientRects().length > 0).length");
    ok(`SETUP ${theme} [successor]: a script's Front menu draws its eight kinds of line, and no Page Settings and no Section Settings`, wornScript === theme && script.on && drawn === 8 && script.page === 0 && script.section === 0 && script.zones === 0, { worn: wornScript, script, drawn });
    // PARKED (TUTOR-B; Fable, Dec 22, 7:26 pm: a script's first tab is Elements, the eight kinds of line; the "nothing to set here" line goes; her presets are at the head of Scenes), the old lines verbatim:
    //   if (hasKind) ok(`NOTE ${theme}: a script's tab keeps its Presets and draws no line about them`, wornScript === theme && script.note === '' && script.sections > 0, script);
    //   else ok(`NOTE ${theme}: a script's tab is not left empty: one line says its layout follows its format`, wornScript === theme && /layout follows its format/.test(script.note), script);
    await textTab();   // the rows are counted once the tab is drawn, not in the same breath as the press
    const eight = await ev("[...document.querySelectorAll('.wz-sliver [data-script-element]')].filter((e) => e.getClientRects().length > 0).length");
    ok(`NOTE ${theme} [successor]: a script's first tab is its eight kinds of line, with no line about its format`, wornScript === theme && script.note === '' && eight === 8, { script, eight });
  }

  // ACTS: the two acts that read the label, each on its own labelled loose Page
  const scripts = (list) => list.filter((e) => e.type === 'script').length;
  {
    const worn = await open('machina', 'sf-loose-a');
    const label = await kindOf('sf-loose-a');
    await head(); await openPresets();
    const picked = await ev("(() => { const b = document.querySelector('.wz-sliver [data-preset-group=\"creative\"] [data-preset-pick]'); if (!b) return null; const id = b.dataset.presetPick; b.click(); return id; })()");
    await sleep(1200);
    const doc = await docOf('sf-loose-a');
    ok('ACTS: a preset on a labelled Page adds ordinary Sections, not scripts', worn === 'machina' && label === 'screenplay' && !!picked && doc.length > 1 && scripts(doc) === 0, { label, picked, doc });
  }
  {
    const worn = await open('machina', 'sf-loose-q');
    const label = await kindOf('sf-loose-q');
    await head(); await openPresets();
    await click('.wz-sliver [data-quick-preset]', 400);
    const typed = await ev("(() => { const i = document.querySelector('.wz-sliver [data-quick-names]'); if (!i) return false; Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value').set.call(i, 'Alpha\\nBeta'); i.dispatchEvent(new Event('input', { bubbles: true })); return true; })()");
    await sleep(400);
    await click('.wz-sliver [data-quick-add]', 1200);
    const doc = await docOf('sf-loose-q');
    const names = doc.map((e) => e.name);
    ok('ACTS: a Quick Preset on a labelled Page adds ordinary Sections, not scripts', worn === 'machina' && label === 'screenplay' && typed && names.includes('Alpha') && names.includes('Beta') && scripts(doc) === 0, { label, typed, doc });
  }
  return checks;
});

for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  [${String(c.detail).slice(0, 700)}]`}`);
const passed = checks.filter((c) => c.pass).length;
const EXPECTED = 26;
const counted = checks.length === EXPECTED;
if (!counted) console.log(`COUNT: ${checks.length} checks ran, ${EXPECTED} expected`);
console.log(passed === checks.length && counted ? `\nSCRIPT-FAULTS-DEC22 VERIFY: PASS (${checks.length} checks)` : `\nSCRIPT-FAULTS-DEC22 VERIFY: FAIL - ${checks.length - passed}/${checks.length} failed`);
process.exit(passed === checks.length && counted ? 0 : 1);
