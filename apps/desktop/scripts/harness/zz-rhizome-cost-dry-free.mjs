// a dry run of the measuring turn on one cell (side branch only)
process.argv[2] = 'pages';
process.env.RC_ONLY = 'free-250-day';
process.env.RC_ROUNDS = '2';
await import('./zz-rhizome-cost-d4.mjs');
