// THE PRESET BOXES HOLD STILL (PRESETS-B, Dec 13; Nick 2:58 am, Fable's order 4): "the animated preset boxes sort of jump or shift their location on screen
// every so slightly as the cursor moves over them quickly. The boxes should be static while only the animated door element changes."
// BROWSERLESS. Every stylesheet is read as text; a rule that sets a preset box's hover, focus or play state is read for anything that would move or resize the box.
//   STILL    no hover, focus or play rule of a preset box (the door cards, the preset rows, the My Presets cards) sets a transform, translate, scale, rotate, margin, padding,
//            border width, size, offset, zoom or type size: the box stays where it is and as big as it is
//   NOTRANS  no such rule, and no base rule of the box, makes the box ease one of those (a leftover "transition: transform" is the lift's other half)
//   EDGE     the hover still shows: Arbor's brass edge (a colour and an inset shadow, neither of which moves the box)
//   DOOR     the door inside the box still plays: Arbor's doorway redraws and moves, Flux's icon glitches, each under the box's data-play
// Each law is given a mutant that must LAND and turn its own check red.
// Run: node scripts/harness/preset-boxes-still-unit.mjs   (from apps/desktop; browserless: needs no box turn)
import fs from 'node:fs';

const lf = (s) => s.split('\r\n').join('\n');
const J = (v) => JSON.stringify(v);
const STYLES = new URL('../../src/styles/', import.meta.url);
const files = fs.readdirSync(STYLES).filter((f) => f.endsWith('.css')).sort();
const css = files.map((f) => `/* @@${f} */\n` + lf(fs.readFileSync(new URL(f, STYLES), 'utf8'))).join('\n');
const results = [];
const check = (name, pass, detail = '') => results.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : J(detail) });

// the boxes the order names: the door cards, the preset rows under them, the My Presets cards and doors
const BOX = /\.(wz-door|wz-door-pick|wz-door-more|wz-door-row|wz-mine-card|wz-mine-door)(?![\w-])/;
const STATE = /:(hover|focus|focus-visible|focus-within|active)\b|\[data-play\]/;
const MOVES = /^(transform|translate|scale|rotate|zoom|margin(-[a-z]+)?|padding(-[a-z]+)?|border-width|border-(top|right|bottom|left)-width|width|height|min-[a-z]+|max-[a-z]+|top|left|right|bottom|inset(-[a-z]+)?|font-size|line-height|letter-spacing|gap|flex(-[a-z]+)?)$/;
const noComments = (s) => s.replace(/\/\*[\s\S]*?\*\//g, '');

// the last compound selector of each comma part (commas inside :is( ) stay in their part)
function parts(sel) {
  const out = []; let depth = 0, cur = '';
  for (const ch of sel) {
    if (ch === '(' || ch === '[') depth++;
    if (ch === ')' || ch === ']') depth--;
    if (ch === ',' && depth === 0) { out.push(cur.trim()); cur = ''; } else cur += ch;
  }
  if (cur.trim()) out.push(cur.trim());
  return out;
}
function subject(part) {
  let depth = 0, cut = 0;
  for (let i = 0; i < part.length; i++) {
    const ch = part[i];
    if (ch === '(' || ch === '[') depth++;
    if (ch === ')' || ch === ']') depth--;
    if (depth === 0 && /[\s>+~]/.test(ch)) cut = i + 1;
  }
  return part.slice(cut).trim();
}
function rules(text) {
  const out = []; const re = /([^{}]+)\{([^{}]*)\}/g; let m;
  const clean = noComments(text);
  while ((m = re.exec(clean))) {
    const sel = m[1].trim(); if (sel.startsWith('@')) continue;
    const decls = m[2].split(';').map((d) => d.trim()).filter(Boolean).map((d) => { const i = d.indexOf(':'); return i < 0 ? null : [d.slice(0, i).trim(), d.slice(i + 1).trim()]; }).filter(Boolean);
    out.push({ sel, decls });
  }
  return out;
}
function boxRules(text, wantState) {
  const hits = [];
  for (const r of rules(text)) {
    for (const p of parts(r.sel)) {
      const s = subject(p);
      if (!BOX.test(s)) continue;
      if (wantState !== STATE.test(s)) continue;
      hits.push({ sel: p, decls: r.decls });
    }
  }
  return hits;
}

function suite(text) {
  const R = {};
  const put = (k, pass, detail = '') => { R[k] = { pass, detail }; };
  const moving = boxRules(text, true).flatMap((h) => h.decls.filter(([k]) => MOVES.test(k)).map(([k, v]) => `${h.sel.slice(0, 120)} { ${k}: ${v} }`));
  put('STILL', moving.length === 0, moving.slice(0, 6));
  const eases = [...boxRules(text, true), ...boxRules(text, false)].flatMap((h) => h.decls
    .filter(([k, v]) => /^transition(-property)?$/.test(k) && /\b(transform|translate|scale|rotate|margin|padding|width|height|top|left|all)\b/.test(v)).map(([k, v]) => `${h.sel.slice(0, 120)} { ${k}: ${v} }`));
  put('NOTRANS', eases.length === 0, eases.slice(0, 6));
  const edge = rules(text).filter((r) => parts(r.sel).some((p) => /plateau/.test(p) && /\.wz-door(?![\w-])/.test(subject(p)) && STATE.test(subject(p))));
  const edgeOk = edge.some((r) => r.decls.some(([k, v]) => k === 'border-color' && /brass/.test(v)) && r.decls.some(([k, v]) => k === 'box-shadow' && /inset/.test(v)));
  put('EDGE', edgeOk, edge.map((r) => r.sel.slice(0, 100)));
  const play = (sel) => rules(text).some((r) => sel.test(r.sel) && r.decls.some(([k]) => k === 'animation'));
  const arborDoor = play(/plateau.*\.wz-door\[data-play\] \.wz-door-art path\[pathLength\]/) && play(/plateau.*\.wz-door\[data-play\] \.wz-art-leaf/);
  const fluxDoor = play(/flux.*\.wz-door\[data-play\] \.wz-door-art\[data-door-art='blank'\]/) && play(/flux.*\.wz-door\[data-play\] \.wz-door-art\[data-door-art='paper'\]/);
  put('DOOR', arborDoor && fluxDoor, { arborDoor, fluxDoor });
  return R;
}

const real = suite(css);
const LAW = {
  STILL: 'no hover, focus or play rule of a preset box moves or resizes it (no transform, translate, scale, margin, padding, border width, size or offset)',
  NOTRANS: 'no preset box eases a transform, margin, padding or size (a leftover transition is the lift\'s other half)',
  EDGE: 'the hover still shows Arbor\'s brass edge: a colour and an inset shadow, which move nothing',
  DOOR: 'the door inside the box still plays under data-play: Arbor\'s doorway redraws and moves, Flux\'s icon glitches',
};
for (const [k, text] of Object.entries(LAW)) check(`${k}: ${text}`, real[k].pass, real[k].detail);
check('SCAN: the reader found the door cards\' hover rules (it is not passing by reading nothing)', boxRules(css, true).length >= 8, { stateRules: boxRules(css, true).length });

function mutant(label, apply, expect) {
  const m = apply(css);
  const landed = m !== css;
  const R = landed ? suite(m) : {};
  const red = Object.entries(R).filter(([, v]) => !v.pass).map(([k]) => k);
  check('MUTANT: ' + label, landed && red.includes(expect), J({ landed, red }));
}
// today's lift put back on a clean tree, and each way a box can be made to shift
mutant('a hover rule gives a My Presets card a scale: STILL goes red', (c) => c + '\n.wz-mine-card:hover{ transform:scale(1.02); }\n', 'STILL');
mutant('a focus rule gives a door card a margin: STILL goes red', (c) => c + '\n.wz-door:focus-visible{ margin-top:-2px; }\n', 'STILL');
mutant('a play rule on a preset row changes its padding: STILL goes red', (c) => c + '\n.wz-door-pick[data-play]{ padding-left:12px; }\n', 'STILL');
mutant('a door card eases its transform again: NOTRANS goes red', (c) => c + '\n.wz-door{ transition:transform .18s ease; }\n', 'NOTRANS');
mutant('Arbor\'s brass edge is taken off the hover: EDGE goes red', (c) => c.split('border-color:var(--brass); ').join(''), 'EDGE');
mutant('the doorway\'s own motion is taken off: DOOR goes red', (c) => c.split('.wz-door[data-play] .wz-art-leaf{ transform-box:fill-box; transform-origin:0 50%; animation:').join('.wz-door[data-play] .wz-art-leaf{ transform-box:fill-box; transform-origin:0 50%; x:'), 'DOOR');

let fail = 0;
for (const c of results) { if (!c.pass) fail++; console.log((c.pass ? 'PASS  ' : 'FAIL  ') + c.name + (c.pass ? '' : '   ' + c.detail)); }
console.log(fail ? `\nPRESET-BOXES-STILL-UNIT VERIFY: FAIL - ${fail}/${results.length} failed` : `\nPRESET-BOXES-STILL-UNIT VERIFY: PASS (${results.length} checks)`);
process.exit(fail ? 1 : 0);
