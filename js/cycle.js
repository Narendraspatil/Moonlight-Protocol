/* Moonlight Protocol — cycle engine (estimates only; not medical). Works on ISO date strings.
 * Depends on MP date helpers when run in the browser; falls back to its own when loaded by tools/check.js. */
(function (root) {
  const D = {
    parse: s => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d, 12); },
    diff: (a, b) => Math.round((D.parse(b) - D.parse(a)) / 864e5),
    add: (s, n) => { const d = D.parse(s); d.setDate(d.getDate() + n); return D.iso(d); },
    iso: d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`,
    avg: a => a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0
  };
  const C = {};
  C.ORDER = ["menstrual", "follicular", "ovulatory", "luteal", "premenstrual"];

  /* Use user's averages, upgraded to learned averages once 3+ cycles are logged */
  C.lengths = (cycles, profile) => {
    let cycleLen = +(profile && profile.avg_cycle_length) || 28, periodLen = +(profile && profile.avg_period_length) || 5;
    const asc = [...cycles].sort((a, b) => (a.start_date < b.start_date ? -1 : 1)), gaps = [];
    for (let i = 1; i < asc.length; i++) { const g = D.diff(asc[i - 1].start_date, asc[i].start_date); if (g >= 18 && g <= 60) gaps.push(g); }
    if (gaps.length >= 3) cycleLen = Math.round(D.avg(gaps.slice(-6)));
    const pls = cycles.filter(c => c.end_date).map(c => D.diff(c.start_date, c.end_date) + 1).filter(x => x >= 1 && x <= 12);
    if (pls.length >= 3) periodLen = Math.round(D.avg(pls.slice(0, 6)));
    return { cycleLen, periodLen, learned: gaps.length >= 3 };
  };

  /* Day ranges (1-indexed) for each phase */
  C.layout = (cl, pl) => {
    const ov = Math.max(cl - 14, pl + 3);
    return [
      { key: "menstrual", start: 1, end: pl },
      { key: "follicular", start: pl + 1, end: ov - 2 },
      { key: "ovulatory", start: ov - 1, end: ov + 1 },
      { key: "luteal", start: ov + 2, end: cl - 5 },
      { key: "premenstrual", start: Math.max(cl - 4, ov + 2), end: cl }
    ].filter(p => p.start <= p.end);
  };

  C.state = (cycles, profile, date) => {
    const past = cycles.filter(c => c.start_date <= date).sort((a, b) => (a.start_date < b.start_date ? 1 : -1));
    if (!past.length) return null;
    const { cycleLen, periodLen, learned } = C.lengths(cycles, profile);
    let start = past[0].start_date, day = D.diff(start, date) + 1, stale = false, late = 0;
    if (day > cycleLen) {
      const over = day - cycleLen;
      if (over <= 7) { late = over; day = cycleLen; }              // running late: hold at the final phase
      else { stale = true; const k = Math.floor((day - 1) / cycleLen); start = D.add(start, k * cycleLen); day = D.diff(start, date) + 1; }
    }
    const layout = C.layout(cycleLen, periodLen);
    const ph = layout.find(p => day >= p.start && day <= p.end) || layout[layout.length - 1];
    const phaseLen = ph.end - ph.start + 1, dayInPhase = day - ph.start + 1;
    return {
      day, cycleLen, periodLen, learned, stale, late, layout, phase: ph.key, phaseLen, dayInPhase,
      daysLeft: Math.max(0, ph.end - day), progress: Math.min(1, dayInPhase / phaseLen),
      cycleStart: start, nextStart: D.add(start, cycleLen), daysToNext: late ? 0 : Math.max(0, cycleLen - day + 1)
    };
  };
  C._D = D;
  root.MP = root.MP || {};
  root.MP.cycle = C;
  if (typeof module !== "undefined") module.exports = C;
})(typeof window !== "undefined" ? window : globalThis);
