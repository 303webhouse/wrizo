// nomad-splash-plan-dec16-frames.mjs - THE PLAN for Nomad's splash in Nick's final glyphs (Fable's order of Dec 16, 12:49 am, 4c: "Plan the splash; do not build it yet ... One frame of the plan, night and day, for Nick's eye").
// Nothing is built: the frames job opens today's front door (the splash's finished frame, one SVG), takes today's glyphs off it and draws his files onto it, in the places proposed. His WRIZO mark is not touched. Never merged.
//   gh workflow run frames.yml --ref ci/actions-harness -f ref=<sha> -f themes=machina -f screens=splash-plan -f widths=1366 -f screens_file=apps/desktop/scripts/frames/nomad-splash-plan-dec16-frames.mjs
// The job's two tones are Nomad's two rooms (light = day, dark = night).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const SET = path.join(fileURLToPath(new URL('../../../../', import.meta.url)), 'docs', 'theme-foundations', 'nomad', 'glyphs-final-dec16', 'svg');
const inner = (slug) => { const t = fs.readFileSync(path.join(SET, `${slug}.svg`), 'utf8').replace(/\r\n?/g, '\n'); return t.slice(t.indexOf('</title>') + 8, t.lastIndexOf('</svg>')).trim(); };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const waitSoft = async (app, expr, opts) => { try { await app.waitFor(expr, opts); return true; } catch { return false; } };

// places in the splash's own units (its window is x 233-1133, y 160-880; the horizon is at y 300; the tip of the O's tail, where the route starts, is at 591, 746)
const STAGES = [
  { slug: '01-ideas', x: 612, y: 660, size: 66 },
  { slug: '02-text', x: 722, y: 584, size: 60 },
  { slug: '03-feedback', x: 828, y: 514, size: 54 },
  { slug: '04-page', x: 928, y: 450, size: 48 },
  { slug: '05-final-draft', x: 1020, y: 392, size: 42 },
];
const TAG = [{ slug: '08-for', x: 902 }, { slug: '09-humans', x: 946 }, { slug: '10-who', x: 990 }, { slug: '11-write', x: 1034 }].map((g) => ({ ...g, y: 332, size: 32 }));
const DOORS = [{ slug: '06-start-writing', x: 660, y: 782, size: 52 }, { slug: '07-resume-writing', x: 744, y: 782, size: 52 }];
const at = (g, colour) => `<g transform="translate(${g.x - g.size / 2} ${g.y - g.size / 2}) scale(${g.size / 24})" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="butt" stroke-linejoin="miter" style="color:${colour}">${inner(g.slug)}</g>`;

async function plan(app, ctx) {
  process.env.WS_FLOURISH = '1';
  process.env.WS_ANON = '1';
  const room = ctx.tone === 'light' ? 'light' : 'dark';
  await app.emulateDpr(1, 1366, 768);
  await app.evalJs("localStorage.setItem('wrizo-nomad', '1'); localStorage.setItem('wrizo-theme', 'nomad'); localStorage.setItem('wrizo-first-run-complete', '1'); localStorage.removeItem('wrizo-splash-force-not-ready'); history.replaceState(null, '', '/?nomad=1#/');");
  let up = false;
  for (let go = 0; go < 4 && !up; go += 1) {
    await app.reload();
    await waitSoft(app, "!document.querySelector('.wz-splash')", { label: 'no splash', timeout: 20000 });
    await app.evalJs(`document.documentElement.setAttribute('data-room', '${room}')`);
    await sleep(1800);
    await app.reload();
    up = await waitSoft(app, "!document.querySelector('.wz-splash') && !!document.querySelector('.nomad-front [data-nomad-door] button.hit:not([disabled])') && document.documentElement.getAttribute('data-nomad-room') === '" + room + "'", { label: 'the front door', timeout: 25000 });
  }
  await sleep(1200);
  const mark = room === 'light' ? '#6E754F' : '#B7BC9A';
  const ground = room === 'light' ? '#F5F4E6' : '#140708';
  const brass = '#FF9800';
  const route = `M591 746 C596 708 600 690 ${STAGES[0].x} ${STAGES[0].y} ${STAGES.slice(1).map((s, i) => { const a = STAGES[i], mx = (a.x + s.x) / 2, bow = i % 2 ? 26 : -26; return `C${mx + bow} ${a.y - 10} ${mx - bow} ${s.y + 10} ${s.x} ${s.y}`; }).join(' ')}`;
  const seats = STAGES.map((s) => `<circle cx="${s.x}" cy="${s.y}" r="${s.size * 0.66}" fill="${ground}" opacity=".88"/>`).join('');
  const box = { x: TAG[1].x, y: TAG[1].y + 28 };
  const svg = `<g data-plan><path d="${route}" fill="none" stroke="${brass}" stroke-width="2.4" stroke-linecap="round"/>${seats}${STAGES.map((g) => at(g, brass)).join('')}${TAG.map((g) => at(g, brass)).join('')}
    <rect x="${box.x - 42}" y="${box.y}" width="84" height="26" fill="${ground}" stroke="${mark}"/><text x="${box.x}" y="${box.y + 18}" text-anchor="middle" fill="${mark}" stroke="none" font-size="14" font-weight="600" letter-spacing=".06em" font-family="Figtree Variable, Figtree, sans-serif">humans</text>
    ${DOORS.map((g) => at(g, mark)).join('')}</g>`;
  const seen = await app.evalJs(`(() => { const s = document.querySelector('.nomad-front svg.wz-nomad-splash'); if (!s) return null;
    s.querySelectorAll('.stage, .lit, .tag, .spark, .dg, .tip').forEach((e) => { e.style.display = 'none'; });
    s.insertAdjacentHTML('beforeend', ${JSON.stringify(svg)});
    return { room: document.documentElement.getAttribute('data-nomad-room'), drawn: s.querySelectorAll('[data-plan] g').length, mark: !!s.querySelector('.mark') }; })()`);
  console.log('splash-plan', ctx.tone, JSON.stringify(seen));
  if (!seen || seen.drawn !== 11 || !seen.mark) { const why = await app.evalJs("JSON.stringify({ at: location.href.replace(location.origin, ''), splash: !!document.querySelector('.wz-splash'), front: !!document.querySelector('.nomad-front'), svg: document.querySelectorAll('svg.wz-nomad-splash').length, arrival: !!document.querySelector('.wz-arrival'), theme: document.documentElement.getAttribute('data-theme'), room: document.documentElement.getAttribute('data-nomad-room'), text: (document.body.innerText || '').slice(0, 160) })"); throw new Error('the plan did not draw over the front door: ' + JSON.stringify(seen) + ' ' + why + ' up=' + up); }
  await sleep(500);
}

// the job's first screen has not reached the front door twice: a screen that only warms it goes first
export default { 'splash-warm': async (app, ctx) => { try { await plan(app, ctx); } catch (e) { console.log('warm: ' + e.message); } }, 'splash-plan': plan };
