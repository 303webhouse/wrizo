// S7 · Support and Access. MADE-UP: nothing here is a real writer, and no address is shown anywhere.
globalThis.DASH = globalThis.DASH || { fixtures: {} };
globalThis.DASH.fixtures.s7 = {
  find: { title: 'Find an account', placeholder: 'The writer’s email, exactly as she gave it', hint: 'One account at a time, only when she has written in. No list, no browsing.', ask: 'Can this writer be helped without opening her work?',
    account: { shown: 'her email shows here', rows: [['Joined', 'Oct 14'], ['Last signed in', 'Dec 9'], ['Pages · Boards', '12 · 3'], ['Status', 'Open'], ['Alpha record', 'Said yes']], reset: 'Send Password Reset', recover: 'Recover Deleted Account',
      note: 'Recover works for 14 days after she asks to be deleted. Nothing here opens her work or signs in as her.' } },
  copies: { title: 'Copies she sent', sub: 'Kept for the case, deleted after 30 days', rows: [['Dec 10', '1 Page', 'deleted Jan 9']], open: 'Open', ask: 'Can support see the problem without entering her account?' },
  staff: { title: 'Staff actions on her account', sub: 'She sees this same list in her Settings', rows: [['Dec 10', 'Read her support copy', 'she asked for help'], ['Dec 9', 'Sent a password reset', 'she asked by email']], ask: 'Can she check what was done, and why?' },
  audit: { title: 'Who looked at what here', sub: 'Every sign-in and screen opened; added to, never changed', rows: [['Today 11:20 pm', 'Nick', 'Support and Access'], ['Today 11:18 pm', 'Nick', 'This Week']], ask: 'Who looked?' },
};
