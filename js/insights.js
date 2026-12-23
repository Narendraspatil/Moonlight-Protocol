/* =====================================================================
   Moonlight Protocol — insight engine (pure functions)
   Turns journal entries, missions, inventory and dates into patterns,
   handbook entries, scores, reminders and gamification.
   Principle: every insight is about what WORKED FOR YOU, never a claim
   about how she "must" feel.
   ===================================================================== */
window.MP = window.MP || {};

MP.insights = (function () {
  const D = MP.date;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const avg = a => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : null);
  const round = (v, d = 0) => (v == null ? null : Math.round(v * 10 ** d) / 10 ** d);

  const quality = e => e.day_quality;
  const withQ = entries => entries.filter(e => e.day_quality);

  function tally(entries, field) {
    const map = {};
    entries.forEach(e => (e[field] || []).forEach(label => {
      const m = (map[label] = map[label] || { n: 0, sum: 0, qn: 0 });
      m.n++;
      if (e.day_quality) { m.sum += e.day_quality; m.qn++; }
    }));
    return map;
  }

  /* ---------- Partner Playbook (handbook) --------------------------- */
  function handbook(entries) {
    const rated = withQ(entries);
    if (!entries.length) return [];
    const overall = avg(rated.map(quality)) || 3;
    const acts = tally(entries, 'activities');
    const helped = tally(entries, 'helped');
    const miss = tally(entries, 'missteps');
    const out = {};
    const put = (kind, label, score, ev) => {
      const k = kind + '|' + label;
      if (!out[k]) out[k] = { kind, label, score, evidence_count: ev };
      else { out[k].score = Math.max(out[k].score, score); out[k].evidence_count += ev; }
    };

    Object.entries(helped).forEach(([label, h]) => {
      const m = (miss[label] || { n: 0 }).n;
      put('works', label, Math.round(100 * (h.n + 1) / (h.n + m + 2)), h.n);
    });
    Object.entries(miss).forEach(([label, m]) => {
      const h = (helped[label] || { n: 0 }).n;
      put('avoid', label, Math.round(100 * (m.n + 1) / (m.n + h + 2)), m.n);
    });
    Object.entries(acts).forEach(([label, a]) => {
      if (a.qn < 2) return;
      const mean = a.sum / a.qn, delta = mean - overall, conf = a.qn / (a.qn + 2);
      if (delta >= 0.3) put('works', label, Math.round(clamp(50 + delta * 20 * (0.5 + conf), 0, 100)), a.qn);
      if (delta <= -0.5) put('avoid', label, Math.round(clamp(50 - delta * 20 * (0.5 + conf), 0, 100)), a.qn);
    });
    return Object.values(out).filter(i => i.evidence_count >= 2 && i.score >= 60);
  }

  /* ---------- Plain-language patterns ------------------------------- */
  function sentences(entries, phaseName) {
    const out = [];
    const rated = withQ(entries);
    if (rated.length < 5) return ['Log at least five entries and patterns will begin to appear here.'];
    const overall = avg(rated.map(quality));
    const acts = tally(entries, 'activities');

    const best = Object.entries(acts).filter(([, a]) => a.qn >= 3)
      .map(([l, a]) => [l, a.sum / a.qn, a.qn]).sort((x, y) => y[1] - x[1])[0];
    if (best && best[1] >= overall + 0.3) out.push(`${best[0]} often creates positive outcomes (average ${best[1].toFixed(1)}/5 across ${best[2]} entries).`);

    // low-mood days
    const low = entries.filter(e => e.mood && e.mood <= 2 && e.day_quality);
    const lowActs = tally(low, 'activities');
    Object.entries(lowActs).filter(([, a]) => a.qn >= 2 && a.sum / a.qn >= 3.5)
      .sort((x, y) => y[1].sum / y[1].qn - x[1].sum / x[1].qn).slice(0, 2)
      .forEach(([l]) => out.push(`${l} seems effective on lower-mood days.`));

    // phase-specific
    ['menstrual', 'follicular', 'ovulatory', 'luteal'].forEach(ph => {
      const sub = entries.filter(e => e.phase === ph);
      const a = tally(sub, 'activities');
      const top = Object.entries(a).filter(([, v]) => v.qn >= 2).map(([l, v]) => [l, v.sum / v.qn])
        .sort((x, y) => y[1] - x[1])[0];
      if (top && top[1] >= overall + 0.4) out.push(`During ${phaseName(ph)}, ${top[0].toLowerCase()} has gone especially well.`);
    });

    // friction
    const args = entries.filter(e => e.argument);
    if (args.length >= 2) {
      const night = args.filter(e => e.argument_time === 'night').length;
      if (night >= 2 && night / args.length >= 0.5) out.push('Serious conversations late at night have led to friction. Try raising them in the daytime.');
      const rate = args.length / entries.length;
      ['menstrual', 'follicular', 'ovulatory', 'luteal'].forEach(ph => {
        const sub = entries.filter(e => e.phase === ph);
        if (sub.length >= 4) {
          const r = sub.filter(e => e.argument).length / sub.length;
          if (r >= 2 * rate && r >= 0.25) out.push(`Conversations have been harder during ${phaseName(ph)}. Plan to listen first and keep topics light.`);
        }
      });
    }
    return out.length ? out.slice(0, 6) : ['No strong patterns yet. Keep logging and try different activities.'];
  }

  /* ---------- Conflict Radar (about YOUR behaviour) ----------------- */
  function radar(entries, c, phaseName) {
    const today = D.todayISO();
    const info = c.late ? MP.CONTENT.late : MP.CONTENT.phases[c.phase];
    let risk = (info.conditions || 0) * 15;
    const reasons = [];
    if (info.conditions >= 2) reasons.push(`Conditions in ${phaseName(c.key)} call for extra patience.`);

    const recent = entries.filter(e => D.diff(e.entry_date, today) <= 7 && D.diff(e.entry_date, today) >= 0);
    const recentArgs = recent.filter(e => e.argument);
    if (recentArgs.length) { risk += Math.min(36, recentArgs.length * 12); reasons.push(`${recentArgs.length} friction entr${recentArgs.length === 1 ? 'y' : 'ies'} in the last week.`); }
    const recentMiss = recent.reduce((n, e) => n + (e.missteps || []).length, 0);
    if (recentMiss >= 3) { risk += 10; reasons.push('Several missteps logged recently.'); }
    const last3 = withQ(entries).slice(0, 3).map(quality);
    if (last3.length === 3 && avg(last3) <= 2.5) { risk += 15; reasons.push('Recent days were rated low.'); }
    risk = clamp(risk, 0, 100);

    const level = risk < 25 ? 'Clear' : risk < 50 ? 'Watch' : 'Careful';
    const tips = (info.radar || MP.CONTENT.phases[c.phase].radar).slice();
    if (c.late) tips.push('Prepare supplies and lighten the week. Prevention is the best conflict tool.');
    if (recentArgs.some(e => D.diff(e.entry_date, today) <= 3)) tips.unshift('There was friction recently. A calm, specific apology or a gentle check-in may help.');

    // history in this phase
    const inPhase = entries.filter(e => e.phase === c.phase);
    const h = tally(inPhase, 'helped'), m = tally(inPhase, 'missteps');
    const topH = Object.entries(h).sort((a, b) => b[1].n - a[1].n)[0];
    const topM = Object.entries(m).sort((a, b) => b[1].n - a[1].n)[0];
    const history = [];
    if (topH && topH[1].n >= 2) history.push(`Historically, "${topH[0].toLowerCase()}" has worked well during ${phaseName(c.key)}.`);
    if (topM && topM[1].n >= 2) history.push(`Watch out: "${topM[0].toLowerCase()}" has gone badly during ${phaseName(c.key)}.`);
    if (!history.length) history.push('Not enough history for this phase yet. Keep logging what works and what does not.');

    return { risk, level, reasons, tips, history };
  }

  /* ---------- Daily missions --------------------------------------- */
  function dailyMissions(dateISO, c, customs) {
    const catalog = MP.CONTENT.missions.map(m => Object.assign({}, m, { title: m.t, desc: m.d, category: m.c }));
    const custom = (customs || []).filter(m => m.active).map(m => ({
      key: 'custom:' + m.id, id: m.id, title: m.title, desc: m.description || '', category: m.category || 'custom', xp: m.xp, phases: m.phase ? [m.phase] : null
    }));
    const fitsPhase = m => !m.phases || m.phases.includes(c.phase) || (c.late && m.phases.includes('luteal'));
    const pool = catalog.concat(custom).filter(fitsPhase);
    const order = m => MP.hash(dateISO + '|' + m.key);
    const sorted = pool.slice().sort((a, b) => order(a) - order(b));
    const picks = [];
    const specific = sorted.filter(m => m.phases);
    if (specific.length) picks.push(specific[0]);
    const customPick = sorted.find(m => m.key.startsWith('custom:') && !picks.includes(m));
    if (customPick) picks.push(customPick);
    sorted.filter(m => !m.phases && !m.key.startsWith('custom:')).forEach(m => {
      if (picks.length < 3 && !picks.some(p => p.category === m.category)) picks.push(m);
    });
    sorted.forEach(m => { if (picks.length < 3 && !picks.includes(m)) picks.push(m); });
    return picks.slice(0, 3);
  }

  /* ---------- Important dates -------------------------------------- */
  function nextOccurrence(d, today) {
    if (!d.recurring) return d.event_date;
    const y = parseInt(today.slice(0, 4), 10);
    for (const yy of [y, y + 1]) {
      const cand = `${yy}-${d.event_date.slice(5, 10)}`;
      if (D.diff(today, cand) >= 0) return cand;
    }
    return d.event_date;
  }

  function upcomingDates(dates, today, horizon) {
    horizon = horizon || 90;
    return dates.map(d => {
      const date = nextOccurrence(d, today);
      const days = D.diff(today, date);
      const thresholds = (d.remind_days && d.remind_days.length ? d.remind_days : [60, 30, 14, 7, 1]).slice().sort((a, b) => b - a);
      const inWindow = days >= 0 && days <= thresholds[0];
      const years = d.recurring ? parseInt(date.slice(0, 4), 10) - parseInt(d.event_date.slice(0, 4), 10) : null;
      return Object.assign({}, d, { date, days, inWindow, years });
    }).filter(d => d.days >= 0 && d.days <= horizon).sort((a, b) => a.days - b.days);
  }

  function staleInventory(items, today) {
    return items.filter(i => i.restock_days).map(i => ({
      item: i, since: i.last_purchased ? D.diff(i.last_purchased, today) : null
    })).filter(x => x.since == null || x.since > x.item.restock_days);
  }

  /* ---------- Gamification ------------------------------------------ */
  const LEVELS = ['Rookie', 'Apprentice', 'Steady', 'Ally', 'Guardian', 'Anchor', 'Legend'];
  function level(xp) {
    const lv = Math.floor(Math.sqrt(xp / 60)) + 1;
    const floor = 60 * (lv - 1) ** 2, ceil = 60 * lv ** 2;
    return { lv, name: LEVELS[Math.min(LEVELS.length - 1, lv - 1)], xp, into: xp - floor, span: ceil - floor, pct: Math.round(((xp - floor) / (ceil - floor)) * 100) };
  }

  function streak(history, today) {
    const days = new Set(history.filter(h => !String(h.mission_key).startsWith('lesson:')).map(h => h.mission_date));
    let cur = days.has(today) ? today : D.add(today, -1), n = 0;
    while (days.has(cur)) { n++; cur = D.add(cur, -1); }
    return n;
  }

  function badges(ctx) {
    const h = ctx.history, e = ctx.entries;
    const has = k => h.some(x => x.mission_key === k);
    return [
      { id: 'first', name: 'First Mission', ok: h.some(x => !String(x.mission_key).startsWith('lesson:')), tip: 'Complete any mission' },
      { id: 'streak7', name: 'Seven-Day Streak', ok: ctx.streak >= 7, tip: 'Complete a mission 7 days in a row' },
      { id: 'journal30', name: 'Faithful Logger', ok: e.length >= 30, tip: 'Write 30 journal entries' },
      { id: 'student', name: 'Student', ok: h.some(x => String(x.mission_key).startsWith('lesson:')), tip: 'Finish a training lesson' },
      { id: 'scholar', name: 'Scholar', ok: h.filter(x => String(x.mission_key).startsWith('lesson:')).length >= 10, tip: 'Finish 10 lessons' },
      { id: 'repair', name: 'Repairer', ok: has('apology-repair'), tip: 'Complete the repair mission' },
      { id: 'planner', name: 'Planner', ok: ctx.plannedDates >= 3, tip: 'Plan 3 dates' }
    ];
  }

  /* ---------- Analytics --------------------------------------------- */
  function analytics(ctx) {
    const today = ctx.today || D.todayISO();
    const since = D.add(today, -29);
    const entries = ctx.entries.filter(e => e.entry_type !== 'recovery' && e.entry_date >= since);
    const allRated = withQ(ctx.entries.filter(e => e.entry_date >= since));
    const days = new Set(entries.map(e => e.entry_date)).size;
    const journal = round((days / 30) * 100);

    const done = ctx.history.filter(h => h.mission_date >= since && !String(h.mission_key).startsWith('lesson:')).length;
    const missions = round(clamp((done / 90) * 100, 0, 100));

    const q = avg(withQ(entries).map(quality));
    const argDays = new Set(entries.filter(e => e.argument).map(e => e.entry_date)).size;
    const argRate = days ? argDays / days : 0;
    const health = q == null ? null : round(0.65 * ((q - 1) / 4) * 100 + 0.35 * (1 - argRate) * 100);

    const helpedN = entries.reduce((n, e) => n + (e.helped || []).length, 0);
    const missN = entries.reduce((n, e) => n + (e.missteps || []).length, 0);
    const communication = (!days) ? null : round(0.5 * (helpedN + missN ? helpedN / (helpedN + missN) : 0.5) * 100 + 0.5 * (1 - argRate) * 100);

    const rated = ctx.inventory.filter(i => i.rating_count > 0 && i.success_score != null);
    const gift = rated.length ? round(((avg(rated.map(i => Number(i.success_score))) - 1) / 4) * 100) : null;

    const trackable = ctx.inventory.filter(i => i.restock_days).length;
    const stale = staleInventory(ctx.inventory, today).length;
    const readiness = trackable ? ((trackable - stale) / trackable) * 100 : 100;
    const lessons = ctx.history.filter(h => h.mission_date >= since && String(h.mission_key).startsWith('lesson:')).length;
    const learning = clamp((lessons / 10) * 100, 0, 100);

    const support = round(0.35 * missions + 0.25 * journal + 0.2 * (communication == null ? 50 : communication) + 0.1 * readiness + 0.1 * learning);

    // favourite activities (all time, from rated entries)
    const a = tally(ctx.entries, 'activities');
    const favourites = Object.entries(a).filter(([, v]) => v.qn >= 1)
      .map(([label, v]) => ({ label, avg: v.sum / v.qn, n: v.qn }))
      .sort((x, y) => y.avg - x.avg || y.n - x.n).slice(0, 6);

    // weekly trends — 12 weeks, oldest first
    const weeks = [];
    for (let i = 0; i < 12; i++) {
      const end = D.add(today, -(11 - i) * 7), start = D.add(end, -6);
      const we = ctx.entries.filter(e => e.entry_date >= start && e.entry_date <= end);
      const wh = ctx.history.filter(h => h.mission_date >= start && h.mission_date <= end && !String(h.mission_key).startsWith('lesson:'));
      weeks.push({ label: D.short(start), quality: round(avg(withQ(we).map(quality)), 1), missions: wh.length, entries: we.length });
    }

    return { support, health, journal, missions, communication, gift, favourites, weeks, avgQuality: q, argDays, entryDays: days, helpedN, missN, ratedAll: allRated.length };
  }

  return { handbook, sentences, radar, dailyMissions, upcomingDates, nextOccurrence, staleInventory, level, streak, badges, analytics, tally, avg };
})();
