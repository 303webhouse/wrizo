// The kinds of Project the app offers where Plans is on, read from its own table (src/reorg/projects/projectTypes.ts): { id, pages, boards } by how many each has. Used by project-gallery-jan1.mjs.
import fs from 'node:fs';
import { createRequire } from 'node:module';

const ts = createRequire(import.meta.url)('typescript'), src = fs.readFileSync(new URL('../../../src/reorg/projects/projectTypes.ts', import.meta.url), 'utf8');
const m = { exports: {} }; new Function('require', 'module', 'exports', ts.transpileModule(src, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText)(() => ({}), m, m.exports);
m.exports.setExtraTypesHere(() => true);
// what projectTypesGate.ts adds: People and Places to Worldbuilding, and the Tabletop Campaign
const MORE = { worldbuilding: 2 };
export const PROJECT_TYPES = [...m.exports.allProjectTypes().map((t) => ({ id: t.id, pages: t.pages.length, boards: t.boards.length + (MORE[t.id] ?? 0) })), { id: 'tabletop-campaign', pages: 4, boards: 5 }];
