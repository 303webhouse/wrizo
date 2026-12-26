// THE NAMES THE APP'S OWN PRESETS HAVE ("Academic Research", "Novel"). A New Project makes its Pages by them (reorg/projects/projectActs.ts), and until she types a name that is what such a Page is called: the preset's word, not hers.
// reorg/presetLabelsHere.ts fills it as the app starts; it stands here so that a document's name (store/docName.ts) needs nothing of the presets themselves.
const labels = new Set<string>();
export const presetLabels = (names: readonly string[]): void => { for (const n of names) labels.add(n); };
export const isPresetLabel = (title: string | null | undefined): boolean => labels.has((title ?? '').trim());
