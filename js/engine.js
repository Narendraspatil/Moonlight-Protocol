/* Moonlight Protocol — intelligence engine: missions, reminders, learned insights, signals, seeding. */
(function () {
  const E = (MP.engine = {});
  const stdPhase = (ctx, date) => { const s = MP.cycle.state(ctx.cycles, ctx.profile, date); return s ? { phase: s.phase, day: s.day } : { phase: null, day: null }; };
  E.phaseOn = stdPhase;

  /* ----- missions ----- */
  E.ensureMissions = async ctx => {
    const today = MP.today();
    let rows = await MP.db.list("missions", q => q.eq("mission_date", today));
    if (rows.length || !ctx.cs) return rows;
    const picks = [...MP.rot(MPC.MISSIONS[ctx.cs.phase], today + "m", 3), ...MP.rot(MPC.MISSIONS.universal, today + "u", 1)];
    rows = await MP.db.upsert("missions", picks.map(m => MP.own({ mission_date: today, title: m[0], description: m[1], category: m[2], points: m[3], phase: ctx.cs.phase, status: "pending" })), "user_id,mission_date,title");
    return rows;
  };

  /* ----- dates ----- */
  E.nextOccurrence = (d, recurring, from = MP.today()) => {
    if (!recurring) return d;
    const [, m, day] = d.split("-").map(Number), y = +from.slice(0, 4);
    let c = `${y}-${String(m).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
    if (c < from) c = `${y + 1}-${String(m).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
    return c;
  };
  E.upcoming = (dates, within = 90) => dates.map(d => { const next = E.nextOccurrence(d.event_date, d.recurring); return Object.assign({}, d, { next, n: MP.diff(MP.today(), next) }); }).filter(d => d.n >= 0 && d.n <= within).sort((a, b) => a.n - b.n);

  /* ----- reminders (gentle, never alarming) ----- */
  E.reminders = (ctx, data) => {
    const out = [], today = MP.today(), hour = new Date().getHours();
    E.upcoming(data.dates || [], 60).forEach(d => {
      const list = d.remind_days && d.remind_days.length ? d.remind_days : [30, 14, 7, 1], max = Math.max(...list);
      if (d.n <= max) out.push({ level: d.n <= 7 ? "high" : "", text: `${d.title} ${d.n === 0 ? "is today" : d.n === 1 ? "is tomorrow" : "is in " + d.n + " days"}. ${d.n > 7 ? "Start thinking about plans or a gift." : "Time to finalise plans."}`, href: "memories.html#dates" });
    });
    (data.gifts || []).filter(g => ["chocolate", "snack", "comfort", "flower"].includes(g.category)).forEach(g => {
      if (g.in_stock === "low" || g.in_stock === "out") out.push({ level: "", text: `Restock: ${g.name} (${g.in_stock}).`, href: "inventory.html" });
      else if (g.in_stock !== "have" && g.last_purchased && MP.diff(g.last_purchased, today) > (g.reminder_days || 21)) out.push({ level: "", text: `${g.name} was last bought ${MP.diff(g.last_purchased, today)} days ago.`, href: "inventory.html" });
    });
    if (ctx.cs && ctx.cs.phase === "premenstrual") out.push({ level: "high", text: "Inventory review suggested: check comforts and favourites are stocked.", href: "inventory.html" });
    (data.memories || []).filter(m => m.remind_on && MP.diff(today, m.remind_on) >= 0 && MP.diff(today, m.remind_on) <= 3).forEach(m => out.push({ level: "", text: `Memory reminder: ${m.title}.`, href: "memories.html" }));
    if (data.journalToday === false && hour >= 18) out.push({ level: "", text: "Evening debrief: log today's observations.", href: "journal.html" });
    return out.slice(0, 8);
  };

  /* ----- learned insights ----- */
  E.score = (n, sum) => Math.round((((sum + 6) / (n + 2) - 1) / 4) * 100); // prior mean 3, weight 2
  E.stats = entries => {
    const map = {};
    for (const e of entries) {
      if (!e.outcome) continue;
      for (const l of new Set([...(e.activities || []), ...(e.support_actions || [])])) {
        const m = (map[l] = map[l] || { n: 0, sum: 0, phase: {}, mood: {} });
        m.n++; m.sum += e.outcome;
        if (e.cycle_phase) { const p = (m.phase[e.cycle_phase] = m.phase[e.cycle_phase] || { n: 0, sum: 0 }); p.n++; p.sum += e.outcome; }
        if (e.mood) { const p = (m.mood[e.mood] = m.mood[e.mood] || { n: 0, sum: 0 }); p.n++; p.sum += e.outcome; }
      }
    }
    return map;
  };
  E.refreshInsights = async entries => {
    const stats = E.stats(entries), existing = await MP.db.list("playbook_insights"), manual = new Set(existing.filter(i => i.source === "manual").map(i => i.label));
    const rows = Object.entries(stats).filter(([l, s]) => s.n >= 2 && !manual.has(l)).map(([label, s]) => {
      const score = E.score(s.n, s.sum);
      return MP.own({ kind: score >= 65 ? "works" : score <= 40 ? "avoid" : "mixed", label, score, evidence_count: s.n, source: "learned", note: `Average day rating ${(s.sum / s.n).toFixed(1)}/5 across ${s.n} days.` });
    });
    if (rows.length) await MP.db.upsert("playbook_insights", rows, "user_id,label");
  };
  E.patterns = entries => {
    const out = [], stats = E.stats(entries), L = Object.entries(stats).filter(([, s]) => s.n >= 2).map(([l, s]) => ({ l, n: s.n, avg: s.sum / s.n, s }));
    L.sort((a, b) => b.avg - a.avg).filter(x => x.avg >= 3.8).slice(0, 3).forEach(x => out.push(`"${x.l}" tends to go well: average day rating ${x.avg.toFixed(1)}/5 across ${x.n} days.`));
    L.sort((a, b) => a.avg - b.avg).filter(x => x.avg <= 2.8).slice(0, 2).forEach(x => out.push(`Days with "${x.l}" scored lower (${x.avg.toFixed(1)}/5 across ${x.n} days). Consider trying something different.`));
    for (const x of L) {
      for (const [m, v] of Object.entries(x.s.mood)) if (v.n >= 2 && v.sum / v.n >= 4) out.push(`"${x.l}" seems effective on days she seems ${m.toLowerCase()} (${v.n} days).`);
      for (const [p, v] of Object.entries(x.s.phase)) if (v.n >= 2 && v.sum / v.n >= 4.2) out.push(`"${x.l}" works well during "${MP.phaseName(p)}" (${v.n} days).`);
    }
    const byPhase = {};
    entries.forEach(e => { if (!e.cycle_phase) return; const p = (byPhase[e.cycle_phase] = byPhase[e.cycle_phase] || { n: 0, a: 0 }); p.n++; if (e.had_argument) p.a++; });
    const worst = Object.entries(byPhase).filter(([, v]) => v.n >= 4 && v.a >= 2).sort((a, b) => b[1].a / b[1].n - a[1].a / a[1].n)[0];
    if (worst) out.push(`Tension has appeared most often during "${MP.phaseName(worst[0])}" (${worst[1].a} of ${worst[1].n} entries). Plan extra patience then.`);
    const topics = {}; entries.filter(e => e.had_argument && e.argument_topic).forEach(e => { const t = e.argument_topic.trim().toLowerCase(); topics[t] = (topics[t] || 0) + 1; });
    const t = Object.entries(topics).sort((a, b) => b[1] - a[1])[0];
    if (t && t[1] >= 2) out.push(`Recurring topic: "${t[0]}" came up ${t[1]} times. Worth a calm, dedicated conversation at a good time.`);
    return [...new Set(out)].slice(0, 9);
  };

  /* ----- signals (secret notifications) ----- */
  E.unreadCount = async () => { const { count } = await MP.sb.from("notifications").select("id", { count: "exact", head: true }).is("read_at", null); return count || 0; };
  E.ensureSignals = async (ctx, data) => {
    if (ctx.settings.notifications_enabled === false || !ctx.cs) return [];
    const th = ctx.settings.theme || "space", T = MPC.THEMES[th], today = MP.today(), hour = new Date().getHours(), rows = [];
    const mk = (cat, key, body) => rows.push(MP.own({ theme: th, category: cat, title: T.hq, body, dedupe_key: `d:${today}:${key}`, channel: "in_app" }));
    const phaseCat = ctx.cs.phase === "premenstrual" ? "prep" : ctx.cs.phase;
    mk(phaseCat, "phase", MP.rot(MPC.NOTIFS[th][phaseCat], today + "p", 1)[0]);
    const lowStock = (data.gifts || []).some(g => g.in_stock === "low" || g.in_stock === "out");
    if (lowStock || ctx.cs.phase === "premenstrual") mk("supply", "supply", MP.rot(MPC.NOTIFS[th].supply, today + "s", 1)[0]);
    else if (MP.hash(today) % 2) mk("connect", "connect", MP.rot(MPC.NOTIFS[th].connect, today + "c", 1)[0]);
    if (hour >= 18) mk("review", "review", MP.rot(MPC.NOTIFS[th].review, today + "r", 1)[0]);
    E.upcoming(data.dates || [], 30).filter(d => [30, 14, 7, 3, 1, 0].includes(d.n)).forEach(d => mk("marker", "mark:" + d.id + ":" + d.n, `${T.marker}: ${d.title} ${d.n === 0 ? "today" : "in " + d.n + " day" + (d.n > 1 ? "s" : "")}.`));
    const inserted = await MP.db.upsert("notifications", rows, "user_id,dedupe_key", true);
    if (ctx.settings.browser_alerts && window.Notification && Notification.permission === "granted") inserted.slice(0, 2).forEach(n => new Notification(n.title, { body: n.body, icon: "assets/moon.svg", tag: n.dedupe_key }));
    return inserted;
  };

  /* ----- seeding (called by onboarding / settings) ----- */
  E.seedInsights = () => MP.db.upsert("playbook_insights", [
    ...MPC.SEED_INSIGHTS.works.map(l => MP.own({ kind: "works", label: l, score: 50, evidence_count: 0, source: "seed", note: "Starter guidance. Log journal days to test it." })),
    ...MPC.SEED_INSIGHTS.avoid.map(l => MP.own({ kind: "avoid", label: l, score: 50, evidence_count: 0, source: "seed", note: "Starter guidance. Log journal days to test it." }))
  ], "user_id,label", true);
  E.seedEmailTemplates = () => MP.db.upsert("email_templates", Object.keys(MPC.THEMES).flatMap(t => MPC.buildEmailTemplates(t)).map(r => MP.own(r)), "user_id,kind,theme", true);
  E.seedInventory = async favs => {
    const map = [["chocolate", "chocolate"], ["snacks", "snack"], ["flowers", "flower"], ["drinks", "comfort"], ["comfort", "comfort"]];
    const rows = [];
    for (const [k, cat] of map) for (const name of (favs[k] || []).slice(0, 5)) rows.push(MP.own({ name, category: cat, in_stock: "unknown", notes: "Added from favourites." }));
    if (rows.length) await MP.db.insert("gift_inventory", rows);
  };
})();
