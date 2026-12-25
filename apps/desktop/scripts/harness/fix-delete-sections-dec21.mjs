// TRASH A SECTION (Nick, Dec 21, 6:27 pm: "We need a way to delete sections"; Fable's order, 6:28 pm, FIX). THE REAL APP, signed out; the Doc and its Sections are made through the app's own seams; the Front menu's Sections tab is driven as a writer does.
//
// The fixture: a Doc "Ledger" of five Sections, in her order: Alpha (level 0, the one she is on), Bravo (0, holds a Card, a colour and a tag), Charlie (1, under Bravo), Delta (1, under Bravo), Echo (0).
//
//   D0  the trash act is an ICON in the Section's row menu and in Structure: no word on it, a name pop-up on hover and focus (data-tip), and an accessible name (Icons before words)
//   D1  a Section she is NOT on: Trash asks first, naming it and its words; Cancel writes nothing; the confirm sends it to the Trash (deletedAt, nothing deleted for good); the list drops it; the line "... is in the Trash." with
//       "Put It Back" stands; the page she is on does not move, resize or remount (PAGE IS PRIMARY); Put It Back returns the row byte for byte (every field but the stamps) to the same place, and the line ends
//   D2  a Section with Sections under it: the ask says how many go with it; all of them go; Put It Back returns all of them at their places and levels, each row byte for byte
//   D3  the Section she is ON: she is on the Section above, the Front menu still open on the Sections tab, the page swaps and nothing else moves; the line stands; the row stays in the Trash for as long as she waits
//       (nothing brings it back); Put It Back returns it
//   D4  the FIRST Section, when she is on it: she is on the one below
//   D5  the only Section of a Doc: the act is off, says why in words, and writes nothing
//   D6  the menu key opens the same row menu, with the same act
//
// Run (repo root; the Actions harness, or a box turn):  node apps/desktop/scripts/harness/fix-delete-sections-dec21.mjs
process.env.WS_REORG = '1';
process.env.WS_ANON = '1';
process.env.WS_ARBOR2 = 'default';
process.env.WS_MACHINA2 = 'default';
process.env.WS_FLUX3 = 'default';
const { withHarness } = await import('../runtime-verify.mjs');
const { menuAt } = await import('../menu-at.mjs');
const fs = await import('node:fs'); const path = await import('node:path'); const os = await import('node:os');
// the frames Fable asked for (the row menu, the ask, the line after), kept beside the run's logs: <suite out>/fix-delete-sections/<theme>-<width>-<name>.png
const FRAMES = path.join(process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite') : os.tmpdir(), 'fix-delete-sections');
fs.mkdirSync(FRAMES, { recursive: true });

const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || !detail ? '' : `  [${String(typeof detail === 'string' ? detail : JSON.stringify(detail)).slice(0, 1800)}]`}`); };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = JSON.stringify;
const ED = '.forward-only-editor';
const STORE = "JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]')";

const THEMES = ['flux', 'plateau', 'machina'];
const SIZES = [{ w: 2560, h: 1250 }, { w: 1366, h: 768 }];
const SECTIONS = [
  { key: 'alpha', name: 'Alpha', text: 'Alpha opens the ledger with a few plain words.', level: 0, ord: 1 },
  { key: 'bravo', name: 'Bravo', text: 'Bravo keeps a card and a colour and a tag.', level: 0, ord: 2 },
  { key: 'charlie', name: 'Charlie', text: 'Charlie sits under Bravo.', level: 1, ord: 3 },
  { key: 'delta', name: 'Delta', text: 'Delta sits under Bravo too.', level: 1, ord: 4 },
  { key: 'echo', name: 'Echo', text: 'Echo five six seven.', level: 0, ord: 5 },
];

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const soft = async (expr, timeout = 15000) => { try { await app.waitFor(expr, { label: expr.slice(0, 70), timeout }); return true; } catch { return false; } };
  const ids = {};
  const base = async ({ theme, w, h }) => {
    await app.emulateDpr(1, w, h);
    await app.goto('/');
    await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-intake','0'); localStorage.setItem('wrizo-theme', ${J(theme)}); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','5'); null`);
    await app.reload();
    await soft("typeof window.wrizoCreateJournalPage === 'function' && typeof window.wrizoCreateBinder === 'function'", 25000);
  };
  // a Doc of these Sections, through the seams; returns its id
  const seedDoc = async (title, list) => {
    const doc = await ev(`window.wrizoCreateBinder(${J(title)}, 'book')`);
    for (const s of list) {
      const id = `ds-${title.toLowerCase()}-${s.key}`;
      ids[`${title}:${s.key}`] = id;
      await ev(`window.wrizoCreateJournalPage(${J({ id, text: s.text, createdAt: `2026-04-0${s.ord}T00:00:00.000Z`, origin: null, source: 'page', projectId: doc.id, orderIndex: s.ord })}); null`);
      const settings = { name: s.name, level: s.level };
      if (s.key === 'bravo') { settings.color = 'b'; }
      await ev(`window.wrizoPatchEntry(${J(id)}, ${J({ pageSettings: settings, ...(s.key === 'bravo' ? { tags: ['ledger'], boxes: [{ id: 'ds-card', x: 40, y: 40, w: 160, h: 90, text: 'a card of hers', kind: 'text' }] } : {}) })}); null`);
    }
    return doc.id;
  };
  const openPage = async (id) => {
    await ev(`location.hash = '#/page/${id}'; null`);
    await soft(`!!document.querySelector('${ED}') && location.hash.includes(${J(id)})`, 25000);
    await new Promise((r) => setTimeout(r, 900));
  };
  const toDraft = async () => { try { await app.click('Draft'); } catch { /* already */ } await new Promise((r) => setTimeout(r, 1000)); };
  const menuOpen = async () => {
    //> await ev(`(() => { const g = document.querySelector('.wz-sliver-grip'); if (g && document.querySelector('.wz-sliver')?.getAttribute('data-open') !== 'true') g.click(); document.getElementById('wz-sliver-tab-parts')?.click(); return null; })()`);
    // SUPERSEDED (FIX, Dec 25; the Edge: a press on the open menu's own tab shuts it): the menu is opened at its tab by the helper every check uses now; the old line stands above
    await menuAt(app, 'left', 'parts');
    await soft(`document.querySelector('.wz-sliver')?.getAttribute('data-open') === 'true' && !!document.querySelector('.wz-sliver [data-reorg-parts]')`, 12000);
    await new Promise((r) => setTimeout(r, 700));
  };
  const rows = () => ev(`(() => { const l = document.querySelector('.wz-sliver [data-reorg-parts]'); if (!l) return null; return [...l.querySelectorAll('li[data-part-li]')].map((li) => [li.getAttribute('data-part-li'), li.getAttribute('data-part-level'), (li.querySelector('.reorg-parts-name')?.textContent || '').trim()]); })()`);
  const row = (id) => ev(`(() => { const e = ${STORE}.find((x) => x.id === ${J(id)}); if (!e) return null; const { updatedAt, ...rest } = e; return JSON.stringify(rest); })()`);
  const deleted = (id) => ev(`(() => { const e = ${STORE}.find((x) => x.id === ${J(id)}); return e ? !!e.deletedAt : null; })()`);
  const rect = () => ev(`(() => { const p = document.querySelector('.mode-page') || document.querySelector(${J(ED)}); if (!p) return null; const r = p.getBoundingClientRect(); return [r.left, r.top, r.width, r.height].map((x) => Math.round(x * 10) / 10); })()`);
  const route = () => ev('location.hash');
  const line = () => ev(`(() => { const s = document.querySelector('[data-trash-said]'); return s ? { text: (s.querySelector('[data-row-said]')?.textContent || '').trim(), undo: (s.querySelector('[data-trash-undo]')?.textContent || '').trim() } : null; })()`);
  const said = () => ev(`(() => { const s = document.querySelector('[data-parts-said]:not([data-trash-said])'); return s ? (s.textContent || '').trim() : null; })()`);
  const dialog = () => ev(`(() => { const d = document.querySelector('.wz-delete-dialog'); return d ? { title: (d.querySelector('.wz-delete-title')?.textContent || '').trim(), buttons: [...d.querySelectorAll('.wz-delete-btn')].map((b) => (b.textContent || '').trim()) } : null; })()`);
  const pressDialog = async (go) => { await ev(`(() => { const d = document.querySelector('.wz-delete-dialog'); if (!d) return false; (${go} ? d.querySelector('.wz-delete-go') : d.querySelector('.wz-delete-btn')).click(); return true; })()`); await new Promise((r) => setTimeout(r, 900)); };
  const rowMenu = async (id) => {
    await ev(`document.querySelector('[data-part-more=${J(id)}]')?.click(); null`);
    await soft(`!!document.querySelector('[data-part-menu=${J(id)}]')`, 5000);
  };
  const menuTrash = (id) => ev(`(() => { const b = document.querySelector('[data-part-menu=${J(id)}] [data-part-trash]'); return b ? { text: (b.textContent || '').trim(), tip: b.getAttribute('data-tip'), label: b.getAttribute('aria-label'), disabled: b.disabled, aria: b.getAttribute('aria-disabled') } : null; })()`);
  const clickMenuTrash = async (id) => { await ev(`document.querySelector('[data-part-menu=${J(id)}] [data-part-trash]')?.click(); null`); await new Promise((r) => setTimeout(r, 500)); };
  const structOpen = () => ev(`(() => { const b = document.querySelector('[data-parts-structure-toggle]'); if (b && b.getAttribute('aria-expanded') !== 'true') b.click(); return !!b; })()`);
  const structTrash = () => ev(`(() => { const b = document.querySelector('[data-structure-trash]'); return b ? { text: (b.textContent || '').trim(), tip: b.getAttribute('data-tip'), label: b.getAttribute('aria-label'), disabled: b.disabled, aria: b.getAttribute('aria-disabled') } : null; })()`);
  const putBack = async () => { await ev(`document.querySelector('[data-trash-undo]')?.click(); null`); await new Promise((r) => setTimeout(r, 900)); };
  const sameRows = (a, b) => JSON.stringify(a) === JSON.stringify(b);

  for (const theme of THEMES) {
    for (const size of SIZES) {
      const tag = `${theme} ${size.w}`;
      await base({ theme, ...size });
      const doc = await seedDoc('Ledger', SECTIONS);
      const id = (k) => ids[`Ledger:${k}`];
      await openPage(id('alpha'));
      await toDraft();
      await menuOpen();
      const rows0 = await rows();
      if (!rows0 || rows0.length !== 5) { ok(`D [${tag}] premise: the Sections tab lists the five Sections`, false, { rows0, hash: await route() }); continue; }
      const shot = async (name) => { try { fs.writeFileSync(path.join(FRAMES, `${theme}-${size.w}-${name}.png`), Buffer.from(await app.screenshot(), 'base64')); } catch { /* a frame is not a verdict */ } };
      const orig = {}; for (const k of Object.keys(ids).filter((x) => x.startsWith('Ledger:')).map((x) => x.split(':')[1])) orig[k] = await row(id(k));

      // D0 the act is an icon, with its name
      await rowMenu(id('echo'));
      const mt = await menuTrash(id('echo'));
      await structOpen(); await new Promise((r) => setTimeout(r, 300));
      const st = await structTrash();
      await shot('1-row-menu-and-structure');
      // PARKED (TRUST, Dec 25; Fable, 8:17 am: a Section's row opens the one right-click, each line a sign and a word), the old line verbatim:
      //>ok(`D0 [${tag}] Trash is an icon in the row menu and in Structure: no word on it, a name on hover and to a screen reader`, !!mt && !!st && mt.text === '' && st.text === '' && /^Trash/.test(mt.label || '') && /^Trash/.test(st.label || '') && !!mt.tip && !!st.tip && !mt.disabled && mt.aria == null, { mt, st });
      const foot = await ev("(() => { const a = [...document.querySelectorAll('.wz-ctx .wz-ctx-item')]; const l = a[a.length - 1]; return l ? { word: l.textContent.trim(), trash: l.hasAttribute('data-part-trash'), sign: !!l.querySelector('svg') } : null; })()");
      ok(`D0 [${tag}] Trash is the row menu's last line, its sign and its word; in Structure an icon with its name`, !!mt && !!st && mt.text === 'Trash' && !!foot && foot.trash && foot.sign && !mt.disabled && mt.aria == null && st.text === '' && /^Trash/.test(st.label || '') && !!st.tip, { mt, st, foot });

      // D1 a Section she is not on
      const rectBefore = await rect(); await ev(`window.__edTag = document.querySelector(${J(ED)}); null`);
      await clickMenuTrash(id('echo'));
      const d1 = await dialog();
      await shot('2-the-ask');
      ok(`D1 [${tag}] Trash asks first, naming the Section and its words`, !!d1 && /Echo/.test(d1.title) && /4 words/.test(d1.title) && d1.buttons.length === 2, d1);
      await pressDialog(false);
      ok(`D1 [${tag}] Cancel writes nothing`, (await deleted(id('echo'))) === false && (await row(id('echo'))) === orig.echo && !(await dialog()), { del: await deleted(id('echo')) });
      await rowMenu(id('echo')); await clickMenuTrash(id('echo')); await pressDialog(true);
      const r1 = await rows(), l1 = await line();
      await shot('3-the-line-after');
      ok(`D1 [${tag}] the confirm sends it to the Trash (not for good), the list drops it, the line offers Put It Back`, (await deleted(id('echo'))) === true && r1.length === 4 && !r1.some((x) => x[0] === id('echo')) && !!l1 && /Echo/.test(l1.text) && /Trash/.test(l1.text) && l1.undo === 'Put It Back' && (await ev(`!${STORE}.find((x) => x.id === ${J(id('echo'))}).purgedAt`)), { r1, l1 });
      ok(`D1 [${tag}] the page she is on did not move, resize or remount; she is still on Alpha`, J(await rect()) === J(rectBefore) && (await ev(`document.querySelector(${J(ED)}) === window.__edTag`)) && (await route()).includes(id('alpha')), { before: rectBefore, after: await rect(), hash: await route() });
      await putBack();
      const r1b = await rows();
      ok(`D1 [${tag}] Put It Back returns the row byte for byte to its place, and the line ends`, sameRows(r1b, rows0) && (await row(id('echo'))) === orig.echo && !(await line()), { r1b, same: (await row(id('echo'))) === orig.echo });

      // D2 a Section with Sections under it
      await rowMenu(id('bravo')); await clickMenuTrash(id('bravo'));
      const d2 = await dialog();
      await shot('4-the-ask-with-nested');
      ok(`D2 [${tag}] the ask says how many Sections go with it`, !!d2 && /Bravo/.test(d2.title) && /2 under it/.test(d2.title), d2);
      await pressDialog(true);
      const r2 = await rows(), l2 = await line();
      ok(`D2 [${tag}] all three are in the Trash, two Sections are left, the line names the two under it`, (await deleted(id('bravo'))) === true && (await deleted(id('charlie'))) === true && (await deleted(id('delta'))) === true && r2.length === 2 && !!l2 && /2 under it/.test(l2.text), { r2, l2 });
      await putBack();
      const r2b = await rows();
      const same2 = (await row(id('bravo'))) === orig.bravo && (await row(id('charlie'))) === orig.charlie && (await row(id('delta'))) === orig.delta;
      ok(`D2 [${tag}] Put It Back returns the three at their places and levels, each byte for byte (its Card, colour and tag with it)`, sameRows(r2b, rows0) && same2, { r2b, rows0, same2 });

      // D3 the Section she is on
      await ev(`document.querySelector('[data-part-row=${J(id('bravo'))}]')?.click(); null`);
      await soft(`location.hash.includes(${J(id('bravo'))}) && !!document.querySelector(${J(ED)})`, 12000); await new Promise((r) => setTimeout(r, 900));
      await menuOpen(); await structOpen(); await new Promise((r) => setTimeout(r, 300));
      const rect3 = await rect();
      await ev(`document.querySelector('[data-structure-trash]')?.click(); null`); await new Promise((r) => setTimeout(r, 500));
      await pressDialog(true);
      await soft(`location.hash.includes(${J(id('alpha'))})`, 8000); await new Promise((r) => setTimeout(r, 1500));
      const h3 = await route(), open3 = await ev(`document.querySelector('.wz-sliver')?.getAttribute('data-open')`), tab3 = await ev(`document.getElementById('wz-sliver-tab-parts')?.getAttribute('aria-selected')`), l3 = await line();
      ok(`D3 [${tag}] trashing the Section she is on takes her to the Section above, the Front menu still open on Sections, the line standing`, h3.includes(id('alpha')) && open3 === 'true' && tab3 !== 'false' && !!l3 && /Bravo/.test(l3.text), { h3, open3, tab3, l3 });
      ok(`D3 [${tag}] it stays in the Trash (nothing writes it back) and the page keeps its rect`, (await deleted(id('bravo'))) === true && J(await rect()) === J(rect3) && (await ev(`document.querySelector(${J(ED)})?.innerText.includes('Alpha opens')`)), { rect: await rect(), rect3 });
      await putBack();
      ok(`D3 [${tag}] Put It Back returns the three, and she is still on Alpha`, sameRows(await rows(), rows0) && (await route()).includes(id('alpha')), { rows: await rows() });

      // D4 the first Section, when she is on it: she goes to the one below
      await rowMenu(id('alpha')); await clickMenuTrash(id('alpha')); await pressDialog(true);
      await soft(`location.hash.includes(${J(id('bravo'))})`, 8000); await new Promise((r) => setTimeout(r, 1200));
      const l4 = await line();
      ok(`D4 [${tag}] trashing the first Section while on it takes her to the one below`, (await route()).includes(id('bravo')) && (await deleted(id('alpha'))) === true && !!l4 && /Alpha/.test(l4.text), { hash: await route(), l4 });
      await putBack();
      ok(`D4 [${tag}] Put It Back returns it first`, sameRows(await rows(), rows0) && (await row(id('alpha'))) === orig.alpha, { rows: await rows() });

      // D6 the menu key opens the same menu
      await ev(`document.querySelector('[data-part-row=${J(id('echo'))}]')?.focus(); null`);
      await app.cdp('Input.dispatchKeyEvent', { type: 'rawKeyDown', key: 'ContextMenu', code: 'ContextMenu', windowsVirtualKeyCode: 93 }); await app.cdp('Input.dispatchKeyEvent', { type: 'keyUp', key: 'ContextMenu', code: 'ContextMenu', windowsVirtualKeyCode: 93 });
      await new Promise((r) => setTimeout(r, 500));
      const k6 = await menuTrash(id('echo'));
      // PARKED (TRUST, Dec 25; Fable, 8:17 am: the row's menu says Trash in a word), the old line verbatim:
      //>ok(`D6 [${tag}] the menu key opens the row's menu with the same Trash act`, !!k6 && k6.text === '', k6);
      ok(`D6 [${tag}] the menu key opens the row's menu with the same Trash act`, !!k6 && k6.text === 'Trash' && !k6.disabled && k6.aria == null, k6);
    }
  }

  // D5 the only Section of a Doc (one config: the word is the theme's own)
  for (const theme of THEMES) {
    await base({ theme, w: 2560, h: 1250 });
    await seedDoc('Solo', [{ key: 'only', name: 'Only', text: 'The only Section of this Doc.', level: 0, ord: 1 }, { key: 'twin', name: 'Twin', text: 'A second one for the Doc to need.', level: 0, ord: 2 }]);
    // a Doc whose one top Section holds all the rest (nothing would be left): Twin goes under Only
    await ev(`window.wrizoPatchEntry(${J(ids['Solo:twin'])}, ${J({ pageSettings: { name: 'Twin', level: 1 } })}); null`);
    await openPage(ids['Solo:only']); await toDraft(); await menuOpen();
    await rowMenu(ids['Solo:only']);
    const m5 = await menuTrash(ids['Solo:only']);
    await clickMenuTrash(ids['Solo:only']);
    const s5 = await said();
    ok(`D5 [${theme}] the Section that holds every other one cannot be trashed from here: the act is off and says why`, !!m5 && m5.aria === 'true' && !(await dialog()) && !!s5 && /only/.test(s5) && /Trash in Pages/.test(s5) && (await deleted(ids['Solo:only'])) === false && (await deleted(ids['Solo:twin'])) === false, { m5, s5 });
  }
});

const failed = checks.filter((c) => !c.pass);
console.log(`\nFIX-DELETE-SECTIONS-DEC21 VERIFY: ${failed.length ? `FAIL — ${failed.length}/${checks.length} failed` : `PASS (${checks.length} checks)`}`);
if (failed.length) process.exitCode = 1;
