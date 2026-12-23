/* Moonlight Protocol — analytics dashboards. Scores are 0-100 and computed on the last 30 days. */
MP.boot({ page: "analytics" }, async ctx => {
  const { $, esc, ui } = MP, today = MP.today(), since = MP.addDays(today, -29);
  const [entries, missions, gifts, snaps] = await Promise.all([
    MP.db.list("journal_entries", q => q.gte("entry_date", MP.addDays(today, -90)).order("entry_date")), MP.db.list("missions", q => q.gte("mission_date", since)),
    MP.db.list("gift_inventory"), MP.db.list("analytics", q => q.eq("kind", "snapshot").eq("metric", "support_score").order("metric_date"))
  ]);
  const e30 = entries.filter(e => e.entry_date >= since), n = e30.length, pct = (a, b) => (b ? (a / b) * 100 : 0);
  const consistency = pct(n, 30), mission = pct(missions.filter(m => m.status === "done").length, missions.length);
  const outs = e30.filter(e => e.outcome).map(e => e.outcome), outPct = outs.length ? ((MP.avg(outs) - 1) / 4) * 100 : null;
  const argRate = n ? e30.filter(e => e.had_argument).length / n : 0, posRate = n ? e30.filter(e => e.positive_moment).length / n : 0;
  const actionRate = n ? e30.filter(e => (e.support_actions || []).length).length / n : 0;
  const rated = gifts.filter(g => g.success_score != null), giftEff = rated.length ? MP.avg(rated.map(g => g.success_score)) : null;
  const comm = n >= 3 ? Math.round(60 * (1 - argRate) + 40 * posRate) : null;
  const health = n >= 3 && outPct != null ? Math.round(0.6 * outPct + 0.25 * (1 - argRate) * 100 + 0.15 * posRate * 100) : null;
  const support = Math.round(0.4 * mission + 0.3 * consistency + 0.2 * actionRate * 100 + 0.1 * (giftEff == null ? 50 : giftEff));

  const T = [["Support score", support, "missions 40 · journal 30 · actions 20 · gifts 10"], ["Relationship health", health, "day ratings 60 · calm days 25 · positive moments 15"], ["Journal consistency", Math.round(consistency), `${n} of the last 30 days`], ["Mission completion", Math.round(mission), `${missions.filter(m => m.status === "done").length} of ${missions.length} missions`], ["Communication", comm, "calm days 60 · positive moments 40"], ["Gift effectiveness", giftEff == null ? null : Math.round(giftEff), rated.length + " rated items"]];
  $("#tiles").innerHTML = T.map(t => `<div class="card">${ui.stat(t[0], t[1], t[2], t[1])}</div>`).join("");
  if (n < 3) $("#note").textContent = "Scores that depend on the journal appear after three entries in the last 30 days.";

  /* weekly trend (12 weeks) */
  const wk = [], lab = [];
  for (let i = 11; i >= 0; i--) {
    const to = MP.addDays(today, -7 * i), from = MP.addDays(to, -6), es = entries.filter(e => e.entry_date >= from && e.entry_date <= to), o = es.filter(e => e.outcome).map(e => e.outcome);
    wk.push({ q: o.length ? ((MP.avg(o) - 1) / 4) * 100 : null, c: (es.length / 7) * 100 }); lab.push(MP.fmtShort(to));
  }
  $("#trend").innerHTML = ui.line([{ name: "Day quality", values: wk.map(w => w.q), color: "var(--blue)" }, { name: "Journal consistency", values: wk.map(w => w.c), color: "var(--good)" }], lab);

  /* favourite activities */
  const st = MP.engine.stats(entries), fav = Object.entries(st).filter(([, s]) => s.n >= 2).map(([l, s]) => ({ label: l, value: MP.engine.score(s.n, s.sum), n: s.n })).sort((a, b) => b.value - a.value).slice(0, 8);
  $("#favs").innerHTML = fav.length ? ui.hbars(fav) : ui.empty("Tag activities in the journal. Top performers show up here.");
  $("#gifts").innerHTML = rated.length ? ui.hbars(rated.sort((a, b) => b.success_score - a.success_score).slice(0, 8).map(g => ({ label: g.name, value: g.success_score }))) : ui.empty("Log reactions in the Inventory to see effectiveness.");

  /* snapshots: store today, then show support score history */
  try {
    await MP.sb.from("analytics").delete().eq("kind", "snapshot").eq("metric_date", today);
    const rows = [["support_score", support], ["relationship_health", health], ["journal_consistency", consistency], ["mission_completion", mission], ["communication", comm], ["gift_effectiveness", giftEff]].filter(r => r[1] != null).map(r => MP.own({ kind: "snapshot", metric: r[0], metric_date: today, value: Math.round(r[1]) }));
    await MP.db.insert("analytics", rows);
    const hist = snaps.filter(s => s.metric_date !== today).concat([{ metric_date: today, value: support }]);
    $("#history").innerHTML = hist.length > 1 ? ui.line([{ name: "Support score", values: hist.map(h => +h.value), color: "var(--blue)" }], hist.map(h => MP.fmtShort(h.metric_date))) : ui.empty("History builds up as you visit this page on different days.");
  } catch (e) { console.warn(e); $("#history").innerHTML = ui.empty("History unavailable."); }
});
