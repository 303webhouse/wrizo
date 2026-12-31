#!/usr/bin/env node
// nomad-reorg-css.mjs - THE GENERATED PORT OF THE REORG'S CHROME FOR NOMAD (Fable, Dec 2: "The unstyled reorg chrome: the generated port. Yes. scripts/nomad-reorg-css.mjs rewrites Machina's scope to
// Nomad's, the output is committed, and a check fails on drift. Then S2b's glyph rail, mode fold and menus-by-door go on top. Nick re-dresses it after he has used it.").
// WHY: the reorg's rail, top bar and Back menu are dressed per theme, and every rule of Machina's sheets is scoped `[data-theme='machina']` (Arbor and Flux have their own). Nomad had none, so its crumb was a
// white box and its Back menu's search and sort were default buttons (the first frames, Dec 2).
// WHAT IT DOES, and nothing more:
//   READS   styles/22-reorg-rail.css, 23-reorg-top.css, 23-reorg-back.css, 18-desk-rail.css (never edits them)
//   KEEPS   the rules whose selector starts with Machina's bare scope (:root[data-theme='machina'] or [data-theme='machina']), and rewrites that scope to Nomad's :root[data-nomad][data-theme='nomad'];
//           a rule that also needs Machina's cast (data-cast) or its look (data-machina2) is left behind: those are Machina's colours
//   KEEPS   LAYOUT AND TYPE ONLY: it drops every border, box-shadow and outline (Nomad has no boxes and no borders), every literal colour (a hex or rgb colour in color, background or fill: Nomad's
//           colours are its own tokens, which these sheets already read through var()), and turns Machina's literal mono face into var(--font-ui)
//   WRITES  styles/nomad-reorg-port.css with --write; with --stdout it prints what it would write. nomad-s2.mjs P1 fails when the committed file is not what this prints.
// Run: node apps/desktop/scripts/nomad-reorg-css.mjs --write      (from the repo root or apps/desktop)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const STYLES = path.resolve(here, '..', 'src', 'styles');
export const INPUTS = ['22-reorg-rail.css', '23-reorg-top.css', '23-reorg-back.css', '18-desk-rail.css'];
export const OUTPUT = 'nomad-reorg-port.css';
const SCOPE = ":root[data-nomad][data-theme='nomad']";
const FROM = [":root[data-theme='machina']", "[data-theme='machina']"];

const strip = (css) => css.replace(/\/\*[\s\S]*?\*\//g, '');
export function splitTop(s, sep) { const out = []; let depth = 0, q = null, cur = ''; for (const ch of s) { if (q) { if (ch === q) q = null; cur += ch; continue; } if (ch === '"' || ch === "'") { q = ch; cur += ch; continue; } if (ch === '(' || ch === '[') depth++; if (ch === ')' || ch === ']') depth--; if (ch === sep && depth === 0) { out.push(cur); cur = ''; } else cur += ch; } out.push(cur); return out; }
export function parse(css) {
  const out = [];
  const walk = (text, media) => {
    let i = 0;
    while (i < text.length) {
      const open = text.indexOf('{', i);
      if (open < 0) break;
      const head = text.slice(i, open).trim();
      let depth = 1, j = open + 1;
      while (j < text.length && depth) { if (text[j] === '{') depth++; else if (text[j] === '}') depth--; j++; }
      const body = text.slice(open + 1, j - 1);
      if (/^@(media|supports)/.test(head)) walk(body, head); else if (!head.startsWith('@')) out.push({ sel: head, body, media });
      i = j;
    }
  };
  walk(strip(css), null);
  return out;
}
const COLOUR = /#[0-9a-fA-F]{3,8}\b|\brgba?\(|\bhsla?\(/;
const PLEX = /'IBM Plex [^']*'(\s*,\s*[a-z-]+)*/g;
/** Keep a declaration only if it is layout or type; null drops it. */
export function keep(prop, val) {
  const p = prop.trim().toLowerCase(), v = val.trim();
  if (/^(border(?!-radius)|box-shadow|outline)/.test(p)) {
    if (/^(0|none)\b/.test(v)) return `${p}: ${v}`;
    // a visible border shorthand becomes none at all: dropped outright, the browser's own button border would show through (the frames, Dec 2)
    return /^border(-top|-right|-bottom|-left)?$/.test(p) ? `${p}: 0` : null;
  }
  if (/^(color|fill|stroke|background|background-color|background-image|caret-color|text-shadow)$/.test(p)) {
    if (COLOUR.test(v) && !/var\(/.test(v)) return /^(transparent|none)$/.test(v) ? `${p}: ${v}` : null;
    if (COLOUR.test(v)) return null;   // a gradient or fallback with a literal colour inside
    return `${p}: ${v}`;
  }
  if (p === 'font-family' || p === 'font') return `${p}: ${v.replace(PLEX, 'var(--font-ui)')}`;
  return `${p}: ${v}`;
}

export function generate(read = (f) => fs.readFileSync(path.join(STYLES, f), 'utf8').replace(/\r\n?/g, '\n')) {
  const lines = [];
  let kept = 0, left = 0;
  for (const file of INPUTS) {
    lines.push(`/* ---- from ${file} ---- */`);
    let wrap = null;
    for (const r of parse(read(file))) {
      const sels = splitTop(r.sel, ',').map((s) => s.trim()).filter(Boolean)
        .filter((s) => FROM.some((f) => s.startsWith(f)) && !/\[data-cast|\[data-machina2/.test(s))
        .map((s) => { const f = FROM.find((x) => s.startsWith(x)); return SCOPE + s.slice(f.length); });
      if (!sels.length) { left++; continue; }
      const decls = splitTop(r.body, ';').map((d) => { const k = d.indexOf(':'); return k < 0 ? null : keep(d.slice(0, k), d.slice(k + 1)); }).filter(Boolean);
      if (!decls.length) { left++; continue; }
      if (r.media !== wrap) { if (wrap) lines.push('}'); if (r.media) lines.push(`${r.media} {`); wrap = r.media; }
      lines.push(`${sels.join(', ')}{ ${decls.join('; ')}; }`);
      kept++;
    }
    if (wrap) lines.push('}');
  }
  const head = `/* NOMAD'S REORG CHROME, GENERATED. Do not edit: scripts/nomad-reorg-css.mjs writes this file from Machina's reorg sheets (${INPUTS.join(', ')}) and nomad-s2.mjs P1 fails if it drifts.
   Layout and type only: Machina's scope is rewritten to Nomad's, and every border, shadow, outline and literal colour is dropped (Nomad has no boxes and its colours are its own tokens). ${kept} rules kept, ${left} left behind. */\n`;
  return head + lines.join('\n') + '\n';
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const out = generate();
  if (process.argv.includes('--write')) { fs.writeFileSync(path.join(STYLES, OUTPUT), out); console.log(`wrote ${OUTPUT}: ${out.split('\n').length} lines`); }
  else process.stdout.write(out);
}
