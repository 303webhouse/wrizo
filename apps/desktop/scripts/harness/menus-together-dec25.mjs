// THE MENUS TOGETHER (Fable, Dec 25, 3:23 am: faults that show only when the pieces stand in one tree; styles/71-menus-together.css, styles/68-text-menu.css, the Edge's class names). At 2560 and 1366:
//   T1  the Text menu's foot (More Tools, Page Settings, Section Settings) stands at the bottom of the menu, not under the font
//   T2  in Machina every menu speaks IBM Plex Sans; a count keeps the typewriter letter
//   T3  in Machina and Flux a field inside a menu stands apart from the menu's own ground
//   T4  with names on the icons, the mark and its word stand together in the middle of the square
//   T5  the Edge and the preset editor share no class: the editor's name field is not hidden, and the Edge's box is only as tall as its icons
//   T6  a menu's foot with nothing in it draws no line (Fable, 3:47 am)
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms)), J = JSON.stringify;
const THEMES = [['machina', 'Machina'], ['plateau', 'Arbor'], ['flux', 'Flux']], SIZES = [[2560, 1250], [1366, 768]];
let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${J(got).slice(0, 700)}`}`); };
const TEXT = 'Low Water\n\nThe water had been in the kitchen before it was in the street. Maren Oake stood on the third stair and counted what was floating.';
const BOX = '(e) => { if (!e) return null; const r = e.getBoundingClientRect(); return { l: r.left, t: r.top, r: r.right, b: r.bottom, w: r.width, h: r.height }; }';

try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    const click = async (sel, wait = 900) => { const hit = await ev(`(() => { const e = document.querySelector(${J(sel)}); e?.click(); return !!e; })()`); await sleep(wait); return hit; };
    const seed = async (theme, W, H) => {
      await app.emulateDpr(1, W, H); await app.goto('/');
      await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); null");
      await app.reload(); await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && !!window.wrizoTheme", { label: 'the seams', timeout: 30000 }).catch(() => {});
      await ev(`(() => { const W = window; W.wrizoTheme.set(${J(theme)}); const d = W.wrizoCreateDrawer('Fiction'), p = W.wrizoCreateProject('The Salt Road', 'creative'); W.wrizoSetProjectDrawer(p.id, d.id);
        W.wrizoCreateJournalPage({ id: 'mt-1', text: ${J(TEXT)}, createdAt: '2026-04-01T00:00:00.000Z', source: 'page', origin: 'project', projectId: p.id }); W.wrizoFlushNow(); return true; })()`);
      await ev("history.replaceState(null, '', '/?reorg=1#/page/mt-1'); null"); await app.reload();
      await app.waitFor("!document.querySelector('.wz-splash') && !!document.querySelector('.forward-only-editor')", { label: 'the Page', timeout: 25000 }).catch(() => {});
      await sleep(900);
    };
    const tab = async (id) => { if (!(await ev("document.querySelector('.wz-sliver-grip')?.getAttribute('aria-expanded') === 'true'"))) await click('.wz-sliver-grip'); await click(`#wz-sliver-tab-${id}`); };

    for (const [W, H] of SIZES) for (const [theme, look] of THEMES) {
      const tag = `[${look} ${W}]`;
      try {
        await seed(theme, W, H);
        await tab('text');
        const t = await ev(`(() => { const box = ${BOX}, p = document.querySelector('.wz-sliver-panel'), foot = p?.querySelector('.reorg-tm-foot'), font = p?.querySelector('.reorg-tm-font'); return { panel: box(p), foot: box(foot), font: box(font) }; })()`);
        ok(`T1 ${tag} the Text menu's foot stands at the bottom of the menu`, !!t.panel && !!t.foot && !!t.font && t.panel.b - t.foot.b <= 24 && t.panel.b - t.foot.b >= -2 && t.foot.t - t.font.b > 40, t);
        if (theme !== 'plateau') {
          const f = await ev(`(() => { const p = document.querySelector('.wz-sliver-panel'), field = p?.querySelector('.reorg-tm-font .reorg-v2-fontbox') || p?.querySelector('.reorg-tm-font .wz-type-face'), ground = p?.querySelector('.wz-drawer-slide');
            return { field: field && getComputedStyle(field).backgroundColor, ground: ground && getComputedStyle(ground).backgroundColor }; })()`);
          if (theme === 'flux' || (await ev("document.documentElement.getAttribute('data-machina2-room') !== 'light'"))) ok(`T3 ${tag} the font's box stands apart from the menu's ground`, !!f.field && !!f.ground && f.field !== f.ground && f.field !== 'rgba(0, 0, 0, 0)', f);
        }
        await tab('parts');
        const feet = await ev("[...document.querySelectorAll('.wz-sliver-panel .wz-sliver-instruments')].map((f) => ({ drawn: getComputedStyle(f).display !== 'none', holds: f.querySelectorAll('button, input, select, textarea, a').length }))");
        ok(`T6 ${tag} under Sections no line is drawn with nothing under it`, feet.every((f) => !f.drawn || f.holds > 0), feet);
        if (theme === 'machina') {
          await tab('text');
          const faces = { text: await ev("(() => { const e = document.querySelector('.wz-sliver-panel .reorg-foot-row'); return e ? getComputedStyle(e).fontFamily : null; })()") };
          await tab('parts');
          Object.assign(faces, await ev("(() => { const p = document.querySelector('.wz-sliver-panel'), of = (s) => { const e = p?.querySelector(s); return e ? getComputedStyle(e).fontFamily : null; }; return { sections: of('.reorg-parts button'), count: of('.reorg-parts-words, .reorg-parts-num') }; })()"));
          await click('[data-reorg-rail] [data-category="settings"]', 1100);
          faces.settings = await ev("(() => { const e = document.querySelector('.wz-cascade-panel[data-category=\"settings\"] .wz-set-head, .wz-cascade-panel[data-category=\"settings\"] .wz-cascade-switch'); return e ? getComputedStyle(e).fontFamily : null; })()");
          const /* since Dec 27 the look's six drawn signs stand before its letters (styles/72-signs.css); it was /^["']?IBM Plex Sans/ */ sans = (s) => typeof s === 'string' && /^(["']?Machina Signs["']?, *)?["']?IBM Plex Sans/.test(s), mono = (s) => typeof s === 'string' && /IBM Plex Mono/.test(s);
          ok(`T2 ${tag} Text, Sections and Settings speak IBM Plex Sans`, sans(faces.text) && sans(faces.sections) && sans(faces.settings), faces);
          if (faces.count !== null) ok(`T2b ${tag} a count keeps the typewriter letter`, mono(faces.count), faces);
          await click('[data-reorg-rail] [data-category="settings"]', 600);
        }
        await ev("window.wrizoPrefs.set('railNames', { on: true }); null"); await sleep(900);
        const marks = await ev(`(() => { const box = ${BOX}; return [...document.querySelectorAll('.wz-pgedge [role=tab]')].map((b) => { const m = b.querySelector('.wz-pgedge-mark'), n = b.querySelector('.wz-pgedge-name'), B = box(b), M = box(m), N = box(n); return { id: b.id, above: Math.round(M.t - B.t), below: Math.round(B.b - N.b), name: Math.round(N.h) }; }); })()`);
        ok(`T4 ${tag} names on the icons: the mark and its word stand together in the middle`, marks.length >= 4 && marks.every((m) => m.above >= 4 && m.below >= 4 && Math.abs(m.above - m.below) <= 5 && m.name <= 20), marks);
        const clash = await ev("(() => { const d = document.createElement('div'); d.className = 'wz-pe'; d.innerHTML = '<input class=\"wz-pe-name\" value=\"A preset\">'; document.body.appendChild(d); const cs = getComputedStyle(d.firstChild), got = { position: cs.position, opacity: cs.opacity, pointer: cs.pointerEvents }; d.remove(); got.edge = Math.round(document.querySelector('.wz-pgedge')?.getBoundingClientRect().height ?? -1); got.stray = document.querySelectorAll('.wz-pe').length; return got; })()");
        ok(`T5 ${tag} the preset editor's name field is not the Edge's: it can be seen and pressed`, clash.position !== 'absolute' && clash.opacity === '1' && clash.pointer !== 'none' && clash.edge > 0 && clash.edge < 500 && clash.stray === 0, clash);
        await ev("window.wrizoPrefs.set('railNames', { on: false }); null"); await sleep(300);
      } catch (e) { ok(`${tag} ran`, false, String(e && e.message || e)); }
    }
  });
} catch (e) { ok('the harness ran', false, String(e && e.message || e)); }
console.log(`MENUS-TOGETHER VERIFY: ${fails ? 'FAIL' : 'PASS'} - ${count - fails} of ${count}`);
process.exitCode = fails ? 1 : 0;
