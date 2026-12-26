// A SCRIPT'S OWN TABS (EXPORT, M; Fable, Dec 25, 4:19 am: "Tags goes to the menu's foot as the Text menu's rows are: Title Case, its count, ›, one line above it"; "Look at all six at 1366 and once with a
// stage play"). Machina at 2560 x 1250 first, then 1366 x 768; Arbor and Flux; Nomad, which waits and keeps today's tab. The frames of all six tabs go with the run.
//   S1  a film script's Elements tab: the eight, then at the foot one row, Tags, with its count and ›, one line above it; the old fold under the eight is gone
//   S2  the row opens above itself with her tags and a place to add one; a tag added is counted and kept; her Page does not move
//   S3  a stage play with no tags: the row, and no count (no zeros)
//   S4  Arbor and Flux read it the same way, in Title Case
//   S5  at 1366 the row is in the window and nothing of the eight stands under it
//   S6  Nomad keeps today's fold
//   S7  at 2560 the eight and the Tags row stand the menu's whole width (in the wide body they shrank to their words: M's own fault, seen in its frames)
// Run (repo root; a box turn, or the Actions harness):  node apps/desktop/scripts/harness/export-script-tabs-dec25.mjs
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
import fs from 'node:fs';
import path from 'node:path';

const FRAMES = process.env.WS_FRAMES || (process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite', 'frames') : '');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = (v) => JSON.stringify(v);
let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${J(got)}`}`); };

const BAR = '.wz-sliver-panel .wz-sliver-body';
const ROW = `${BAR} [data-script-foot] [data-text-fold="tags"]`;
const FOOT = `(() => { const b = document.querySelector('${BAR}'); if (!b) return null;
  const vis = (e) => !!e && e.getClientRects().length > 0 && getComputedStyle(e).visibility !== 'hidden';
  const foot = b.querySelector('[data-script-foot]'), row = foot && foot.querySelector('[data-text-fold="tags"]');
  const word = row && row.querySelector('.reorg-foot-word'), quiet = row && row.querySelector('.reorg-foot-quiet'), mark = row && row.querySelector('.reorg-foot-mark');
  const drawer = b.closest('.wz-drawer-body'), eight = [...b.querySelectorAll('[data-script-element]')].filter(vis), br = b.getBoundingClientRect();
  return { word: word && word.textContent.trim(), caps: word && getComputedStyle(word).textTransform, quiet: quiet ? quiet.textContent.trim() : null, mark: mark && mark.textContent,
    line: foot ? Math.round(parseFloat(getComputedStyle(foot).borderTopWidth)) : 0, open: row && row.getAttribute('aria-expanded'),
    fromFoot: row && drawer ? Math.round(drawer.getBoundingClientRect().bottom - row.getBoundingClientRect().bottom) : null, bottom: row ? Math.round(row.getBoundingClientRect().bottom) : null,
    eight: eight.length, clear: !!row && eight.every((e) => e.getBoundingClientRect().bottom <= row.getBoundingClientRect().top + 0.5),
    over: [...b.querySelectorAll('button, input')].filter(vis).filter((e) => { const r = e.getBoundingClientRect(); return r.right > br.right + 0.5 || r.left < br.left - 0.5; }).length,
    old: [...b.querySelectorAll('.reorg-v2-tags .reorg-text-fold-btn')].filter(vis).length }; })()`;
const SHEET = "(() => { const r = document.querySelector('.script-sheet').getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top), Math.round(r.width)]; })()";
const WIDE = `(() => { const b = document.querySelector('${BAR}'); if (!b) return null; const s = getComputedStyle(b), w = (e) => (e ? Math.round(e.getBoundingClientRect().width) : 0);
  return { wide: b.getAttribute('data-v2'), inner: Math.round(b.clientWidth - parseFloat(s.paddingLeft) - parseFloat(s.paddingRight)), rows: [...b.querySelectorAll('[data-script-element]')].map(w), foot: w(b.querySelector('[data-script-foot]')) }; })()`;
const full = (m) => !!m && m.wide === 'wide' && m.inner > 200 && m.rows.length >= 6 && m.rows.every((x) => x >= m.inner - 8) && m.foot >= m.inner - 8;
const widths = [];
const atFoot = (f) => !!f && f.word === 'Tags' && f.caps === 'none' && f.mark === '›' && f.line === 1 && f.fromFoot !== null && f.fromFoot >= 0 && f.fromFoot <= 24 && f.eight >= 6 && f.clear && !f.old && !f.over;

try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    const click = async (sel, wait = 600) => { const hit = await ev(`(() => { const b = document.querySelector(${J(sel)}); if (!b) return false; b.click(); return true; })()`); await sleep(wait); return hit; };
    const frame = async (name) => { if (!FRAMES) return; const shot = await app.cdp('Page.captureScreenshot', { format: 'png' }); const data = shot.data ?? shot.result?.data; fs.mkdirSync(FRAMES, { recursive: true }); fs.writeFileSync(path.join(FRAMES, `${name}.png`), Buffer.from(data, 'base64')); };
    const size = async (w, h) => { await app.emulateDpr(1, w, h); await sleep(600); };
    await size(2560, 1250);
    await app.goto('/');
    await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','5'); null");
    await app.reload();
    await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && !!window.wrizoTheme", { label: 'the seams', timeout: 30000 });
    // a film with two tags and a stage play with none, in one project with its cast
    await ev(`(() => { const W = window; W.wrizoTheme.set('machina');
      const el = (id, t, text) => ({ id, t, text });
      const p = W.wrizoCreateProject('The Net');
      const born = (id, text, extra, k) => W.wrizoCreateJournalPage({ id, text, source: 'page', origin: 'project', projectId: p.id, orderIndex: k, createdAt: '2026-04-01T00:00:0' + k + '.000Z', ...extra });
      born('sc-cast', 'ADA, who mends nets. ODRAN, her brother.', {}, 0); W.wrizoPatchEntry('sc-cast', { pageSettings: { name: 'Characters', level: 0 } });
      const script = (id, name, k, more, els) => { born(id, els.map((e) => e.text).join('\\n\\n'), { pageType: 'script' }, k);
        W.wrizoPatchEntry(id, { pageSettings: { name, level: 0, ...more }, script: { v: 1, scenes: [{ id: els[0].id, heading: els[0], body: els.slice(1) }] } }); };
      script('sc-film', 'The Kitchen', 1, {}, [el('h1', 'scene', 'INT. HARBOUR KITCHEN - NIGHT'), el('a1', 'action', 'Ada mends a net.'), el('c1', 'character', 'ADA'), el('d1', 'dialogue', 'The tide came in while you slept.'), el('c2', 'character', 'ODRAN'), el('d2', 'dialogue', 'Then we were lucky.')]);
      W.wrizoPatchEntry('sc-film', { tags: ['noir', 'draft two'] });
      script('sc-stage', 'Act One', 2, { scriptForm: 'stage' }, [el('h2', 'scene', 'the quay, later'), el('a2', 'action', '(Night.)'), el('c3', 'character', 'ada'), el('d3', 'dialogue', 'Who left the lamp?')]);
      W.wrizoFlushNow(); return true; })()`);
    const open = async (id, theme = 'machina') => {
      await ev(`window.wrizoTheme.set('${theme}'); localStorage.setItem('wrizo-theme', '${theme}'); ${theme === 'nomad' ? "localStorage.setItem('wrizo-nomad', '1');" : "localStorage.removeItem('wrizo-nomad');"} localStorage.setItem('wrizo-mode-page-${id}', 'drafting'); history.replaceState(null, '', '/?reorg=1${theme === 'nomad' ? '&nomad=1' : ''}#/page/${id}'); null`);
      await app.reload();
      await app.waitFor("!document.querySelector('.wz-splash') && !!document.querySelector('.script-sheet .script-el')", { label: `script ${id}`, timeout: 25000 }).catch(() => {});
      await sleep(2000);
    };
    const front = async (tab) => {
      if (await ev("document.querySelector('.wz-sliver')?.getAttribute('data-open') !== 'true'")) await click('.wz-sliver-grip', 1200);
      if (await ev(`document.querySelector('#wz-sliver-tab-${tab}')?.getAttribute('aria-selected') !== 'true'`)) await click(`#wz-sliver-tab-${tab}`, 900);
      await sleep(400);
    };
    const back = async (tab) => {
      if (await ev("document.querySelector('.wz-tutor-panel')?.getAttribute('data-open') !== 'true'")) await click('.wz-tutor-grip', 1200);
      if (await ev(`document.querySelector('#wz-tutor-tab-${tab}')?.getAttribute('aria-selected') !== 'true'`)) await click(`#wz-tutor-tab-${tab}`, 900);
      await sleep(600);
    };
    const tagsOf = (id) => ev(`(() => { window.wrizoFlushNow(); return (JSON.parse(localStorage.getItem('writer-studio-journal-entries')).find((e) => e.id === ${J(id)}) || {}).tags || []; })()`);

    // ---------------------------------------------------------------- S1
    await open('sc-film'); await front('text');
    const s1 = await ev(FOOT);
    ok('S1 a film script: the eight, then at the foot one row, "Tags 2 ›", one line above it; the old fold under the eight is gone', atFoot(s1) && s1.quiet === '2' && s1.open === 'false', s1);
    await frame('M-machina-2560-elements-film');
    widths.push(['machina', await ev(WIDE)]);

    // ---------------------------------------------------------------- S2
    const sheet = await ev(SHEET);
    await click(ROW, 800);
    const open2 = await ev(FOOT);
    const inside = await ev(`(() => { const b = document.querySelector('${BAR} [data-script-foot] [data-text-fold-body="tags"]'); return b && !b.hidden ? { tags: [...b.querySelectorAll('[data-tag]')].map((e) => e.getAttribute('data-tag')), input: !!b.querySelector('.wz-actions-tag-input') } : null; })()`);
    await ev(`document.querySelector('${BAR} [data-script-foot] .wz-actions-tag-input')?.focus(); null`); await app.typeKeys('third'); await app.key('Enter'); await sleep(900);
    const s2 = await ev(FOOT);
    const kept = await tagsOf('sc-film');
    const sheet2 = await ev(SHEET);
    ok('S2 the row opens above itself with her two tags and a place to add one; a third is counted and kept; the Page does not move', !!open2 && open2.open === 'true' && !!inside && J(inside.tags) === J(['noir', 'draft two']) && inside.input && !!s2 && s2.quiet === '3' && kept.includes('third') && J(sheet) === J(sheet2), { open: open2?.open, inside, quiet: s2?.quiet, kept, sheet, sheet2 });
    await frame('M-machina-2560-tags-open');

    // ---------------------------------------------------------------- S3
    await open('sc-stage'); await front('text');
    const s3 = await ev(FOOT);
    ok('S3 a stage play with no tags: the row, and no count', atFoot(s3) && s3.quiet === null, s3);

    // ---------------------------------------------------------------- S4
    for (const [theme, look] of [['plateau', 'arbor'], ['flux', 'flux']]) {
      await open('sc-film', theme); await front('text');
      const s4 = await ev(FOOT);
      ok(`S4 ${look}: the same row, in Title Case, with its count`, atFoot(s4) && s4.quiet === '3', s4);
      await frame(`M-${look}-2560-elements-film`);
      widths.push([look, await ev(WIDE)]);
    }

    // ---------------------------------------------------------------- S7
    ok('S7 at 2560 the eight and the Tags row stand the menu\'s whole width, in Machina, Arbor and Flux', widths.length === 3 && widths.every(([, m]) => full(m)), widths);

    // ---------------------------------------------------------------- S5, and the six tabs at 1366 for a film and a stage play
    await size(1366, 768);
    for (const [id, kind] of [['sc-film', 'film'], ['sc-stage', 'stage']]) {
      await open(id); await front('text');
      if (kind === 'film') {
        const s5 = await ev(FOOT);
        ok('S5 at 1366 the row is in the window, at the menu\'s foot, and nothing of the eight stands under it', atFoot(s5) && s5.bottom <= 768, s5);
      }
      await frame(`M-1366-elements-${kind}`);
      for (const tab of ['names', 'parts']) { await front(tab); await frame(`M-1366-${tab === 'parts' ? 'scenes' : tab}-${kind}`); }
      for (const [tab, name] of [['plan', 'structure'], ['links', 'storybible'], ['tutor', 'feedback']]) { await back(tab); await frame(`M-1366-${name}-${kind}`); }
    }

    // ---------------------------------------------------------------- S6
    await size(2560, 1250);
    await open('sc-film', 'nomad'); await front('text');
    const s6 = await ev(FOOT);
    // PARKED, NOT DELETED (Fable, Dec 25, 7:19 am: Nomad has the common doors and menus; its old look is ?land=0). It stood as
    //> ok('S6 Nomad keeps today\'s tab: its fold stands as before and there is no foot row', !!s6 && s6.old === 1 && !s6.word, s6);
    ok('S6b [successor] Nomad has the same foot: one row, "Tags", under the eight, clear of them; the old fold is gone', !!s6 && s6.word === 'Tags' && s6.old === 0 && s6.eight === 8 && s6.clear && !s6.over, s6);
  });
} catch (e) {
  ok('the run reached its end', false, String(e && e.message || e));
}
console.log(fails ? `\nEXPORT-SCRIPT-TABS-DEC25 VERIFY: FAIL - ${fails}/${count} failed` : `\nEXPORT-SCRIPT-TABS-DEC25 VERIFY: PASS (${count} checks)`);
process.exit(fails ? 1 : 0);
