// TRUST S7c: the one line the hand-run scripts write after they act on an account (Q14; apps/server/src/staffActions.ts is the list's home). The owner typed the email; it finds her by it and writes ONE row in staff_actions:
// the word of what was done and one plain line of why. It never prints, returns or logs the email, and it writes nothing for no such account or a word that is not one of these three.
const WHAT = ['account_restored', 'password_set', 'alpha_invited'];

export async function noteStaffByEmail(client, email, what, why) {
  const line = typeof why === 'string' ? why.trim() : '';
  if (!WHAT.includes(what) || line.length < 1 || line.length > 200) throw new Error('not a staff action');
  const r = await client.query('insert into staff_actions (user_id, what, why) select id, $2, $3 from users where email = $1', [email, what, line]);
  return r.rowCount === 1;
}

/** After an action succeeded: write the row, and say in one line if it could not be written (the action itself is already done and is never undone). */
export async function noteAfter(client, email, what, why) {
  try {
    if (!(await noteStaffByEmail(client, email, what, why))) console.error('The staff record could not be written (no such account). Write it down by hand.');
  } catch {
    console.error('The staff record could not be written. Write it down by hand: what was done, to whom, and why.');
  }
}
