// dash-skeleton-frames.mjs - frames AND guards for the owner dashboard's SKELETON (ops/dash-ui-skeleton, VISUAL-B, Fable's order of Dec 13, 2:45 am).
// Run on Actions only (no browser on the box):
//   gh workflow run frames.yml --ref ci/actions-harness -f ref=<branch-or-sha> -f themes=plateau -f widths=1366 -f tones=light,dark \
//     -f screens=dash-s0,dash-s1,dash-s2,dash-s3,dash-s4,dash-s5,dash-s6,dash-s7 -f screens_file=apps/desktop/scripts/frames/dash-skeleton-frames.mjs
// The frames job opens the built Wrizo app first (its driver needs a page); each screen here then REPLACES that page with the skeleton, bundled in memory
// (css, scripts and fonts inlined), so the skeleton is photographed exactly as its own index.html would draw it. Nothing in the app is touched or changed.
// Every screen also GUARDS (a failed guard fails the screen, which fails the job, and the log ends each screen with a verdict line):
//   - source guards on the whole folder: no network call, no cookie, no email, no address, no import, no package
//   - the ribbon, the theme, no sideways scroll, no tile spilling its edge
//   - the three Dec 13 corrections (S4's group named, S6 without "timed out" and "refused", the "N or more of M" reading)
//   - the guard's own negative control: the matcher is shown to go RED on a doctored sample before it is trusted on the real page
import { readFileSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../../ops/dash-ui-skeleton');
const walk = (d) => readdirSync(d).flatMap((n) => { const p = path.join(d, n); return statSync(p).isDirectory() ? walk(p) : [p]; });
const rel = (p) => path.relative(ROOT, p).split(path.sep).join('/');

// ---- the source guards (read the whole folder, both kinds of file) ----
const FORBIDDEN = [
  ['fetch(', /\bfetch\s*\(/], ['XMLHttpRequest', /XMLHttpRequest/], ['WebSocket', /WebSocket/], ['EventSource', /EventSource/], ['sendBeacon', /sendBeacon/],
  ['document.cookie', /document\.cookie/], ['an address (http)', /https?:\/\//i], ['an email', /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/],
  ['import / require', /(^|\n)\s*(import\s|.*\brequire\s*\()/], ['a package', /node_modules|@writer-studio|@fontsource/], ['a form post', /<form\b/i]
];
// the matcher, shown RED on a doctored sample first (the negative control), then trusted on the real folder
const scan = (text) => FORBIDDEN.filter(([, re]) => re.test(text)).map(([n]) => n);
function sourceGuards() {
  const doctored = ['fetch("x"); // hello a@b.co http://x', 'import y from "z"', '<form action="x">'].join('\n');
  const red = scan(doctored);
  if (red.length < 5) throw new Error('negative control: the scanner did not go red on a doctored sample (' + red.join(',') + ')');
  const bad = [];
  for (const f of walk(ROOT)) {
    if (!/\.(js|css|html|md)$/.test(f)) continue;
    if (rel(f) === 'README.md') continue; // the note may SAY what is forbidden
    for (const n of scan(readFileSync(f, 'utf8'))) bad.push(rel(f) + ': ' + n);
  }
  if (bad.length) throw new Error('source guards: ' + bad.join(' | '));
  const store = walk(ROOT).filter((f) => f.endsWith('.js') && /localStorage/.test(readFileSync(f, 'utf8'))).map(rel);
  if (store.join() !== 'lib/shell.js') throw new Error('source guards: storage is used outside lib/shell.js: ' + store.join(','));
  return { files: walk(ROOT).length, negativeControl: 'red x' + red.length };
}

// ---- bundle: one HTML string with the css, the scripts and the fonts inlined ----
function bundle() {
  const font = (u) => 'data:font/woff2;base64,' + readFileSync(path.join(ROOT, u)).toString('base64');
  let css = readFileSync(path.join(ROOT, 'style.css'), 'utf8').replace(/url\('(fonts\/[^']+)'\)/g, (m, u) => `url('${font(u)}')`);
  let html = readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  html = html.replace('<link rel="stylesheet" href="style.css">', () => '<style>' + css + '</style>');
  html = html.replace(/<script src="([^"]+)"><\/script>/g, (m, src) => '<script>' + readFileSync(path.join(ROOT, src), 'utf8') + '</script>');
  return html;
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function open(app, ctx, id) {
  const guards = sourceGuards();
  const html = bundle();
  await app.evalJs(`localStorage.setItem('wrizo-dash-theme', ${JSON.stringify(ctx.tone)}); history.replaceState(null, '', '/#/${id}');`);
  await app.evalJs(`(() => { document.open(); document.write(${JSON.stringify(html)}); document.close(); return true; })()`);
  await app.waitFor("!!document.querySelector('.ribbon') && !!window.DASH && [...document.fonts].filter((f) => f.status === 'loaded').length >= 3", { label: 'skeleton drawn, Plex loaded', timeout: 15000 });
  await sleep(250);
  return guards;
}

// what is true of every screen
async function common(app, ctx, id) {
  const r = await app.evalJs(`(() => {
    const t = document.body.innerText;
    const tiles = [...document.querySelectorAll('.tile')].map((e) => ({ over: e.scrollWidth - e.clientWidth, w: e.clientWidth }));
    const ico = document.querySelectorAll('svg.ic').length;
    return { theme: document.documentElement.getAttribute('data-theme'), screen: document.documentElement.getAttribute('data-screen'),
      ribbon: (document.querySelector('.ribbon') || {}).textContent || '', scrollW: document.documentElement.scrollWidth, innerW: innerWidth, scrollH: document.documentElement.scrollHeight,
      spill: tiles.filter((x) => x.over > 1).length, tiles: tiles.length, ico, text: t,
      font: getComputedStyle(document.body).fontFamily.slice(0, 30), plexLoaded: [...document.fonts].filter((f) => f.family.includes('IBM Plex Sans') && f.status === 'loaded').length,
      noNet: !performance.getEntriesByType('resource').some((e) => /^https?:/.test(e.name) && !e.name.startsWith(location.origin)) };
  })()`);
  const bad = [];
  if (r.theme !== ctx.tone) bad.push('theme ' + r.theme + ' != ' + ctx.tone);
  if (r.screen !== id) bad.push('screen ' + r.screen + ' != ' + id);
  if (!/made-up numbers/i.test(r.ribbon)) bad.push('no MADE-UP NUMBERS ribbon');
  if (r.scrollW > r.innerW) bad.push('sideways scroll ' + r.scrollW + ' > ' + r.innerW);
  if (r.spill) bad.push(r.spill + ' tile(s) spill their edge');
  if (r.plexLoaded < 2) bad.push('IBM Plex Sans did not load (' + r.plexLoaded + ' faces)');
  if (!r.noNet) bad.push('a request left the page');
  if (/@/.test(r.text)) bad.push('an @ is on screen (an email?)');
  if (id !== 's0' && r.ico < 6) bad.push('too few icons (' + r.ico + ')');
  return { r, bad };
}
const has = (text, s) => text.toLowerCase().includes(s.toLowerCase());

// per screen: what the Dec 13 order and the pictures say must be there (and what must not)
const SPECIFIC = {
  s0: (t, bad) => { for (const s of ['Sign In With Your Passkey', 'Use an authenticator code instead', 'Counts only']) if (!has(t, s)) bad.push('S0 lacks: ' + s); if (has(t, 'forgot') || has(t, 'sign up')) bad.push('S0 offers a sign-up or a forgot link'); },
  s1: (t, bad) => { for (const s of ['Accounts open', 'Joined', 'Asked to be deleted', 'Words written', 'under 5']) if (!has(t, s)) bad.push('S1 lacks: ' + s); },
  s2: (t, bad) => { if (!has(t, 'under 5') || !/8\s*of 14/.test(t) || !/6\s*of 14/.test(t)) bad.push('S2: the strict cells are not as drawn'); if (!has(t, 'Too soon to count')) bad.push('S2 lacks "Too soon to count"'); },
  s3: (t, bad) => { if (!has(t, '2 days or more')) bad.push('S3 lacks the folded part’s legend'); },
  s4: (t, bad) => { if (!has(t, 'Of the 22 who wrote')) bad.push('S4: "Themes this week" does not name its group ("Of the 22 who wrote")'); if (!has(t, 'none')) bad.push('S4 lacks "none"'); if (!has(t, 'Of the 18 writers in the Alpha record')) bad.push('S4 lacks its Doors group'); },
  s5: (t, bad) => { for (const s of ['Started the 100 words', 'Made an account']) if (!has(t, s)) bad.push('S5 lacks: ' + s); },
  s6: (t, bad) => { if (has(t, 'timed out')) bad.push('S6 still says "timed out"'); if (has(t, 'refused')) bad.push('S6 still says "refused"'); if (!has(t, 'stopped by a daily limit')) bad.push('S6 lacks "stopped by a daily limit"'); if (!/412/.test(t)) bad.push('S6: the daily counts do not add to 412'); },
  s7: (t, bad) => { for (const s of ['Find an account', 'Copies she sent', 'Staff actions on her account', 'Who looked at what here']) if (!has(t, s)) bad.push('S7 lacks: ' + s); }
};

// the floor's own reading (TRUST's rule + Fable's Dec 13 correction), asked of the page's own function
async function floorGuard(app) {
  const got = await app.evalJs(`JSON.stringify([[14,18,true],[11,18,true],[3,18,true],[0,18,true],[5,9,true],[8,14,true],[6,6,true],[5,5,false],[3,50,false]].map(([n,g,s]) => window.DASH.floor(n,g,s).text))`);
  const want = JSON.stringify(['14 or more of 18', '11', 'under 5', 'none', '5 or more of 9', '8', '6', '5', 'under 5']);
  // 14 of 18 leaves a rest of 4 (hidden), so it reads "14 or more of 18"; 5 of 9 leaves 4, so "5 or more of 9"
  if (got !== want) throw new Error('floor reads ' + got + ' not ' + want);
}

async function shot(app, ctx, id) {
  const g = await open(app, ctx, id);
  const { r, bad } = await common(app, ctx, id);
  SPECIFIC[id](r.text, bad);
  await floorGuard(app);
  if (id === 's4') {
    // the red "none" must really be red (the first frames showed it in body ink: a class that lost to a more specific rule)
    const c = await app.evalJs(`(() => { const e = document.querySelector('.tally .v.none'); return e ? [getComputedStyle(e).color, getComputedStyle(document.documentElement).getPropertyValue('--red').trim()] : null; })()`);
    if (!c) bad.push('S4 has no "none" row to read'); else {
      const hex = (h) => { const m = /^#([0-9a-f]{6})$/i.exec(h); return m ? 'rgb(' + [1, 3, 5].map((i) => parseInt(m[1].slice(i - 1, i + 1), 16)).join(', ') + ')' : h; };
      if (c[0] !== hex(c[1])) bad.push('S4 "none" is ' + c[0] + ', not the red ' + hex(c[1]));
    }
  }
  console.log(`dash ${id} ${ctx.tone} ${ctx.width}: tiles ${r.tiles}, icons ${r.ico}, page ${r.scrollW}x${r.scrollH}, guards ${g.files} files (negative control ${g.negativeControl})`);
  if (bad.length) throw new Error(bad.join('; '));
  console.log(`DASH-SKELETON ${id} ${ctx.tone}: verdict OK`);
}

export default Object.fromEntries(['s0', 's1', 's2', 's3', 's4', 's5', 's6', 's7'].map((id) => ['dash-' + id, (app, ctx) => shot(app, ctx, id)]));
