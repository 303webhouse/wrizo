// LOOK ONLY, never joined (NOMAD, Dec 27): the rooms and windows the evening's walk never opened, in Nomad, each photographed and held to the redraw's rules (scripts/nomad-rules.mjs). One line a place: ROOM name | opened | what breaks a rule.
import fs from 'node:fs';
import path from 'node:path';
import { at, rooms } from './frames/nomad-land-frames.mjs';
import { menuAt } from './menu-at.mjs';
import people from './frames/people.mjs';
import { RULES } from './nomad-rules.mjs';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms)), J = JSON.stringify, FRAMES = path.join(process.env.RUNNER_TEMP || '.', 'suite', 'frames'); fs.mkdirSync(FRAMES, { recursive: true });
export async function walk(app, tone) {
  let n = 0; const ev = (js) => app.evalJs(js);
  const press = async (q, wait = 1200) => { const p = await ev(`(() => { for (const e of ${q.startsWith('[...') ? q : `document.querySelectorAll(${J(q)})`}) { e.scrollIntoView?.({ block: 'nearest' }); const r = e.getBoundingClientRect(); if (r.width < 3) continue; const x = r.left + r.width / 2, y = r.top + r.height / 2, h = document.elementFromPoint(x, y); if (h && (e.contains(h) || h.contains(e))) return [Math.round(x), Math.round(y)]; } return null; })()`); if (!p) return false; await app.mouseMove(p[0] - 16, p[1] + 9); await sleep(60); await app.mouseMove(...p); await sleep(110); await app.mouseDown(...p); await sleep(80); await app.mouseUp(...p); await sleep(wait); return true; };
  const said = (word, q = 'button, [role=menuitem], [role=tab]') => `[...document.querySelectorAll(${J(q)})].filter((e) => (e.getAttribute('aria-label') || e.title || e.textContent).replace(/\\s+/g, ' ').trim().startsWith(${J(word)}))`;
  const esc = async () => { for (const type of ['rawKeyDown', 'keyUp']) await app.cdp('Input.dispatchKeyEvent', { type, key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 }); await sleep(600); };
  const clean = () => ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','9'); localStorage.setItem('wrizo-nomad','1'); localStorage.setItem('wrizo-nomad-doors-named','1'); localStorage.setItem('wrizo-theme','nomad'); null");
  const see = async (name, did) => { n += 1; const id = `${tone}-${String(n).padStart(2, '0')}`; let r = null; try { r = await ev(RULES('body')); } catch (e) { r = { threw: String(e).slice(0, 120) }; } const p = await app.cdp('Page.captureScreenshot', { format: 'jpeg', quality: 84, clip: { x: 0, y: 0, width: 2560, height: 1250, scale: 0.7 } }); fs.writeFileSync(path.join(FRAMES, `room-${id}.jpg`), Buffer.from(p.data, 'base64')); console.log(`ROOM ${id} ${name} | ${did} | ${J(r?.bad ?? r).slice(0, 1500)}`); };
  const tryIt = async (name, fn) => { try { const did = await fn(); await app.mouseMove(1280, 4); await sleep(500); await see(name, did !== false); } catch (e) { console.log(`LOST ${name} ${String(e).slice(0, 220)}`); } };
  await app.emulateDpr(1, 2560, 1250);
  // 1. the Boards, the charts, the names, the World: every picture the tools know
  for (const [name, fn] of Object.entries(people)) await tryIt(name, async () => { await app.goto('/'); await clean(); await fn(app, { width: 2560, tone, theme: 'nomad' }); await sleep(900); const worn = await ev("document.documentElement.getAttribute('data-theme')"); return worn === 'nomad'; });
  // 2. the World's own three Boards, opened whole, and the Map's tools one after another
  await app.goto('/'); await clean(); await people['world-room'](app, { width: 2560, tone, theme: 'nomad' }).catch(() => {});
  for (const b of ['w-time', 'w-cast', 'w-map']) await tryIt(`the Board ${b}`, () => at(app, `#/page/${b}`, tone));
  const tools = (await ev("[...document.querySelectorAll('.wz-map-tools button, .wz-dice-mark, [data-map-tool]')].filter((e) => e.getClientRects().length).map((e) => (e.getAttribute('aria-label') || e.title || e.textContent).trim()).filter(Boolean)")) ?? []; console.log(`TOOLS of the Map: ${J(tools)}`);
  for (const t of [...new Set(tools)].slice(0, 9)) await tryIt(`the Map: ${t}`, async () => { await at(app, '#/page/w-map', tone); return press(said(t, 'button'), 1800); });
  // 3. a Board's views and what More holds
  await rooms(app); const words = async () => { await at(app, '#/page/zb', tone); await press(said('More')); return (await ev("[...document.querySelectorAll('.wz-view-menu button, .wz-view-menu [role=menuitem]')].map((e) => e.innerText.trim()).filter(Boolean)")) ?? []; }; const more = await words(); console.log(`MORE holds ${J(more)}`);
  for (const w of ['Storyboard', ...more]) await tryIt(`a Board: ${w}`, async () => { await at(app, '#/page/zb', tone); if (w !== 'Storyboard') await press(said('More')); return press(said(w), 2200); });
  // 4. her Page's rarer windows
  const page = async (mode = 'drafting') => { await ev(`localStorage.setItem('wrizo-mode-page-zp', '${mode}'); null`); await at(app, '#/page/zp', tone); };
  for (const [name, side, tab, steps] of [['Checks', 'right', 'tutor', ['Checks']], ['Where Did I Say That', 'right', 'tutor', ['Checks', 'Where Did I Say That']], ['the Continuity Check', 'right', 'tutor', ['Checks', 'Continuity']], ['Saved Copies', 'left', 'text', ['Saved Copies']], ['More Tools', 'left', 'text', ['More Tools']], ['Read aloud', 'right', 'tutor', ['Read']], ['What the AI Keeps', 'right', 'tutor', ['What the AI Keeps']]]) await tryIt(name, async () => { await page(); await menuAt(app, side, tab); let ok = true; for (const s of steps) ok = (await press(said(s), 1500)) && ok; return ok; });
  const inMore = await (async () => { await page(); await menuAt(app, 'left', 'text'); await press(said('More Tools'), 1200); return (await ev("[...document.querySelectorAll('.wz-sliver-panel button')].filter((e) => e.getClientRects().length).map((e) => (e.getAttribute('aria-label') || e.title || e.textContent).replace(/\\s+/g, ' ').trim()).filter(Boolean)")) ?? []; })(); console.log(`MORE TOOLS holds ${J(inMore)}`);
  for (const w of inMore.filter((x) => /^(Footnote|Insert|Index|Endnote|Track|Find|Special|Tag|List|Reference|Import Ref|Citation|Compare|Marks|Table of)/i.test(x)).slice(0, 10)) await tryIt(`More Tools: ${w}`, async () => { await page(); await menuAt(app, 'left', 'text'); await press(said('More Tools'), 1000); return press(said(w), 1700); });
  for (const w of ['Save as Preset', 'From My Sections', 'From a Preset']) await tryIt(`the Plan: ${w}`, async () => { await page(); await menuAt(app, 'right', 'plan'); return press(said(w), 1800); });
  await esc(); console.log(`ROOMS-LOOK done, ${n} pictures`);
}
