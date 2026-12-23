// STUDIO'S DICE: THE BUILT-IN TABLES (TUTOR-B; Fable, Dec 22, 7:05 am and 9:25 am: Roll a place is size, age, terrain, weather; a person is role, manner, want; Roll the Room is time of day, weather, where the light is, ways out).
// One set serves fantasy and science fiction: every entry is true of a village, an island or a moon base, and none names magic or technology. Each table is the size of a real die, so a roll is a die roll.
// The Wrizors and Nick read these with the frames; expect them to change. A place's "Condition" is the Place Card's field (Fable, Dec 22, 8:18 pm); its eight words stay until the Wrizors' list goes in. PURE: it imports nothing, keeps nothing and calls nothing. The dice are handed in, so a seed repeats.

export type RollSet = 'place' | 'person' | 'room';
export interface RollLine { id: string; label: string; table: readonly string[] }   // label: also the name a Card's field is matched by when she presses the word
export type Rolled = Record<string, string>;

export const TABLES: Readonly<Record<RollSet, readonly RollLine[]>> = {
  place: [
    { id: 'size', label: 'Size', table: ['one building', 'few buildings', 'hamlet', 'village', 'town', 'city', 'great city', 'whole country'] },
    { id: 'condition', label: 'Condition', table: ['new', 'young', 'settled', 'old', 'very old', 'ancient', 'forgotten', 'rebuilt'] },
    { id: 'terrain', label: 'Terrain', table: ['marsh', 'plain', 'steppe', 'forest', 'jungle', 'hills', 'mountains', 'plateau', 'canyon', 'cliffs', 'dunes', 'salt flat', 'badlands', 'tundra', 'ice', 'reef', 'river delta', 'islands', 'caves', 'crater'] },
    { id: 'weather', label: 'Weather', table: ['dry', 'mild', 'damp', 'wet', 'cold', 'freezing', 'hot', 'windy', 'foggy', 'stormy', 'snowy', 'changeable'] },
  ],
  person: [
    { id: 'role', label: 'Role', table: ['cook', 'courier', 'trader', 'guard', 'healer', 'teacher', 'clerk', 'farmer', 'fisher', 'builder', 'miner', 'pilot', 'scout', 'judge', 'envoy', 'thief', 'mender', 'innkeeper', 'scholar', 'hunter'] },
    { id: 'manner', label: 'Manner', table: ['quiet', 'blunt', 'cheerful', 'wary', 'proud', 'patient', 'restless', 'gentle', 'sharp', 'formal', 'shy', 'warm'] },
    { id: 'want', label: 'Want', table: ['safety', 'money', 'freedom', 'respect', 'rest', 'revenge', 'forgiveness', 'answers', 'a home', 'power', 'to leave', 'to belong'] },
  ],
  room: [
    { id: 'time', label: 'Time', table: ['dawn', 'morning', 'late morning', 'midday', 'early afternoon', 'late afternoon', 'sunset', 'dusk', 'evening', 'night', 'midnight', 'small hours'] },
    { id: 'weather', label: 'Weather', table: ['clear', 'hazy', 'overcast', 'drizzle', 'steady rain', 'downpour', 'fog', 'high wind', 'storm', 'snow', 'sleet', 'heat'] },
    { id: 'light', label: 'Light', table: ['one window', 'many windows', 'from above', 'from below', 'one lamp', 'firelight', 'open door', 'almost none'] },
    { id: 'ways', label: 'Ways Out', table: ['none', 'one', 'two', 'three', 'four', 'many'] },
  ],
};

/** One roll of a set. A locked line keeps the word it had; every other line gets a new one, never the word it just showed (so a second press is always seen to do something). */
export function roll(set: RollSet, rng: () => number, prev: Readonly<Rolled> | null = null, locked: ReadonlySet<string> = new Set()): Rolled {
  const out: Rolled = {};
  for (const line of TABLES[set]) {
    const had = prev?.[line.id];
    if (had && locked.has(line.id)) { out[line.id] = had; continue; }
    const faces = had ? line.table.filter((w) => w !== had) : line.table;
    out[line.id] = faces[Math.floor(rng() * faces.length)];
  }
  return out;
}
