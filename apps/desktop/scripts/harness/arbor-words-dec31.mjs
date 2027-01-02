// ARBOR'S MENUS IN A SANS, IN TITLE CASE, ON THE SCREEN (Nick, Dec 31: "I don't like the all-caps font in Arbor for menus/headings. Let's go with a sans serif that will compliment the serif text on the page and for title case menu/settings options").
//   W1  nothing a writer reads stands in capitals by its style: every menu of a Page, a Board's, Settings, Themes, New, the Trash; what is capitals by its own form (a pin's two letters, the other looks' names on their tiles) aside
//   W2  the menus' words are in Arbor's sans; the words on her Page are in its serif
//   W3  the top row is short ("Sec 1/3", never "Section 1 of 3") and on one line, at his desk's width and at a small laptop's, and nothing in it is cut but a long name
// Run: node apps/desktop/scripts/harness/arbor-words-dec31.mjs   (after build:web; on a runner, or a box turn on this machine)
import { hand, sleep } from '../nomad-hand.mjs';
import fs from 'node:fs';
import { parse, splitTop } from '../nomad-reorg-css.mjs';

// SUCCESSOR (FIX, Jan 1: Nick, 1:32 pm: Arbor’s headings and writing modes stand in capitals, in the sans; menu lines stay in Title Case). What may: the selectors that styles/arbor-case.css sets in capitals (scripts/arbor-case.mjs writes it; arbor-case-unit-dec31 holds it).
const CAPS = parse(fs.readFileSync(new URL('../../src/styles/arbor-case.css', import.meta.url), 'utf8').replace(/\r\n?/g, '\n')).filter((r) => /text-transform\s*:\s*uppercase/.test(r.body)).flatMap((r) => splitTop(r.sel, ',')).map((s) => s.trim()).filter((s) => s && !s.includes('::'));

const READ = `(() => {
  const CAPS = ${JSON.stringify(CAPS)};
  const out = [], keep = 'script, style, .wz-theme-wm, [class*="wz-theme-wm-"], [class*="wz-theme-plate"], [data-theme-tile], .forward-only-editor, .ms-page, .wz-pin, [data-pin], [class*="pin-letters"], svg, kbd';
  const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let t = w.nextNode(); t; t = w.nextNode()) {
    const e = t.parentElement, words = t.data.trim(); if (!e || !/[a-z]{2}/i.test(words) || e.closest(keep)) continue;
    const r = e.getBoundingClientRect(); if (r.width < 3 || r.height < 3 || r.right < 0 || r.bottom < 0 || r.left > innerWidth || r.top > innerHeight) continue;
    const c = getComputedStyle(e); if (c.visibility !== 'visible' || Number(c.opacity) === 0) continue;
    out.push({ words: words.slice(0, 30), caps: c.textTransform === 'uppercase' || c.fontVariantCaps !== 'normal', font: c.fontFamily.split(',').map((f) => f.trim().replace(/"/g, '')).find((f) => f !== 'Arbor Signs'), head: CAPS.some((s) => { try { return !!e.closest(s); } catch { return false; } }), cls: String(e.className?.baseVal ?? e.className).slice(0, 40) });
  }
  return out;
})()`;
await hand('ARBOR-WORDS', 3, async (k) => {
  await k.window(2046, 1003, 1); await k.fresh();
  const set = await k.ev("(() => { const W = window, s = W.wrizoCreateProject('The Ninth Boat', 'creative'), d = W.wrizoCreateDrawer('The Salt Road'); W.wrizoSetProjectDrawer(s.id, d.id); for (const [i, n] of [[1, 'Low Water'], [2, 'The Second Count'], [3, 'A Door in the Wall']]) W.wrizoCreateJournalPage({ id: 'aw' + i, text: 'The water had been in the kitchen before it was in the street.', source: 'page', origin: 'project', projectId: s.id, createdAt: '2026-12-0' + i + 'T10:00:00.000Z' }); for (const [i, n] of [[1, 'Low Water'], [2, 'The Second Count'], [3, 'A Door in the Wall']]) W.wrizoPatchEntry('aw' + i, { pageSettings: { name: n } }); return s.id; })()");
  const seen = [], places = [], look = async (name) => { const r = await k.ev(READ); places.push([name, r.length]); for (const x of r) seen.push({ at: name, ...x }); };
  await k.go('aw1', { theme: 'plateau' });
  for (const m of ['text', 'ink', 'sections', 'names', 'notes', 'feedback', 'plan', 'export']) { await k.ev(`window.wrizoOpenMenuAt('${m}'); null`); await sleep(900); await look(m); await k.key('Escape', 'Escape', 27); }
  await k.go('zb', { theme: 'plateau' }); await look('a Board'); await k.press('[data-board-edge="bring"]', 900); await look('Import'); await k.press('[data-board-edge="preset"]', 1400); await look('presets'); await k.key('Escape', 'Escape', 27);
  for (const [name, hash] of [['Projects', '#/drawers'], ['the Trash', '#/trash'], ['her profile', '#/profile']]) { await k.ev(`location.hash = '${hash}'; null`); await sleep(1700); await look(name); }
  for (const name of ['Settings', 'Themes']) { const said = await k.ev(`(() => { const b = [...document.querySelectorAll('[class*="reorg-rail"] button, [class*="reorg-rail"] a')].find((e) => (e.getAttribute('aria-label') || e.title || e.textContent || '').trim().startsWith('${name}')); b?.click(); return !!b; })()`); await sleep(1500); await look(said ? name : `no ${name}`); await k.key('Escape', 'Escape', 27); }
  // SUCCESSOR (FIX, Jan 1: a heading and a writing mode have capitals, nothing else does). The old lines:
  //> const caps = seen.filter((x) => x.caps);
  //> k.ok('W1 nothing a writer reads stands in capitals by its style, in sixteen places', places.length === 16 && places.every(([, n]) => n >= 3) && caps.length === 0, { places, caps: [...new Map(caps.map((x) => [x.cls + x.words, x])).values()].slice(0, 14) });
  const caps = seen.filter((x) => x.caps && !x.head), modes = seen.filter((x) => /^desk-mode-tab/.test(x.cls));
  k.ok('W1 nothing a writer reads stands in capitals but a heading and a writing mode, and the modes do, in sixteen places', places.length === 16 && places.every(([, n]) => n >= 3) && caps.length === 0 && modes.length >= 2 && modes.every((x) => x.caps), { places, modes: modes.slice(0, 4).map((x) => [x.words, x.caps]), caps: [...new Map(caps.map((x) => [x.cls + x.words, x])).values()].slice(0, 14) });
  const menus = seen.filter((x) => ['text', 'ink', 'sections', 'names', 'notes', 'feedback', 'plan', 'export', 'Import', 'presets', 'Settings'].includes(x.at)), sans = menus.filter((x) => x.font === 'Arbor Sans').length;
  await k.go('aw1', { theme: 'plateau' }); const page = await k.ev("getComputedStyle(document.querySelector('.forward-only-editor')).fontFamily");
  const other = {}; for (const x of menus) if (x.font !== 'Arbor Sans') (other[x.font] ??= []).push(`${x.at}: ${x.words} .${x.cls}`);
  k.ok('W2 the menus\' words are in Arbor\'s sans, her Page\'s in its serif', menus.length > 80 && sans / menus.length > 0.9 && /^"?(Arbor|EB) Garamond/.test(page), { all: menus.length, sans, page, other: Object.fromEntries(Object.entries(other).map(([f, l]) => [f, [l.length, ...l.slice(0, 5)]])) });
  const rows = [];
  for (const [W, H] of [[2046, 1003], [1366, 625]]) {
    await k.window(W, H, 1); await k.go('aw1', { theme: 'plateau' }); await sleep(500);
    rows.push(await k.ev(`(() => { const top = document.querySelector('.reorg-top'); if (!top) return null; const r = top.getBoundingClientRect(), bits = [...top.querySelectorAll('button, a, span')].filter((e) => e.children.length === 0 && e.textContent.trim() && e.getBoundingClientRect().width > 2); return { W: ${W}, h: Math.round(r.height), says: top.innerText.replace(/\\s+/g, ' ').slice(0, 220), lines: new Set(bits.map((e) => Math.round((e.getBoundingClientRect().top + e.getBoundingClientRect().height / 2) / 14))).size, cut: bits.filter((e) => e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).overflow === 'hidden').map((e) => e.textContent.trim()) }; })()`));
  }
  k.ok('W3 the top row is short and on one line at both widths, and nothing in it is cut but a long name', rows.every((r) => r && /Sec 1\/3/.test(r.says) && !/Section \d+ of/.test(r.says) && r.lines <= 2 && r.cut.every((c) => /Salt|Ninth|Low/.test(c))), rows);
});
