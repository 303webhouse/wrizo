// S4b - THE FLOOR (POLISH, Dec 22; Fable Dec 21, 1:05 pm: "one sheet, each selector max(today, the floor) or a named exception, frames at 2560 and 1366, full pair"). The census of
// size-s4b-census, run again as a check: on the Page (Page Setup, the font list, the Ink tab, the Back menu, the rail's pop-outs) and the Notes home, Arbor, Machina and Flux, at 2560 x 1250 and 1366 x 768,
//   F   no visible word is under the floor (11 px at 1366, 13 at 2560, painted) except the NAMED EXCEPTIONS below
//   R   the font list's rows and the Add box draw at the Font box's words' size
//   C   the Ink tab's swatch chips reach the smallest press (24 at 1366, 28 at 2560)
//   S   a Section's foot paints 11 px at 1366 and 15 at 2560 (it painted as large as her words)
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const { menuAt } = await import('../menu-at.mjs');   // [EXPORT, Dec 25] the Edge: a press on the open menu's own tab shuts it
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const q = (s) => JSON.stringify(s);
let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${JSON.stringify(got)}`}`); };
const rows = [];
// the named exceptions (56-size-s4b.css says why each stays): the rail's own words and boxes; the page-foot readouts; the top bar's "Section n of m"; glyphs that are icons; the format bar's caret; one
// generic "Full Screen" on the Notes home
// PARKED (CHAT 1 at L104's cut, Fable's line of Dec 22, 7:16 pm: "Full Screen" has the class wz-fullscreen-toggle since L103, so its two named exceptions allow it). The two lines as they stood:
//> /button\.wz-help|wz-drawer-note-btn|room-help|wz-tc-info|wz-cascade-dock-btn|wz-reorg-box-settings-caret/, /\.mode-tbtn > span( \||$)/, /\.chrome-fade > button( \||$)/,
//> /reorg-text-fold-mark/, /wz-type-add(go|lookup)/, /\.wz-cascade-row > button( \||$)/];
// SUPERSEDED (VISUAL-B, Dec 23; Fable's 1:11 pm, row 18): the run count, the page count, "Section n of m" with its dot and every "?" are on the size curve now (13 at 2560, 11 at 1366) and are no longer excepted.
// The list as it stood, verbatim:
//> const EXCEPT = [/wz-strip-label|wz-strip-readout|wz-reorg-box--r(ail|ow)/, /flux3-foot|machina-run|mode-pmetric|wz-pagecount/, /reorg-top-(part-count|dot|sep|part)/,
//>   /button\.wz-help|wz-drawer-note-btn|room-help|wz-tc-info|wz-cascade-dock-btn|wz-reorg-box-settings-caret/, /\.mode-tbtn > span( \||$)/, /\.chrome-fade > button(\.wz-fullscreen-toggle)?( \||$)/,
//>   /reorg-text-fold-mark/, /wz-type-add(go|lookup)/, /\.wz-cascade-row > button(\.wz-fullscreen-toggle)?( \||$)/];
const EXCEPT = [/wz-strip-label|wz-strip-readout|wz-reorg-box--r(ail|ow)/, /flux3-foot|mode-pmetric/, /reorg-top-(sep|part(?!-count))/,
  /wz-cascade-dock-btn|wz-reorg-box-settings-caret/, /\.mode-tbtn > span( \||$)/, /\.chrome-fade > button(\.wz-fullscreen-toggle)?( \||$)/,
  /reorg-text-fold-mark/, /wz-type-add(go|lookup)/, /\.wz-cascade-row > button(\.wz-fullscreen-toggle)?( \||$)/];
const extra = [];
const fable = [];
// Fable's read of the first frames (Dec 22, 5:32 pm): names take the row's size and no row's second line is larger than its name; Arbor's plain small words take 11 -> 13, not its small-capitals label row;
// a door's name keeps what it was; "Save as Preset" is small; hints and the ink stepper breathe; New Swatch and Import take the row's size; the margin words take the button's
const FABLE = `(() => { const vis = (e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(e).visibility !== 'hidden'; };
  const all = (s) => [...document.querySelectorAll(s)].filter(vis); const fs = (e) => parseFloat(getComputedStyle(e).fontSize);
  const NAMES = '.reorg-parts-name, .wz-reorg-row-name, .wz-reorg-list-title, .wz-door-word, .wz-mine-name, .wz-door-pick-name, .wz-pageacts-name';
  const pairs = []; for (const s of all('.reorg-parts-words, .reorg-parts-num, .wz-reorg-row-meta, .wz-door-hint, .wz-mine-kind, .wz-door-pick-size')) { let a = s.parentElement, n = null; for (let i = 0; a && i < 3 && !n; a = a.parentElement, i += 1) n = [...a.querySelectorAll(NAMES)].find(vis); if (n && fs(s) > fs(n) + 0.1) pairs.push([s.textContent.trim().slice(0, 20), fs(s), fs(n)]); }
  const list = (s) => [...new Set(all(s).map(fs))];
  const small = all('.reorg-parts-words, .wz-reorg-row-meta, .wz-reorg-recent-sort > button, .wz-notes-newest, .wz-sections-sort, .wz-reorg-box-settings-title, .wz-reorg-box-settings-for, .wz-type-num-unit').map((e) => [e.textContent.trim().slice(0, 16), fs(e)]);
  const hint = all('.wz-door-hint').map((e) => Math.round(parseFloat(getComputedStyle(e).lineHeight) / fs(e) * 100) / 100);
  const v = all('.wz-ink-size-value')[0]; let gap = null; if (v) { const r = v.getBoundingClientRect(); const row = v.parentElement; const d = row.querySelector('.wz-ink-size-down'), u = row.querySelector('.wz-ink-size-up'); if (d && u) gap = [Math.round((r.left - d.getBoundingClientRect().right) * 10) / 10, Math.round((u.getBoundingClientRect().left - r.right) * 10) / 10]; }
  return { pairs, names: list('.reorg-parts-name, .wz-reorg-row-name, .wz-reorg-list-title'), small, door: all('.wz-door-word').filter((e) => !e.closest('.wz-bp')).map(fs), save: list('.wz-save-project'), hint: [...new Set(hint)], gap, swatch: list('[data-mine-add], [data-mine-bring]'), margin: list('.wz-page-setup-row .wz-page-setup-chip, .wz-page-setup-seg--wrap[aria-label] .wz-page-setup-chip') }; })()`;
const CENSUS = (floor) => `(() => { const out = {}; const note = (e, fs, text) => { const r = e.getBoundingClientRect(); if (!r.width || !r.height) return; const cs = getComputedStyle(e); if (cs.visibility === 'hidden' || cs.display === 'none' || +cs.opacity === 0) return;
  if (r.right <= 0 || r.bottom <= 0 || r.left >= innerWidth || r.top >= innerHeight) return; let z = 1; for (let a = e; a; a = a.parentElement) { const c = getComputedStyle(a); if (c.zoom && c.zoom !== '1' && c.zoom !== 'normal') z *= parseFloat(c.zoom) || 1; if (c.transform && c.transform !== 'none') { const m = new DOMMatrix(c.transform); z *= Math.hypot(m.a, m.b) || 1; } }
  const painted = Math.round(fs * z * 10) / 10; if (painted >= ${floor}) return; const cls = (typeof e.className === 'string' ? e.className : '').trim().split(/\\s+/).filter(Boolean).slice(0, 2).join('.'); const up = e.parentElement && typeof e.parentElement.className === 'string' ? e.parentElement.className.trim().split(/\\s+/)[0] : '';
  const key = (up ? '.' + up + ' > ' : '') + e.tagName.toLowerCase() + (cls ? '.' + cls : '') + ' | ' + fs + ' | ' + painted; out[key] = out[key] || { n: 0, text }; out[key].n += 1; };
  const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); let n; while ((n = w.nextNode())) { const t = n.nodeValue.trim(); if (!t) continue; const e = n.parentElement; if (!e || e.closest('script,style,.wz-letter-measure,.forward-only-editor')) continue; note(e, parseFloat(getComputedStyle(e).fontSize), t.slice(0, 28)); }
  for (const i of document.querySelectorAll('input:not([type=range]):not([type=checkbox]), textarea, select')) { const v = i.value || i.getAttribute('placeholder') || ''; if (v) note(i, parseFloat(getComputedStyle(i).fontSize), v.slice(0, 28)); }
  return out; })()`;
const WORDS = 'The morning light came in low across the table, and she began to write.';
const THEMES = ['plateau', 'machina', 'flux'];

try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    const click = async (sel, wait = 600) => { const hit = await ev(`(() => { const b = document.querySelector(${q(sel)}); if (b) b.click(); return !!b; })()`); await sleep(wait); return hit; };
    for (const theme of THEMES) {
      for (const [W, H] of [[2560, 1250], [1366, 768]]) {
        const floor = Math.round((11 + 2 * (W - 1366) / 1194) * 10) / 10;
        await app.emulateDpr(1, W, H);
        await app.goto('/');
        await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-version','5'); null");
        await app.reload();
        await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && !!window.wrizoTheme", { label: 'seams', timeout: 30000 });
        await ev(`(() => { const Wn = window; Wn.wrizoTheme.set(${q(theme)}); const d = Wn.wrizoCreateDrawer('Fiction'); const m = Wn.wrizoCreateProject('The Mill'); Wn.wrizoSetProjectDrawer(m.id, d.id);
          Wn.wrizoCreateJournalPage({ id: 'w-ch1', text: 'Chapter 1 \\n${WORDS}', createdAt: '2026-04-01T00:00:00.000Z', source: 'page', origin: 'project', projectId: m.id, orderIndex: 0 });
          Wn.wrizoCreateJournalPage({ id: 'w-ch2', text: 'Chapter 2 \\n${WORDS}', createdAt: '2026-04-02T00:00:00.000Z', source: 'page', origin: 'project', projectId: m.id, orderIndex: 1 });
          localStorage.setItem('wrizo-mode-page-w-ch1', 'drafting'); Wn.wrizoFlushNow(); return true; })()`);
        const page = async () => { await ev("history.replaceState(null, '', '/?reorg=1&plans=1&notes=1#/page/w-ch1'); null"); await app.reload(); await app.waitFor("!document.querySelector('.wz-splash') && !!document.querySelector('.forward-only-editor')", { label: 'the page', timeout: 25000 }).catch(() => {}); await sleep(1500); };
        const read = async (screen) => { const got = await ev(CENSUS(floor)); for (const [k, v] of Object.entries(got || {})) rows.push([theme, W, screen, k, v.n, v.text]);
          const m = await ev(`(() => { const one = (s) => [...document.querySelectorAll(s)].find((x) => x.getBoundingClientRect().width > 0); const fs = (s) => { const e = one(s); return e ? parseFloat(getComputedStyle(e).fontSize) : null; };
            const chip = one('.wz-ink-chips .wz-ink-chip'); const foot = one('.reorg-part-foot'); let painted = null, k = null; if (foot) { k = parseFloat(getComputedStyle(foot).getPropertyValue('--wz-k')) || 1; painted = Math.round(parseFloat(getComputedStyle(foot).fontSize) * k * 10) / 10; }
            // SUCCESSOR (FIX; Fable, Dec 30: where a page ends is marked, and a Section's whole foot stands, only where she lays out: Revise and Publish), the old line verbatim:
            //> const fe = foot && foot.querySelector('.reorg-part-foot-end'); const end = fe ? Math.round(parseFloat(getComputedStyle(fe).fontSize) * k * 10) / 10 : null;
            const fe = foot && (foot.querySelector('.reorg-part-foot-end') || foot.querySelector('.reorg-part-foot-go')); const end = fe ? Math.round(parseFloat(getComputedStyle(fe).fontSize) * k * 10) / 10 : null;
            return { face: fs('.wz-type-face'), row: fs('.wz-type-row'), add: fs('.wz-type-addinput'), chip: chip ? Math.round(chip.getBoundingClientRect().width * 10) / 10 : null, foot: painted, end, k }; })()`);
          extra.push({ theme, W, screen, ...m });
          fable.push({ theme, W, screen, ...(await ev(FABLE)) });
          if (screen.startsWith('ink:')) console.log(`INFO ${theme} ${W} ${screen} ${JSON.stringify(m)} chips-groups ${await ev("document.querySelectorAll('.wz-ink-chips').length")} chips ${await ev("document.querySelectorAll('.wz-ink-chips [data-chip]').length")} rows ${await ev("JSON.stringify([...document.querySelectorAll('[data-ink-row]')].map((b) => b.getAttribute('data-ink-row') + ':' + b.getAttribute('aria-expanded')))")}`); };
        const front = async () => { if (await ev("document.querySelector('.wz-sliver-grip')?.parentElement?.getAttribute('data-open') !== 'true'")) await click('.wz-sliver-grip', 1200); };
        await page();
        // SUCCESSOR (VISUAL-B; Nick, Dec 30: the Text menu laid anew, and the top row is the modes'; L131). Page Settings stands under Settings: it is opened first, as she would. As it stood, verbatim:
        //> await front(); await menuAt(app, 'left', 'text', 700); await click('[data-text-fold="pagesetup"]', 700);
        await front(); await menuAt(app, 'left', 'text', 700); await click('[data-text-fold="settings"]', 500); await click('[data-text-fold="pagesetup"]', 700);
        await read('text+pagesetup');
        await click('.wz-type-face', 600); await click('.wz-type-add', 600);
        await read('text+fontlist');
        await page(); await front();
        const tabs = await ev("[...document.querySelectorAll('[id^=\"wz-sliver-tab-\"]')].map((t) => t.id)");
        for (const id of tabs) { if (id === 'wz-sliver-tab-text') continue; await click('#' + id, 700); if (id === 'wz-sliver-tab-ink') { for (const r of await ev("[...document.querySelectorAll('[data-ink-row]')].map((b) => b.getAttribute('data-ink-row'))")) { const up = await ev("document.querySelector('[data-ink-row][aria-expanded=\"true\"]')?.getAttribute('data-ink-row') || null"); if (up && up !== r) await click(`[data-ink-row="${up}"]`, 500);   /* one row shows at a time: back to all of them first */ if (await ev(`document.querySelector('[data-ink-row="${r}"]')?.getAttribute('aria-expanded') !== 'true'`)) await click(`[data-ink-row="${r}"]`, 500); await read('ink:' + r); } } for (const f of await ev("[...document.querySelectorAll('.wz-sliver [data-text-fold][aria-expanded=\"false\"], .wz-sliver [aria-expanded=\"false\"][data-fold]')].slice(0, 6).map((b, i) => { b.setAttribute('data-census-fold', i); return i; })")) await click(`[data-census-fold="${f}"]`, 400); await read('front:' + id.replace('wz-sliver-tab-', '')); }
        await page(); if (await ev("!!document.querySelector('.wz-tutor-grip')")) { await click('.wz-tutor-grip', 900); await read('back'); }
        await page();
        const cats = await ev("[...document.querySelectorAll('.wz-reorg-rail .wz-strip-item[data-category]')].map((b) => b.getAttribute('data-category'))");
        for (const c of cats) { await page(); await click(`.wz-reorg-rail .wz-strip-item[data-category="${c}"]`, 900); await read('rail:' + c); }
        await ev("history.replaceState(null, '', '/?reorg=1&plans=1&notes=1#/notes'); null"); await app.reload(); await sleep(2500); await read('notes-home');
        // (the Plan tab's preset tiles keep Fable's type scale, !important: the one exception named by its screen too)
        // SUPERSEDED (VISUAL-B, Dec 23: Flux's page number stands in its foot's one readout line, at the word count's size (flux-dec2-foot SIZE); it stays excepted there, in Flux alone). The line as it stood, verbatim:
        //> const under = rows.filter((r) => r[0] === theme && r[1] === W && !EXCEPT.some((re) => re.test(r[3].split(' | ')[0])) && !(r[2] === 'rail:plan' && /wz-door-word/.test(r[3])));
        const under = rows.filter((r) => r[0] === theme && r[1] === W && !EXCEPT.some((re) => re.test(r[3].split(' | ')[0])) && !(theme === 'flux' && /wz-pagecount/.test(r[3].split(' | ')[0])) && !(r[2] === 'rail:plan' && /wz-door-word/.test(r[3])));
        ok(`F [${theme} ${W}] no word under the floor but the named exceptions`, under.length === 0, under.map((r) => `${r[2]} ${r[3]} "${r[5]}"`).slice(0, 14));
        const mine = extra.filter((x) => x.theme === theme && x.W === W);
        const fontRead = mine.find((x) => x.screen === 'text+fontlist') || {};
        ok(`R [${theme} ${W}] the font rows and the Add box draw at the Font box's words`, fontRead.face !== null && fontRead.row === fontRead.face && fontRead.add === fontRead.face, fontRead);
        const chips = mine.map((x) => x.chip).filter((v) => v !== null);
        ok(`C [${theme} ${W}] the swatch chips reach the smallest press`, chips.length > 0 && chips.every((v) => v >= (W === 2560 ? 28 : 24) - 0.1), chips);
        const f = fable.filter((x) => x.theme === theme && x.W === W);
        const wide = W === 2560, arbor = theme === 'plateau';
        const flat = (k) => [...new Set(f.flatMap((x) => x[k] ?? []))];
        const pairs = f.flatMap((x) => x.pairs.map((p) => [x.screen, ...p]));
        ok(`N1 [${theme} ${W}] on no row is the second line larger than the name`, pairs.length === 0, pairs.slice(0, 8));
        const names = flat('names'), rowSize = wide ? (arbor ? 16 : 15) : 13;
        ok(`N2 [${theme} ${W}] a row's name takes the row's size (${rowSize})`, names.length > 0 && names.every((v) => Math.abs(v - rowSize) <= 0.1), names);
        // SUCCESSOR (Fable, Dec 25, 12:31: "Newest" wears the capitals' size, so it is not one of the plain small words; it is 13 or under).
        //> if (arbor) { const big = f.flatMap((x) => x.small).filter(([, v]) => v > (wide ? 13 : 11) + 0.1); ok(`A [${theme} ${W}] Arbor's plain small words are ${wide ? 13 : 11}`, big.length === 0, [...new Set(big.map((b) => `${b[0]} ${b[1]}`))].slice(0, 8)); }
        if (arbor) { const big = f.flatMap((x) => x.small).filter(([w, v]) => v > (wide || /^Newest/.test(w) ? 13 : 11) + 0.1); ok(`A [${theme} ${W}] Arbor's plain small words are ${wide ? 13 : 11}`, big.length === 0, [...new Set(big.map((b) => `${b[0]} ${b[1]}`))].slice(0, 8)); }
        const doors = flat('door'), least = theme === 'flux' ? 13 : 14;
        //> ok(`D [${theme} ${W}] a door's name is no smaller than it was (${least})`, doors.length > 0 && doors.every((v) => v >= least - 0.1), doors);
        // PARKED (FIX, Dec 25; the menu review's piece E: the six door cards are gone with the old Pages pop-out, + New opens the one window): D above and H below have no subject.
        const saves = flat('save');
        ok(`P [${theme} ${W}] "Save as Preset" is a small button (${wide ? 13 : 11})`, saves.every((v) => Math.abs(v - (wide ? 13 : 11)) <= 0.1), saves);
        const hints = flat('hint');
        //> ok(`H [${theme} ${W}] a door's hint breathes (line 1.3)`, hints.length > 0 && hints.every((v) => v >= 1.28), hints);
        const gaps = f.map((x) => x.gap).filter(Boolean);
        ok(`G [${theme} ${W}] the ink stepper's number stands 6 px from - and +`, gaps.length > 0 && gaps.every((g) => g[0] >= 5.5 && g[1] >= 5.5), gaps.slice(0, 3));
        const sw = flat('swatch'), swSize = wide ? (arbor ? 16 : 15) : 12;
        ok(`W [${theme} ${W}] New Swatch and Import Swatches take the row's size (${swSize})`, sw.length > 0 && sw.every((v) => Math.abs(v - swSize) <= 0.1), sw);
        const mg = flat('margin');
        ok(`M [${theme} ${W}] the margin words take the button's size`, mg.length > 0 && mg.every((v) => (wide ? Math.abs(v - (arbor ? 16 : 15)) <= 0.1 : v >= (arbor ? 13 : 12) - 0.1)), mg);
        const feet = mine.filter((x) => x.foot !== null);
        // 15 px at 2560; at 1366 as before, 11 px x the page's own zoom (it keeps what it was there)
        //> ok(`S [${theme} ${W}] a Section's foot paints ${W === 2560 ? '15 px' : '11 px x the page zoom, as before'}`, feet.length > 0 && feet.every((x) => Math.abs(x.foot - (W === 2560 ? 15 : 11 * x.k)) <= 0.6 && x.end !== null && Math.abs(x.end - x.foot) <= 0.6), feet.slice(0, 3).map((x) => [x.foot, x.end, x.k]));
        // SUPERSEDED (FIX, Dec 25; Fable, 6:59 am: floor 11): where the page gives way for a menu its foot still paints 11 px at 1366, never less.
        ok(`S2 [${theme} ${W}] a Section's foot paints ${W === 2560 ? '15 px' : '11 px x the page zoom, never under 11'}`, feet.length > 0 && feet.every((x) => Math.abs(x.foot - (W === 2560 ? 15 : 11 * Math.max(1, x.k))) <= 0.6 && x.end !== null && Math.abs(x.end - x.foot) <= 0.6), feet.map((x) => [x.screen, x.foot, x.end, x.k]));
      }
    }
  });
} catch (e) {
  count += 1; fails += 1; console.log('HARNESS ERROR: ' + String(e && e.stack || e).slice(0, 1200));
}
const OUT = path.join(process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite') : os.tmpdir(), 's4b-floor');
fs.mkdirSync(OUT, { recursive: true });
fs.writeFileSync(path.join(OUT, 'census.tsv'), ['theme\twidth\tscreen\tselector | font | painted\tcount\tsample', ...rows.map((r) => r.join('\t'))].join('\n') + '\n');
console.log(`ROWS ${rows.length}`);
console.log(fails ? `SIZE-S4B-DEC22 VERIFY: FAIL - ${fails}/${count}` : `SIZE-S4B-DEC22 VERIFY: PASS (${count} checks)`);
process.exit(fails ? 1 : 0);
