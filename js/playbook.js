/* Moonlight Protocol — Today's Playbook, Partner Handbook, Conflict Radar. */
MP.boot({ page: "playbook" }, async ctx => {
  const { $, esc, ui } = MP, cs = ctx.cs, today = MP.today(), favs = ctx.prefs.favorites || {}, sp = ctx.prefs.support_prefs || [];
  const [insights, entries] = await Promise.all([MP.db.list("playbook_insights", q => q.order("score", { ascending: false })), MP.db.list("journal_entries", q => q.order("entry_date", { ascending: false }).limit(400))]);
  ui.tabs($("#tabs"));

  /* ---------- TODAY ---------- */
  function today_() {
    if (!cs) return ($("#tab-today").innerHTML = ui.empty("Set your timeline in Settings to generate a playbook."));
    const c = MPC.PHASE_CONTENT[cs.phase], personal = [];
    if (favs.drinks && favs.drinks[0]) personal.push(`Offer ${favs.drinks[0]}.`);
    if (favs.chocolate && favs.chocolate[0]) personal.push(`Have ${favs.chocolate[0]} ready.`);
    if (favs.snacks && favs.snacks[0]) personal.push(`Snack idea: ${favs.snacks[0]}.`);
    if (favs.movies && favs.movies[0]) personal.push(`Easy evening: put on ${favs.movies[0]}.`);
    if (favs.comfort && favs.comfort[0]) personal.push(`Comfort activity she likes: ${favs.comfort[0]}.`);
    const map = { "Wants listening": "She has said she values listening: lead with it.", "Wants solutions": "She has said she likes solutions. Still ask first: \"ideas or just listening?\"", "Wants space": "She has said she values space: offer it kindly, stay reachable.", "Wants hugs": "She has said hugs help: offer one, and respect a no.", "Wants distraction": "She has said distraction helps: suggest something light and fun.", "Wants practical help": "She has said practical help matters: take a task off her list.", "Wants reassurance": "She has said reassurance helps: say it out loud." };
    sp.forEach(s => map[s] && personal.push(map[s]));
    const learned = insights.filter(i => i.kind === "works" && i.source === "learned").slice(0, 3).map(i => `From your journal: "${i.label}" tends to go well (score ${i.score}).`);
    const avoidL = insights.filter(i => i.kind === "avoid" && i.source === "learned").slice(0, 2).map(i => `From your journal: go easy on "${i.label}" (score ${i.score}).`);
    $("#tab-today").innerHTML = `<div class="card"><div class="row between"><div><p class="tag">${esc(ctx.profile.partner_nickname || "Her")} · today</p><h2 style="margin:4px 0 0;font-size:20px">${esc(MP.phaseName(cs.phase))} · day ${cs.dayInPhase} of ${cs.phaseLen}</h2></div>${ui.pill(MP.theme().name, "blue")}</div>
      ${MP.stealth() ? `<p class="mono small" style="color:var(--blue);margin-top:10px">${esc(MP.theme().codes[cs.phase].signal)}</p>` : ""}</div>
      <div class="grid cols-2"><div class="card"><h2>What to do</h2>${ui.list(c.do, "do")}</div><div class="card"><h2>What to avoid</h2>${ui.list([...c.avoid, ...avoidL], "avoid")}</div></div>
      <div class="grid cols-2"><div class="card"><h2>Conversation ideas</h2>${ui.list(c.conv)}</div><div class="card"><h2>Support suggestions</h2>${ui.list([...c.support, ...personal, ...learned])}</div></div>
      <div class="card"><h2>Why these recommendations exist</h2><p>${esc(c.why)}</p>${!MP.stealth() ? `<p class="muted">${esc(c.whyReal)}</p>` : ""}<p class="small muted">These are conditions and your own behaviour, not claims about her feelings. When in doubt, ask her.</p></div>`;
  }

  /* ---------- HANDBOOK ---------- */
  function handbook() {
    const sect = (kind, title, mark) => { const l = insights.filter(i => i.kind === kind); return `<div class="card"><h2>${title}</h2>${l.length ? `<div class="stack">${l.map(i => `<div class="item"><div style="flex:1"><h3>${mark} ${esc(i.label)}</h3><div class="meta">${esc(i.note || "")} ${i.source === "seed" ? "· starter" : i.source === "manual" ? "· added by you" : "· learned · " + i.evidence_count + " days"}</div><div style="margin-top:8px;max-width:260px">${ui.bar(i.score)}</div></div><div class="row"><span class="mono">${i.score}</span><button class="btn sm ghost" data-del="${i.id}" aria-label="Remove">✕</button></div></div>`).join("")}</div>` : ui.empty("Nothing here yet.")}</div>`; };
    $("#tab-handbook").innerHTML = `<div class="row between" style="margin-bottom:14px"><p class="muted" style="margin:0">Scores run 0–100 and sharpen as you log journal days. Starter items stay at 50 until tested.</p><button class="btn" id="addIns">Add insight</button></div>
      <div class="grid cols-2">${sect("works", "What works well", "✓")}${sect("avoid", "What usually does not", "✗")}</div>${sect("mixed", "Mixed results", "~")}`;
    $("#addIns").onclick = () => ui.modal("Add an insight", ui.field("What", `<input name="label" required>`) + ui.field("Type", `<select name="kind"><option value="works">Works well</option><option value="avoid">Usually does not</option></select>`) + ui.field("Note", `<input name="note">`), async o => {
      insights.push(await MP.db.upsert("playbook_insights", MP.own({ label: o.label, kind: o.kind, note: o.note || null, score: o.kind === "works" ? 60 : 40, source: "manual", evidence_count: 0 }), "user_id,label").then(r => r[0])); insights.sort((a, b) => b.score - a.score); handbook();
    });
  }
  $("#tab-handbook").addEventListener("click", async e => { const id = e.target.dataset.del; if (!id) return; await MP.db.remove("playbook_insights", id); insights.splice(insights.findIndex(i => i.id === id), 1); handbook(); });

  /* ---------- RADAR ---------- */
  function radar() {
    if (!cs) return ($("#tab-radar").innerHTML = ui.empty("Set your timeline in Settings."));
    const hr = new Date().getHours(), notes = []; let score = 75;
    const recentArg = entries.find(e => e.had_argument && MP.diff(e.entry_date, today) <= 3);
    if (hr >= 22 || hr < 6) { score -= 25; notes.push(["bad", "It is late. Serious topics usually land better earlier in the day, when both of you are rested."]); }
    else if (hr >= 18) { score -= 5; notes.push(["", "Evening: check that you have both eaten and are not rushed before starting anything heavy."]); }
    if (recentArg) { score -= 15; notes.push(["warn", `There was tension on ${MP.fmtShort(recentArg.entry_date)}. Consider repairing first: a sincere apology or small gesture before raising anything new.`]); }
    if (["menstrual", "premenstrual"].includes(cs.phase)) { score -= 10; notes.push(["", "Her energy may be lower right now. Ask permission before a serious topic: \"Is now a good time?\" Keep it short and warm."]); }
    else notes.push(["good", "Conditions may suit a calm conversation. Still ask permission and listen first."]);
    const ph = entries.filter(e => e.cycle_phase === cs.phase);
    if (ph.length >= 4) { const a = ph.filter(e => e.had_argument).length, all = Math.round((entries.filter(e => e.had_argument).length / entries.length) * 100), mine = Math.round((a / ph.length) * 100); notes.push([mine > all ? "warn" : "good", `Historically in your journal, ${mine}% of days in this phase had tension vs ${all}% overall. ${mine > all ? "Patient, low-pressure conversations are the better bet right now." : "Patient conversations have worked well here."}`]); }
    if (sp.includes("Wants solutions")) notes.push(["", "She has said she likes solutions. Ask first: \"Do you want ideas, or should I just listen?\""]);
    else notes.push(["", "Listening may be more effective than problem-solving right now. Offer ideas only when asked."]);
    score = Math.max(5, Math.min(100, score));
    $("#tab-radar").innerHTML = `<div class="grid cols-2"><div class="card"><h2>Conversation conditions</h2>${ui.ring(score, { big: score, small: "readiness", size: 150 })}<p class="small muted" style="text-align:center;margin-top:10px">About timing and your approach, not her feelings.</p></div>
      <div class="card"><h2>Radar readings</h2><ul class="list">${notes.map(n => `<li class="${n[0] === "bad" || n[0] === "warn" ? "high" : ""}"><span class="dot"></span><span>${esc(n[1])}</span></li>`).join("")}</ul></div></div>
      <div class="grid cols-2"><div class="card"><h2>Pre-flight checklist (about you)</h2><div class="stack">${["Am I calm, or am I carrying frustration from elsewhere?", "Have we both eaten and are we not rushed?", "Am I ready to listen for at least five minutes before replying?", "Do I know the one thing I want to say?", "Can I say it without blame (\"I feel... when...\")?", "Am I willing to pause if it gets heated?"].map(t => `<label class="check"><input type="checkbox"><span>${esc(t)}</span></label>`).join("")}</div></div>
      <div class="card"><h2>Scripts</h2>${ui.list(["Opening: \"I would like to talk about something. Is now a good time?\"", "Start soft: \"I care about this, and I want us to feel good about it.\"", "If it heats up: \"I want to get this right. Can we take 20 minutes and come back?\"", "Repair: \"I am sorry for my part. Here is what I will do differently.\""])}</div></div>`;
  }
  today_(); handbook(); radar();
});
