// MADE-UP NUMBERS: read off the Wrizors' Dec 11 picture. Nothing here is real, and nothing here reads a database. TRUST's names for the real totals replace these later.
// Support and Access. No email appears anywhere: the find box is a drawn field and the account below is the shape of an answer, not an answer.
window.DASH.fixtures.s7 = {
  title: 'Support and Access', sub: 'Who asked for help, and who looked at what.',
  find: { title: 'Find an account', field: 'The writer’s email, exactly as she gave it', help: 'One account at a time, only when she has written in. No list, no browsing.', ask: 'Can this writer be helped without opening her work?',
    shown: { tag: 'her email shows here', rows: [ ['Joined', 'Oct 14'], ['Last signed in', 'Dec 9'], ['Pages · Boards', '12 · 3'], ['Status', 'Open'], ['Alpha record', 'Said yes'] ],
      buttons: [ { icon: 'mail', label: 'Send Password Reset' }, { icon: 'restore', label: 'Recover Deleted Account', off: true } ],
      help: 'Recover works for 14 days after she asks to be deleted. Nothing here opens her work or signs in as her.' } },
  copies: { title: 'Copies she sent', sub: 'Kept for the case, deleted after 30 days', ask: 'Can support see the problem without entering her account?', rows: [ ['Dec 10', '1 Page', 'deleted Jan 9', 'Open'] ] },
  staff: { title: 'Staff actions on her account', sub: 'She sees this same list in her Settings', ask: 'Can she check what was done, and why?', rows: [ ['Dec 10', 'Read her support copy', 'she asked for help'], ['Dec 9', 'Sent a password reset', 'she asked by email'] ] },
  looked: { title: 'Who looked at what here', sub: 'Every sign-in and screen opened; added to, never changed', ask: 'Who looked?', rows: [ ['Today 11:20 pm', 'Nick', 'Support and Access'], ['Today 11:18 pm', 'Nick', 'This Week'] ] }
};
