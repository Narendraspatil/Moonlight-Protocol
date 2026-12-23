/* Moonlight Protocol — date planner: ranks ideas by phase energy, preferences and journal history. */
MP.boot({ page: "dates" }, async ctx => {
  const { $, esc, ui } = MP, cs = ctx.cs, favs = ctx.prefs.favorites || {};
  const entries = await MP.db.list("journal_entries", q => q.limit(400)), stats = MP.engine.stats(entries);
  const want = cs ? MPC.PHASE_ENERGY[cs.phase] : "mid", order = ["low", "mid", "high"];
  const ranked = MPC.DATE_IDEAS.map(d => {
    let score = 40, why = [];
    const gap = Math.abs(order.indexOf(d.energy) - order.indexOf(want));
    if (gap === 0) { score += 30; why.push("Matches today's likely energy"); } else if (gap === 1) { score += 12; why.push("Reasonable fit for the current pace"); }
    if (d.pref && (favs[d.pref] || []).length) { score += 12; why.push(`Uses her favourites: ${favs[d.pref].slice(0, 2).join(", ")}`); }
    const s = stats[d.tag]; if (s && s.n >= 2) { const avg = s.sum / s.n; score += Math.round((avg - 3) * 9); why.push(`Your journal: ${avg.toFixed(1)}/5 across ${s.n} days`); }
    return Object.assign({}, d, { score: Math.max(5, Math.min(99, score)), why });
  }).sort((a, b) => b.score - a.score);

  $("#tip").innerHTML = cs ? `<p>Suggestions lean <b>${want === "low" ? "cosy and low-effort" : want === "mid" ? "relaxed with a little adventure" : "social and active"}</b> right now. They are starting points: ask what she feels like.</p>` : "";
  $("#ideas").innerHTML = ranked.map(d => `<div class="card"><div class="row between"><h2 style="margin:0">${esc(d.title)}</h2><span class="pill blue">${d.score}% fit</span></div><p class="muted">${esc(d.desc)}</p>${d.pref && (favs[d.pref] || [])[0] ? `<p class="small">Her ${esc(d.pref)}: ${esc(favs[d.pref].slice(0, 3).join(", "))}</p>` : ""}<div class="chips">${d.why.map(w => ui.pill(w)).join("")}</div>${ui.bar(d.score)}<p style="margin-top:12px"><button class="btn sm" data-plan="${d.id}">Plan it</button></p></div>`).join("");
  $("#ideas").addEventListener("click", e => {
    const id = e.target.dataset.plan; if (!id) return; const d = ranked.find(x => x.id === id);
    ui.modal(`Plan: ${d.title}`, ui.field("When", `<input type="date" name="d" required min="${MP.today()}" value="${MP.addDays(MP.today(), 3)}">`) + ui.field("Notes (place, time, bookings)", `<textarea name="n"></textarea>`), async o => {
      await MP.db.insert("important_dates", { title: `Date: ${d.title}`, kind: "event", event_date: o.d, recurring: false, remind_days: [3, 1, 0], notes: o.n || null }); MP.toast("Planned. You will get reminders.", "good");
    }, "Add to calendar");
  });
});
