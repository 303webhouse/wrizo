// BUG #83 - ARBOR'S COUNT-ROW LABEL (Fable's GO, Nov 11, 8:00 pm; the Wrizors named the colour). The label under the page ("0 words", .mode-pmeta's own text) drew --text-low #80766A on
// live Arbor: 3.82:1 against the desk under the page, under the 4.5:1 text floor. Arbor now draws it #9C9081 (5.46:1 on #201B17, 5.39:1 on #221C17); the token is untouched.
//   ROW-COLOUR  the label's computed colour is #9C9081 on live Arbor, in both Page tones (source-free)
//   ROW-PIXELS  read from the DRAWN pixels of the label's own box (a 2x screenshot clipped to it): the desk it sits on (the box's commonest colour), the glyph's fullest pixel (the one
//               farthest from the desk) = #9C9081 within 12 a channel, and the computed colour stands 4.5:1 or better against the drawn desk
//               PARKED Nov 11 (the desk is grained: its commonest colour covered 10% of the box) -> ROW-PIXELS-B: the desk = the median of a ring just outside the label's box, proven flat
//               (90%+ within 12 a channel); the glyph and contrast halves unchanged. MUT-ROW-OLD / MUT-ROW-LAW parked with it -> MUT-ROW-OLD-B / MUT-ROW-LAW-B on the new reader
//   ROW-LIVE    the fixture is the live Arbor build: theme plateau, no ?arbor2 flag, the Page tone as asked, the label is the page's count row (framed or not, printed)
//   ROW-SCOPE   the colour sits under [data-theme='plateau'] only: Flux and Machina still draw their own --text-low there (a probe row read live), and the source has one such rule, scoped
//   MUT-ROW-OLD the OLD colour (#80766A, forced) turns the colour and the pixel readers RED in both tones        MUT-ROW-LAW the readers go RED on synthetic bad values
// Run: node scripts/harness/bug83-count-row.mjs   (from apps/desktop; a box turn or Actions: it drives a browser)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { withHarness } from '../runtime-verify.mjs';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const HERE = path.dirname(fileURLToPath(import.meta.url));
const TARGET = '#9C9081', OLD = '#80766A';
const LABEL = '.mode-pmeta > span:first-child';
const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail });
const reads = {};
const scope = {};
const fresh = async (app, theme, tone) => {
  await app.goto('/');
  await app.evalJs(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','4'); localStorage.setItem('wrizo-theme',${JSON.stringify(theme)}); localStorage.setItem('wrizo-theme-prefs', JSON.stringify({ voice: 'serif', page: ${JSON.stringify(tone)}, fade: 'on' }));`);
  await app.reload();
  await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'Desk', timeout: 15000 });
  await app.waitFor("!document.querySelector('.wz-splash')", { label: 'splash', timeout: 15000 }).catch(() => {});
};
await withHarness(async (app) => {
  for (const tone of ['dark', 'light']) {
    await app.emulateDpr(2, 1366, 900);
    await fresh(app, 'plateau', tone);
    const id = `b83-page-${tone}`;
    await app.evalJs(`window.wrizoCreateJournalPage(${JSON.stringify({ id, text: 'kettle', createdAt: new Date().toISOString(), origin: 'journal', source: 'page' })})`);
    await sleep(450);
    await app.evalJs(`location.hash = '#/page/${id}'`);
    await app.waitFor(`!!document.querySelector(${JSON.stringify(LABEL)})`, { label: 'count row', timeout: 12000 });
    await sleep(1200);
    // the box: 'span' = the whole label (today's reader); 'words' = the word count's own text node only (ROW-*-C, Nov 20: the label now carries " · " and the
    // page count after the words, in the count's own colour by design, so the whole span is no longer one colour)
    const read = async (label, box = 'span') => {
      const info = await app.evalJs(`(() => { const s = document.querySelector(${JSON.stringify(LABEL)}); if (!s) return null; const tn = [...(s.querySelector('[data-session-door]') ?? s).childNodes].find((n) => n.nodeType === 3 && n.textContent.trim());   // (FIX, Dec 25: the count is a door to the Session now, so its words stand in one span inside the label; the old reader took the label's own text node)
        const rg = ${JSON.stringify(box)} === 'words' && tn ? (() => { const g = document.createRange(); g.selectNodeContents(tn); return g; })() : null; const r = (rg || s).getBoundingClientRect(); const root = document.documentElement;
        return { framed: !!s.closest('.desk-frame-instrument'), text: s.textContent, words: tn ? tn.textContent : null, box: ${JSON.stringify(box)}, color: getComputedStyle(s).color, l: r.left, t: r.top, w: r.width, h: r.height, theme: root.getAttribute('data-theme'), tone: root.getAttribute('data-page'), arbor2: root.hasAttribute('data-arbor2'), search: location.search }; })()`);
      if (!info || !(info.w > 4 && info.h > 4)) { reads[`${tone}-${label}${box === 'words' ? '-w' : ''}`] = { error: 'no label box', info }; return; }
      const clip = { x: Math.max(0, Math.floor(info.l) - 3), y: Math.max(0, Math.floor(info.t) - 3), width: Math.ceil(info.w) + 6, height: Math.ceil(info.h) + 6, scale: 1 };
      const data = (await app.cdp('Page.captureScreenshot', { format: 'png', clip })).data;
      const px = await app.evalJs(`(async () => { const img = new Image(); img.src = 'data:image/png;base64,${data}'; await img.decode(); const c = document.createElement('canvas'); c.width = img.naturalWidth; c.height = img.naturalHeight; const x = c.getContext('2d'); x.drawImage(img, 0, 0); const D = x.getImageData(0, 0, c.width, c.height).data;
        const lin = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; const lum = (p) => 0.2126 * lin(p[0]) + 0.7152 * lin(p[1]) + 0.0722 * lin(p[2]); const cr = (p, q) => (Math.max(lum(p), lum(q)) + 0.05) / (Math.min(lum(p), lum(q)) + 0.05);
        // the desk = the box's commonest colour (the glyphs are sparse in their own box); the glyph's fullest pixel = the one farthest in contrast from the desk (at 2x a stem is 2 px wide, so it is fully covered)
        const count = new Map(); for (let i = 0; i < D.length; i += 4) { const k = D[i] + ',' + D[i + 1] + ',' + D[i + 2]; count.set(k, (count.get(k) || 0) + 1); }
        const deskKey = [...count.entries()].sort((a, b) => b[1] - a[1])[0][0]; const desk = deskKey.split(',').map(Number);
        let peak = desk, best = 1; for (let i = 0; i < D.length; i += 4) { const p = [D[i], D[i + 1], D[i + 2]]; const k = cr(p, desk); if (k > best) { best = k; peak = p; } }
        const m = /(\\d+(?:\\.\\d+)?),\\s*(\\d+(?:\\.\\d+)?),\\s*(\\d+(?:\\.\\d+)?)/.exec(${JSON.stringify(info.color)}); const comp = m ? [+m[1], +m[2], +m[3]] : null;
        // ROW-PIXELS-B's desk (Actions run 43154584284: the desk under the row is grained, so its commonest exact colour covered only 10% of the box): the per-channel MEDIAN of a ring, the clip's
        // outer 2 CSS px, which lies outside the label's own box (the clip is that box plus 3 px); the ring is proven to be desk by its flatness (the share of it within 12 a channel of the median)
        const W = c.width, H = c.height, sc = W / ${clip.width}, edge = Math.max(1, Math.round(2 * sc)); const ring = [];
        for (let yy = 0; yy < H; yy += 1) for (let xx = 0; xx < W; xx += 1) if (xx < edge || yy < edge || xx >= W - edge || yy >= H - edge) { const i = (yy * W + xx) * 4; ring.push([D[i], D[i + 1], D[i + 2]]); }
        const med = (k) => { const v = ring.map((p) => p[k]).sort((a, b) => a - b); return v[Math.floor(v.length / 2)]; }; const desk2 = [med(0), med(1), med(2)];
        const ringFlat = ring.filter((p) => p.every((v, k) => Math.abs(v - desk2[k]) <= 12)).length / ring.length;   // 12: the grain's own spread; a glyph pixel sits 100+ away
        let peak2 = desk2, best2 = 1; for (let i = 0; i < D.length; i += 4) { const p = [D[i], D[i + 1], D[i + 2]]; const k = cr(p, desk2); if (k > best2) { best2 = k; peak2 = p; } }
        return { w: c.width, h: c.height, desk, deskShare: +(count.get(deskKey) / (D.length / 4)).toFixed(2), peak, peakContrast: +best.toFixed(2), computedContrast: comp ? +cr(comp, desk).toFixed(2) : null,
          desk2, ringN: ring.length, ringFlat: +ringFlat.toFixed(2), peak2, peakContrast2: +best2.toFixed(2), computedContrast2: comp ? +cr(comp, desk2).toFixed(2) : null }; })()`);
      reads[`${tone}-${label}${box === 'words' ? '-w' : ''}`] = { ...info, px };
    };
    await read('now');
    await read('now', 'words');
    // the OLD colour as a mutant: --text-low #80766A, forced over the fix
    await app.evalJs(`(() => { const s = document.createElement('style'); s.id = 'mut-old'; s.textContent = ':root .mode-pmeta{ color:${OLD} !important; }'; document.head.appendChild(s); })()`);
    await sleep(200); await read('old'); await read('old', 'words');
    await app.evalJs("document.getElementById('mut-old').remove()"); await sleep(150);
  }
  // ROW-SCOPE live: under Flux and Machina a probe row (the same classes, in the body) still draws that theme's own --text-low, never the Arbor colour
  for (const theme of ['flux', 'machina']) {
    await app.emulateDpr(1, 1366, 900);
    await fresh(app, theme, 'dark');
    scope[theme] = await app.evalJs(`(() => { const d = document.createElement('div'); d.className = 'mode-pmeta'; d.innerHTML = '<span>0 words</span>'; document.body.appendChild(d); const c = getComputedStyle(d.firstChild).color;
      const t = document.createElement('div'); t.style.color = 'var(--text-low)'; document.body.appendChild(t); const tl = getComputedStyle(t).color; d.remove(); t.remove(); return { theme: document.documentElement.getAttribute('data-theme'), color: c, textLow: tl }; })()`);
  }
}).catch((e) => { ok('the run reached its end', false, String((e && e.stack) || e).split('\n').slice(0, 3).join(' | ')); });

// ---- the checks ------------------------------------------------------------------------------------------------------------------------------------------------------------------------
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const nums = (s) => (/(\d+(?:\.\d+)?),\s*(\d+(?:\.\d+)?),\s*(\d+(?:\.\d+)?)/.exec(s || '') || []).slice(1).map(Number);
const near = (a, b, tol) => !!a && !!b && a.length === 3 && b.length === 3 && a.every((v, i) => Math.abs(v - b[i]) <= tol);
const colourOk = (r) => !!r && !!r.color && near(nums(r.color), rgb(TARGET), 1);
const pixelsOk = (r) => !!r && !!r.px && near(r.px.peak, rgb(TARGET), 12) && r.px.computedContrast >= 4.5 && r.px.deskShare >= 0.25;
// ROW-PIXELS-B's reader: the desk is the ring's median and must be flat (90% of the ring within 12 a channel), the glyph's fullest pixel #9C9081 within 12, the computed colour 4.5:1+ on that desk
const pixelsOk2 = (r) => !!r && !!r.px && near(r.px.peak2, rgb(TARGET), 12) && r.px.computedContrast2 >= 4.5 && r.px.ringFlat >= 0.9 && r.px.ringN > 0;
const TONES = ['dark', 'light'];
const cell = (t, s = 'now') => reads[`${t}-${s}`];
const show = (t, s = 'now') => { const r = cell(t, s); return r && r.px ? `${t}${s === 'now' ? '' : ' ' + s}: "${r.text}" ${r.color} drew rgb(${r.px.peak}) on desk rgb(${r.px.desk}) = ${r.px.computedContrast}:1 (peak ${r.px.peakContrast}:1)` : `${t} ${s}: no reading`; };
const show2 = (t, s = 'now') => { const r = cell(t, s); return r && r.px ? `${t}${s === 'now' ? '' : ' ' + s}: drew rgb(${r.px.peak2}) on ring desk rgb(${r.px.desk2}) (ring ${r.px.ringN} px, ${Math.round(100 * r.px.ringFlat)}% flat) = ${r.px.computedContrast2}:1 (peak ${r.px.peakContrast2}:1)` : `${t} ${s}: no reading`; };
console.log('ROW-B readings: ' + TONES.map((t) => show2(t)).join(' | '));
console.log('ROW-B mutant (old colour): ' + TONES.map((t) => show2(t, 'old')).join(' | '));
console.log('ROW readings: ' + TONES.map((t) => show(t)).join(' | '));
console.log('ROW mutant (old colour): ' + TONES.map((t) => show(t, 'old')).join(' | '));
console.log('ROW scope: ' + JSON.stringify(scope));
for (const t of TONES) {
  ok(`ROW-COLOUR ${t}: the count-row label's computed colour is ${TARGET}`, colourOk(cell(t)), JSON.stringify(cell(t) && { color: cell(t).color, text: cell(t).text }));
  // PARKED (SUPERSEDED by ROW-PIXELS-B, Nov 11): an instrument fault, not the colour. Actions run 43154584284 (b3997146) drew the glyph rgb(160,146,127) (#9C9081 within 4) at 5.45:1, but the desk
  // under the row is grained: its commonest exact colour covered 10% of the box, under this reader's 25% premise, so it went red on a sound page. Kept verbatim:
  // ok(`ROW-PIXELS ${t}: read from the drawn pixels of its own box, the glyph drew ${TARGET} (within 12 a channel) and stands 4.5:1 or better on the drawn desk (printed: ${cell(t) && cell(t).px ? cell(t).px.computedContrast + ':1' : 'n/a'})`, pixelsOk(cell(t)), JSON.stringify(cell(t)));
  // PARKED (SUPERSEDED by ROW-PIXELS-C, Nov 20 - NICK RULED via Fable, 3:15 pm: the count row reads "p. 1 of 1" in every theme). Train C's pair 44818849039
  // (5e820dbb): the dark leg's fullest pixel was the PAGE COUNT's (rgb(187,171,140), its own #B9AA8C by design), not the words', because this reader boxes the
  // whole label span, which now carries " · p. 1 of 1" after the words. The colour is sound (computed 5.98:1); the one-colour premise of the box is not. Verbatim:
  // ok(`ROW-PIXELS-B ${t}: read from the drawn pixels, the desk around the label (the ring's median, 90%+ of it within 12 a channel) and the glyph drew ${TARGET} (within 12 a channel), the label 4.5:1 or better on that desk (printed: ${cell(t) && cell(t).px ? cell(t).px.computedContrast2 + ':1' : 'n/a'})`, pixelsOk2(cell(t)), JSON.stringify(cell(t)));
  ok(`ROW-PIXELS-C ${t}: read from the drawn pixels of the WORD COUNT's own box ("${cell(t, 'now-w') ? cell(t, 'now-w').words : '?'}"), the ring desk flat and the glyph drew ${TARGET} (within 12 a channel), 4.5:1 or better on that desk (printed: ${cell(t, 'now-w') && cell(t, 'now-w').px ? cell(t, 'now-w').px.computedContrast2 + ':1' : 'n/a'})`,
    !!cell(t, 'now-w') && cell(t, 'now-w').box === 'words' && /^\d+ words?$/.test((cell(t, 'now-w').words || '').trim()) && pixelsOk2(cell(t, 'now-w')), JSON.stringify(cell(t, 'now-w')));
}
// PARKED 2026-11-16 (SUPERSEDED - FABLE RULED, Nov 15, 10:40 pm: the redesign is on by default and the harness pins today's Arbor with ?arbor2=0
// for a file that doesn't ask for the redesign; ?arbor2=0 IS the live Arbor build this premise means, so "no ?arbor2 flag" read literally is
// falsified by the pin - Actions 43811706392: arbor2 false, the label right, only the query read). Original, verbatim:
// ok('ROW-LIVE the fixture was the live Arbor build: theme plateau, no ?arbor2 flag, the Page tone as asked, the label is the count row ("<n> word(s)")', TONES.every((t) => { const r = cell(t); return r && r.theme === 'plateau' && r.arbor2 === false && !/arbor2/.test(r.search || '') && r.tone === t && /^\d+ words?$/.test((r.text || '').trim()); }), JSON.stringify(TONES.map((t) => cell(t) && { theme: cell(t).theme, tone: cell(t).tone, arbor2: cell(t).arbor2, text: cell(t).text, framed: cell(t).framed })));
// SUCCESSOR ROW-LIVE-B: the same premise, the pin's ?arbor2=0 allowed (any other arbor2 value still fails it; data-arbor2 must still be absent)
// PARKED (SUPERSEDED by ROW-LIVE-C, Nov 20 - NICK RULED via Fable, 3:15 pm: the count row reads "p. 1 of 1" in every theme): the label is no longer "<n> word(s)"
// alone but "<n> word(s) · p. N of M" (pair 44818849039: "1 word · p. 1 of 1"). Verbatim:
// ok('ROW-LIVE-B the fixture was today\'s Arbor build: theme plateau, the redesign off (no ?arbor2 flag, or the harness\'s pin ?arbor2=0), the Page tone as asked, the label is the count row ("<n> word(s)")', TONES.every((t) => { const r = cell(t); return r && r.theme === 'plateau' && r.arbor2 === false && !/arbor2=(?!0\b)/.test(r.search || '') && r.tone === t && /^\d+ words?$/.test((r.text || '').trim()); }), JSON.stringify(TONES.map((t) => cell(t) && { theme: cell(t).theme, tone: cell(t).tone, arbor2: cell(t).arbor2, text: cell(t).text, framed: cell(t).framed })));
// SUCCESSOR ROW-LIVE-C: the same premise; the label is the word count, " · ", then Arbor's page count ("p. N of M"), and its word-count text node alone is "<n> word(s)"
const liveC = (r, t) => !!r && r.theme === 'plateau' && r.arbor2 === false && !/arbor2=(?!0\b)/.test(r.search || '') && r.tone === t && /^\d+ words? · p\. \d+ of \d+$/.test((r.text || '').trim()) && /^\d+ words?$/.test((r.words || '').trim());
ok('ROW-LIVE-C the fixture was today\'s Arbor build: theme plateau, the redesign off (no ?arbor2 flag, or the pin ?arbor2=0), the Page tone as asked, the label is the count row ("<n> word(s) · p. N of M")', TONES.every((t) => liveC(cell(t, 'now-w'), t)), JSON.stringify(TONES.map((t) => cell(t, 'now-w') && { theme: cell(t, 'now-w').theme, tone: cell(t, 'now-w').tone, arbor2: cell(t, 'now-w').arbor2, text: cell(t, 'now-w').text, words: cell(t, 'now-w').words })));
const CSS = fs.readFileSync(path.join(HERE, '..', '..', 'src', 'styles', '12-studio-chrome.css'), 'utf8');
const rules = CSS.split('\n').filter((l) => /\.mode-pmeta\b/.test(l) && /9C9081/i.test(l));
ok(`ROW-SCOPE the colour lives under [data-theme='plateau'] only: ${rules.length} rule, scoped; Flux and Machina draw their own --text-low there`, rules.length === 1 && /^:root\[data-theme='plateau'\] \.mode-pmeta\{/.test(rules[0].trim())
  && ['flux', 'machina'].every((th) => { const s = scope[th]; return s && s.theme === th && s.color === s.textLow && !near(nums(s.color), rgb(TARGET), 1); }), JSON.stringify({ rules: rules.map((l) => l.slice(0, 70)), scope }));
// PARKED (SUPERSEDED by MUT-ROW-OLD-B and MUT-ROW-LAW-B, Nov 11): they proved the PARKED pixel reader, whose red on the old colour was partly its own desk premise (deskShare 0.1 on every read). Kept verbatim:
// ok(`MUT-ROW-OLD the colour and pixel readers go RED on the OLD colour (${OLD}, forced) in both tones`, TONES.every((t) => { const r = cell(t, 'old'); return r && r.px && !colourOk(r) && !pixelsOk(r); }), JSON.stringify(TONES.map((t) => show(t, 'old'))));
// ok('MUT-ROW-LAW the readers go RED on synthetic bad values: a glyph under 4.5:1, a wrong colour, a box that is not mostly desk; and GREEN on the good one',
//   !pixelsOk({ px: { peak: rgb(TARGET), computedContrast: 3.8, deskShare: 0.8 } }) && !pixelsOk({ px: { peak: rgb(OLD), computedContrast: 5.4, deskShare: 0.8 } }) && !pixelsOk({ px: { peak: rgb(TARGET), computedContrast: 5.4, deskShare: 0.1 } })
//   && !colourOk({ color: 'rgb(128, 118, 106)' }) && colourOk({ color: 'rgb(156, 144, 129)' }) && pixelsOk({ px: { peak: rgb(TARGET), computedContrast: 5.46, deskShare: 0.8 } }), '');
// the successors: the old colour forced must turn BOTH live readers red, and the ring desk must be flat on that read too (so the red is the colour's, never the desk premise's)
ok(`MUT-ROW-OLD-B the colour and pixel readers go RED on the OLD colour (${OLD}, forced) in both tones, on a desk the reader accepted (ring 90%+ flat)`, TONES.every((t) => { const r = cell(t, 'old'); return r && r.px && r.px.ringFlat >= 0.9 && !colourOk(r) && !pixelsOk2(r); }), JSON.stringify(TONES.map((t) => show2(t, 'old'))));
ok('MUT-ROW-LAW-B the readers go RED on synthetic bad values: a label under 4.5:1, a wrong glyph colour, a desk that is not flat, an empty ring; and GREEN on the good one',
  !pixelsOk2({ px: { peak2: rgb(TARGET), computedContrast2: 3.8, ringFlat: 0.95, ringN: 400 } }) && !pixelsOk2({ px: { peak2: rgb(OLD), computedContrast2: 5.4, ringFlat: 0.95, ringN: 400 } })
  && !pixelsOk2({ px: { peak2: rgb(TARGET), computedContrast2: 5.4, ringFlat: 0.6, ringN: 400 } }) && !pixelsOk2({ px: { peak2: rgb(TARGET), computedContrast2: 5.4, ringFlat: 1, ringN: 0 } })
  && !colourOk({ color: 'rgb(128, 118, 106)' }) && colourOk({ color: 'rgb(156, 144, 129)' }) && pixelsOk2({ px: { peak2: rgb(TARGET), computedContrast2: 5.46, ringFlat: 0.95, ringN: 400 } }), '');
// the successors' mutants: the old colour forced turns the WORDS' reader red in both tones (on a flat desk); ROW-LIVE-C's predicate goes red on a label
// with no page count, on Machina's and Flux's words for it, and on a page count that stands in for the word count; and green on the ruled one
ok(`MUT-ROW-OLD-C the words' pixel reader goes RED on the OLD colour (${OLD}, forced) in both tones, on a desk the reader accepted (ring 90%+ flat)`, TONES.every((t) => { const r = cell(t, 'old-w'); return r && r.px && r.box === 'words' && r.px.ringFlat >= 0.9 && !pixelsOk2(r); }), JSON.stringify(TONES.map((t) => show2(t, 'old-w'))));
{ const base = { theme: 'plateau', arbor2: false, search: '?arbor2=0', tone: 'dark', words: '1 word' };
  ok('MUT-ROW-LIVE-C ROW-LIVE-C\'s predicate goes RED on "1 word" (no page count), "1 word · page 1 of 1", "1 word · PG 1/1" and on words that are not a word count; GREEN on "1 word · p. 1 of 1"',
    !liveC({ ...base, text: '1 word' }, 'dark') && !liveC({ ...base, text: '1 word · page 1 of 1' }, 'dark') && !liveC({ ...base, text: '1 word · PG 1/1' }, 'dark')
      && !liveC({ ...base, text: '1 word · p. 1 of 1', words: 'p. 1 of 1' }, 'dark') && liveC({ ...base, text: '1 word · p. 1 of 1' }, 'dark'), ''); }
const failed = checks.filter((c) => !c.pass);
for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : '  -- ' + c.detail}`);
console.log(failed.length ? `\nBUG83-COUNT-ROW VERIFY: FAIL - ${failed.length}/${checks.length} failed` : `\nBUG83-COUNT-ROW VERIFY: PASS (${checks.length} checks)`);
process.exit(failed.length ? 1 : 0);
