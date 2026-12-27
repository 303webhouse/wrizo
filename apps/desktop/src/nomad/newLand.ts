// NOMAD'S LAND, DRAWN AGAIN: THE ONE SWITCH (Fable, Dec 25, 5:01 am: "behind one switch in code that I flip when my patch lands"; Nick, 4:35 am, of the redrawn day: "So much better on the background"). Off, Nomad is as it was, to the
// byte. On, <html data-nomad-land> stands and:
//   the Page has no paper: no slab, no edge, no shadow, two thin corners (styles/nomad-land.css), in every mode; in Revise and Publish each page has its own two, and the gap between two pages is land (nomad-land-pages.css);
//   by night the land stands in front of the Page's foot, and her words go down behind the crest as they scroll: --nomad-land on the root is that picture's url(...), drawn from the window's foot;
//   her cursor never goes there: it is kept above FOOT of the window's height (store/caretInView.ts);
//   no star is a door: the Page's two handles stand, in Nick's glyphs, and open the menus (what Menus on the Page does today);
//   the old ground is not drawn: the horizon's bar, the ember pool, the ridge and the galaxy's band (nomad/land.ts), the path by day (DoorsLayer.tsx), the crosshair stars and the footprints (SkyLayer.tsx, KeptStars.tsx). What
//   she has finished is still counted and kept (nomad/progress.ts, nomad/keep.ts); it is only not drawn, until the new stars and the new walk are.
//   at her goal the figure, by day the line along her walk, lights once in orange and fades (nomad/goalMoment.tsx).
// Three quieter lands were drawn for him to compare (his 6:02 am); he keeps this one (Nick, Dec 25, 6:33 pm: "Let's stick with the original design").
// ?land=1 in the address turns it on for a look and for the checks, ?land=0 the old Nomad back, whatever ON says. nomad-no-paper-dec25.mjs
export const LAND_ATTR = 'data-nomad-land';
const ON = true;   // for everyone from L121 (Fable, Dec 25, 7:19 am; Nick, 5:59 am: "Yes on Nomad")
// TEST-ONLY PIN: window.__wrizoLand (scripts/runtime-verify.mjs) keeps the older checks named in scripts/harness/nomad-old-look.txt on the look they were written against; the address wins over it
const asked = typeof location !== 'undefined' ? new URLSearchParams(location.search).get('land') ?? (globalThis as unknown as { __wrizoLand?: string }).__wrizoLand ?? null : null;
export const NEW_LAND: boolean = asked === '1' || (ON && asked !== '0');
/** THE ONE FLOATING SIGN (nomad/OneSign.tsx) in place of the two at the Page's corners. It WAITS FOR NICK'S YES (Fable, Dec 26, 5:17 pm): off for everyone; ?sign=1 in the address shows it. */
const SIGN_ON = false, askedSign = typeof location !== 'undefined' ? new URLSearchParams(location.search).get('sign') : null;
export const ONE_SIGN: boolean = NEW_LAND && (askedSign === '1' || (SIGN_ON && askedSign !== '0'));
/** Nomad as it was, with doors and menus of its own. Drawn again it has the common ones, from the same code as the other looks, in Nick's glyphs (styles/nomad-desk.css): whatever says "not in Nomad" about a door or a menu asks this. */
export const oldNomad = (theme: string | null | undefined): boolean => theme === 'nomad' && !NEW_LAND;
