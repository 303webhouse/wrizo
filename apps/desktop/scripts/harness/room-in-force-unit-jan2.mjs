// A STYLE SHEET ASKS THE ROOM IN FORCE, NEVER THE WRITER'S PICK (Fable, Jan 2, 2027). `data-room` is what she picked for the room; with Automatic there is none. Six rules for Machina asked it, so at night, with Automatic, the Workshop's
// field stood white with pale words in it, and by day a few hovers and arrows kept the night's colors. The room a theme wears is data-machina2-room, data-arbor2-room, data-nomad-room, data-fugue-room.
//   R1  no rule asks [data-room=...] unless it also says that the room in force is not known (:not([data-machina2-room]))
//   R2  (mutant) one that does is seen
// Run: node scripts/harness/room-in-force-unit-jan2.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..', 'src');
let fails = 0; const ok = (name, pass, got) => { if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass ? '' : `  ${JSON.stringify(got).slice(0, 900)}`}`); };
const sheets = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? sheets(path.join(d, e.name)) : e.name.endsWith('.css') ? [path.join(d, e.name)] : []));
const asks = (css) => css.replace(/\/\*[\s\S]*?\*\//g, '').match(/[^{}]+(?=\{)/g)?.flatMap((s) => s.split(/,(?![^()]*\))/)).filter((s) => /\[data-room[=\]]/.test(s) && !/:not\(\[data-(?:machina2|arbor2|nomad|fugue)-room\]\)/.test(s)).map((s) => s.trim().slice(0, 120)) ?? [];
const all = sheets(DIR), found = all.flatMap((f) => asks(fs.readFileSync(f, 'utf8')).map((s) => [path.relative(DIR, f), s]));
ok('R1 no rule asks for the room she picked where the room in force is meant', all.length > 80 && found.length === 0, { sheets: all.length, found });
ok('R2 (mutant) one that does is seen', asks("[data-theme='machina'][data-room='dark'] .x{ color:red; }").length === 1 && asks(":root[data-theme='machina']:not([data-machina2-room])[data-room='light']{ --a:1; }").length === 0, null);
console.log(`ROOM-IN-FORCE-UNIT-JAN2 VERIFY: ${fails ? 'FAIL' : 'PASS'} - ${2 - fails} of 2`); process.exitCode = fails ? 1 : 0;
