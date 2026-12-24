// THE VOICES THAT LIVE ON THIS COMPUTER (TRUST; Fable, Dec 24: read-aloud-brief-dec24.md). Some of the voices a browser lists send the words away to be spoken. Those are never offered, never picked and never
// fallen back to: a voice is used only when it says `localService === true`. One that does not say is treated as one that sends. Everything that speaks asks here.
export interface Voice { voiceURI: string; name: string; lang: string; localService?: boolean; default?: boolean }

export const localVoices = <V extends Voice>(list: readonly V[]): V[] => list.filter((v) => v.localService === true);

const synth = (): SpeechSynthesis | null => (typeof window !== 'undefined' && window.speechSynthesis) || null;
export const voicesNow = (): SpeechSynthesisVoice[] => localVoices(synth()?.getVoices() ?? []);
/** The browser learns its voices a moment after it starts; `fn` hears when the list changes. */
export function onVoices(fn: () => void): () => void {
  const s = synth();
  s?.addEventListener?.('voiceschanged', fn);
  return () => s?.removeEventListener?.('voiceschanged', fn);
}

// a Mac's joke voices: in the list for her to pick, never given out by us (Fable, Dec 24)
const JOKES = new Set(['Albert', 'Bad News', 'Bahh', 'Bells', 'Boing', 'Bubbles', 'Cellos', 'Good News', 'Jester', 'Organ', 'Superstar', 'Trinoids', 'Whisper', 'Wobble', 'Zarvox']);
const given = (v: Voice): boolean => !JOKES.has(v.name.replace(/\s*\(.*$/, ''));
const tongue = (lang: string): string => lang.slice(0, 2).toLowerCase();

/** The reading voice: her pick this visit, else the computer's own default, else one of her language, else the first. All of them local: `voices` is localVoices' answer. */
export function narratorOf<V extends Voice>(voices: readonly V[], lang: string, pick: string | null): V | undefined {
  const fit = voices.filter(given);
  return voices.find((v) => v.voiceURI === pick) ?? fit.find((v) => v.default) ?? fit.find((v) => tongue(v.lang) === tongue(lang)) ?? fit[0] ?? voices[0];
}

export interface Cast<V> { voice: V; pitch: number }
// a voice that comes back comes back higher or lower, so two people never sound as one
const PITCH = [1, 1.2, 0.85, 1.35, 0.7] as const;
/** A voice for each character of a script, in the order given: the other voices of the narrator's own language (a harbormaster is not read in another), then round again at another pitch. */
export function castVoices<V extends Voice>(names: readonly string[], voices: readonly V[], narrator: V, picks: Readonly<Record<string, string>>): Map<string, Cast<V>> {
  const others = voices.filter((v) => v.voiceURI !== narrator.voiceURI && given(v) && tongue(v.lang) === tongue(narrator.lang)), pool = others.length ? others : [narrator];
  return new Map(names.map((name, i) => {
    const round = others.length ? Math.floor(i / pool.length) : i + 1;
    return [name, { voice: voices.find((v) => v.voiceURI === picks[name]) ?? pool[i % pool.length]!, pitch: PITCH[((round % PITCH.length) + PITCH.length) % PITCH.length]! }];
  }));
}
