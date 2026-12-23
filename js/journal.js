/* Moonlight Protocol — relationship journal with pattern detection. */
MP.boot({ page: "journal" }, async ctx => {
  const { $, esc, ui } = MP;
  let entries = [];
  const load = async () => (entries = await MP.db.list("journal_entries", q => q.order("entry_date", { ascending: false }).limit(400)));
  await load();

  function form(date) {
    const e = entries.find(x => x.entry_date === date) || {}, own = (arr, base) => (arr || []).filter(x => !base.includes(x)).join(", ");
    $("#formCard").innerHTML = `<h2>${e.id ? "Edit entry" : "New entry"} ${e.cycle_phase ? ui.pill(MP.phaseName(e.cycle_phase)) : ""}</h2>
    <form id="jf" class="fields">
      ${ui.field("Date", `<input type="date" name="entry_date" max="${MP.today()}" value="${date}" required>`)}
      ${ui.group("Mood observed (what you noticed, not assumed)", ui.radioChips("mood", MPC.MOODS, e.mood))}
      ${ui.group("How did the day go overall?", ui.rating("outcome", e.outcome))}
      ${ui.group("Activities together", ui.chips("activities", MPC.ACTIVITIES, e.activities || []))}
      ${ui.field("Other activities (comma-separated)", `<input name="activities_other" value="${esc(own(e.activities, MPC.ACTIVITIES))}">`)}
      ${ui.group("What I did for her / how I showed up", ui.chips("support_actions", MPC.SUPPORT_ACTIONS, e.support_actions || []))}
      ${ui.field("Other actions (comma-separated)", `<input name="support_other" value="${esc(own(e.support_actions, MPC.SUPPORT_ACTIONS))}">`)}
      <label class="check"><input type="checkbox" data-bool name="had_argument" ${e.had_argument ? "checked" : ""}><span>There was tension or an argument today</span></label>
      ${ui.field("What was it about?", `<input name="argument_topic" value="${esc(e.argument_topic || "")}" placeholder="e.g. weekend plans">`)}
      <label class="check"><input type="checkbox" data-bool name="positive_moment" ${e.positive_moment ? "checked" : ""}><span>There was a positive moment</span></label>
      ${ui.field("The moment", `<input name="positive_text" value="${esc(e.positive_text || "")}">`)}
      ${ui.field("Notes", `<textarea name="note">${esc(e.note || "")}</textarea>`)}
      <div class="row"><button class="btn primary">Save entry</button>${e.id ? `<button type="button" class="btn danger" id="delJ">Delete</button>` : ""}</div>
    </form>`;
    $("#jf").elements.entry_date.onchange = ev => ev.target.value && form(ev.target.value);
    $("#jf").onsubmit = async ev => {
      ev.preventDefault(); const o = ui.formObj(ev.target), st = MP.cycle.state(ctx.cycles, ctx.profile, o.entry_date);
      const merge = (a, extra) => [...new Set([...(a || []), ...MP.csv(extra)])];
      try {
        await MP.db.upsert("journal_entries", MP.own({
          entry_date: o.entry_date, mood: o.mood || null, outcome: o.outcome ? +o.outcome : null,
          activities: merge(o.activities, o.activities_other), support_actions: merge(o.support_actions, o.support_other),
          had_argument: !!o.had_argument, argument_topic: o.argument_topic || null, positive_moment: !!o.positive_moment, positive_text: o.positive_text || null,
          note: o.note || null, cycle_phase: st ? st.phase : null, cycle_day: st ? st.day : null
        }), "user_id,entry_date");
        await load(); await MP.engine.refreshInsights(entries).catch(console.warn);
        MP.toast("Entry saved", "good"); form(MP.today()); side();
      } catch (err) { MP.fail(err); }
    };
    const d = $("#delJ"); if (d) d.onclick = async () => { if (!confirm("Delete this entry?")) return; await MP.db.remove("journal_entries", e.id); await load(); form(MP.today()); side(); };
  }

  function side() {
    const pat = MP.engine.patterns(entries);
    $("#patternsCard").innerHTML = `<h2>Patterns detected</h2>${pat.length ? ui.list(pat) : ui.empty("Patterns appear after a few rated entries. Rate each day and tag activities.")}`;
    const last30 = entries.filter(e => e.entry_date >= MP.addDays(MP.today(), -29)).length;
    $("#streakCard").innerHTML = `<div class="row between"><div class="stat"><span class="tag">Last 30 days</span><b>${last30}/30</b></div><div style="flex:1;margin-left:20px">${ui.bar((last30 / 30) * 100)}</div></div>`;
    $("#recentCard").innerHTML = `<h2>Recent entries</h2>${entries.length ? `<div class="stack">${entries.slice(0, 12).map(e => `<div class="item"><div><h3>${MP.fmt(e.entry_date)} ${e.outcome ? ui.pill(e.outcome + "/5", ui.cls((e.outcome - 1) * 25)) : ""} ${e.had_argument ? ui.pill("tension", "warn") : ""} ${e.positive_moment ? ui.pill("positive", "good") : ""}</h3>
      <div class="meta">${esc([e.mood, ...(e.activities || []), ...(e.support_actions || [])].filter(Boolean).join(" · "))}</div>${e.note ? `<p class="small" style="margin-top:6px">${esc(e.note)}</p>` : ""}</div><button class="btn sm" data-edit="${e.entry_date}">Edit</button></div>`).join("")}</div>` : ui.empty("No entries yet.")}`;
  }
  $("#recentCard").addEventListener("click", e => { const d = e.target.dataset.edit; if (d) { form(d); scrollTo({ top: 0, behavior: "smooth" }); } });
  form(MP.today()); side();
});
