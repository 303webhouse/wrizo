// The floor: how a count is shown. The rules are TRUST's (Dec 11 and Dec 12); this file only draws them.
//   strict floor : a count shows only if it AND the rest of its group are both 5 or more.
//   a count that is itself 1 to 4  -> "under 5"
//   a count of 5+ hidden only because the REST is 1 to 4 -> "<group - 4> or more of <group>" (Fable, Dec 13: always the group less 4)
//   the ordinary floor (S1's joins, S5's steps) hides only a count that is itself 1 to 4.
(function () {
  const D = (window.DASH = window.DASH || { fixtures: {}, screens: {} });
  // returns { kind: 'none' | 'under' | 'range' | 'count', n, of, text }
  D.floor = function (n, group, strict) {
    if (n === 0) return { kind: 'none', n: 0, of: group, text: 'none' };
    if (n < 5) return { kind: 'under', n: null, of: group, text: 'under 5' };
    const rest = group - n;
    if (strict && group != null && rest >= 1 && rest <= 4) return { kind: 'range', n: null, of: group, text: (group - 4) + ' or more of ' + group };
    return { kind: 'count', n: n, of: group, text: String(n) };
  };
  D.esc = function (s) { return String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])); };
  D.fmt = function (n) { return Number(n).toLocaleString('en-US'); };
})();
