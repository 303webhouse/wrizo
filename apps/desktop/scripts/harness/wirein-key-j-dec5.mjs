// PROBE, NEVER MERGE (the box's -h-: in the second group the cost is the shadows): bare Wire In with ONE KIND of shadow, filter or blend put back. helpers/wirein-key-dec4.mjs says what is
// measured and what BARE is. The two last put back one thing only: the window's vignette (body::after's inset shadow) and the window's grain (body::before's overlay blend).
const { measure, bareBut } = await import('./helpers/wirein-key-dec4.mjs');
const rest = bareBut('shadows');   // bare, with every shadow, filter and blend back (the block cursor stays hidden)
await measure('WIREIN-KEY-J-DEC5', [
  { name: 'draft', mode: 'drafting' },
  { name: 'bare-wirein', mode: 'journal', take: [...rest, 'noBox', 'noTextFilter', 'noBlend'] },
  { name: 'bare-plus-all-of-them', mode: 'journal', take: rest },
  { name: 'bare-plus-box-shadows', mode: 'journal', take: [...rest, 'noTextFilter', 'noBlend'] },
  { name: 'bare-plus-text-shadows-and-filters', mode: 'journal', take: [...rest, 'noBox', 'noBlend'] },
  { name: 'bare-plus-blends', mode: 'journal', take: [...rest, 'noBox', 'noTextFilter'] },
  { name: 'bare-plus-the-vignette-only', mode: 'journal', take: [...rest, 'noBoxButVignette', 'noTextFilter', 'noBlend'] },
  { name: 'bare-plus-the-grain-only', mode: 'journal', take: [...rest, 'noBox', 'noTextFilter', 'noBlendButGrain'] },
]);
