// The same walk in the other two looks, on its own runner (MOBILE-B). Not a check to join.
process.env.W640_LOOKS = 'flux,nomad';
await import('./zz-walk-640-mobile-b.mjs');
