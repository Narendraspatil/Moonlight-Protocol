/* Moonlight Protocol — home dashboard. */
MP.boot({ page: "dashboard" }, async ctx => {
  const { $, esc, ui } = MP, today = MP.today(), th = MP.theme(), cs = ctx.cs, h = new Date().getHours();
  $("#greet").textContent = (h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening") + (ctx.profile.display_name ? ", " + ctx.profile.display_name : "");
  $("#subline").textContent = MP.fmt(today, { weekday: "long", day: "numeric", month: "long" }) + " · " + th.hq;
  $("#head-actions").innerHTML = `<a class="btn primary" href="journal.html">Log today</a><button class="btn ghost" id="btnStart">${MP.stealth() ? "Update timeline" : "Log new cycle start"}</button>`;

  const [missions, dates, gifts, memories, todayJ, hist, lessons] = await Promise.all([
    MP.engine.ensureMissions(ctx), MP.db.list("important_dates"), MP.db.list("gift_inventory"), MP.db.list("memory_vault"),
    MP.db.list("journal_entries", q => q.eq("entry_date", today)), MP.db.list("mission_history"),
    MP.db.list("analytics", q => q.eq("kind", "event").eq("metric", "lesson_done").eq("metric_date", today))
  ]);

  /* --- phase card --- */
  if (!cs) { $("#phaseCard").innerHTML = ui.empty("Add your last known start date in Settings to begin."); }
  else {
    const left = cs.daysLeft === 0 ? "Final day of phase" : `${cs.daysLeft} day${cs.daysLeft > 1 ? "s" : ""} remaining`;
    $("#phaseCard").innerHTML = `<p class="tag">Current phase</p><h2 style="font-size:22px;margin:4px 0 14px">${esc(MP.phaseName(cs.phase))}</h2>
      ${ui.ring(cs.progress * 100, { big: `${cs.dayInPhase}/${cs.phaseLen}`, small: "phase progress", size: 180, stroke: 12 })}
      <div class="row between" style="margin-top:16px"><span class="mono small">${left}</span><span class="mono small muted">Next transition ${cs.daysToNext ? "in " + cs.daysToNext + "d" : "any day now"}</span></div>
      ${cs.stale || cs.late ? `<p class="small" style="color:var(--warn);margin-top:10px">${cs.stale ? "Timeline projected forward. Update the start date for accuracy." : "Running later than estimated. Showing the final phase until updated."}</p>` : ""}`;
    const sig = th.codes[cs.phase].signal, intel = MPC.PHASE_CONTENT[cs.phase].intel;
    $("#intelCard").innerHTML = `<h2>Support Intelligence ${ui.pill(th.name, "blue")}</h2>
      ${MP.stealth() ? `<p class="mono small" style="color:var(--blue)">${esc(sig)}</p>` : ""}${ui.list(intel)}
      <p class="small muted" style="margin-top:12px">Estimates, not facts. Ask her, and trust what she tells you over any prediction.</p>`;
    $("#timelineCard").innerHTML = `<h2>Cycle timeline</h2><div class="timeline">${cs.layout.map(p => `<div class="seg ${p.key === cs.phase ? "on" : ""}" style="flex:${p.end - p.start + 1}"></div>`).join("")}<div class="marker" style="left:calc(${((cs.day - 0.5) / cs.cycleLen) * 100}% - 1px)"></div></div>
      <div class="tl-labels">${cs.layout.map(p => `<span style="flex:${p.end - p.start + 1}">${esc(MP.phaseName(p.key))}</span>`).join("")}</div>
      <p class="small muted" style="margin-top:8px">Day ${cs.day} of ${cs.cycleLen}${cs.learned ? " (average learned from your logs)" : ""}</p>`;
  }

  /* --- missions --- */
  const points = hist.reduce((s, m) => s + (m.points || 0), 0), lvl = MPC.RANK_POINTS.filter(p => points >= p).length - 1, rank = th.ranks[lvl];
  const days = [...new Set(hist.map(m => m.completed_on))].sort().reverse(); let streak = 0, cur = days[0] === today || days[0] === MP.addDays(today, -1) ? days[0] : null;
  while (cur && days.includes(cur)) { streak++; cur = MP.addDays(cur, -1); }
  function drawMissions() {
    const done = missions.filter(m => m.status === "done").length;
    $("#missionsCard").innerHTML = `<h2>Today's missions ${ui.pill(`${done}/${missions.length}`, done === missions.length && done ? "good" : "")}</h2>
      ${missions.length ? `<div class="stack">${missions.map(m => `<label class="check ${m.status === "done" ? "done" : ""}"><input type="checkbox" data-m="${m.id}" ${m.status === "done" ? "checked" : ""}><span><b>${esc(m.title)}</b> <span class="pill">+${m.points}</span><br><span class="small muted">${esc(m.description)}</span></span></label>`).join("")}</div>` : ui.empty("Missions appear once your timeline is set.")}
      <div class="row between" style="margin-top:14px"><span class="mono small">${esc(th.sign === "Control" ? "Rank" : "Rank")}: <b>${esc(rank)}</b> · ${points} pts</span><span class="mono small muted">${streak}-day streak</span></div>`;
  }
  drawMissions();
  $("#missionsCard").addEventListener("change", async e => {
    const id = e.target.dataset.m; if (!id) return; const m = missions.find(x => x.id === id), done = e.target.checked;
    try {
      await MP.db.update("missions", id, { status: done ? "done" : "pending", completed_at: done ? new Date().toISOString() : null });
      if (done) hist.push(await MP.db.insert("mission_history", { mission_id: id, title: m.title, points: m.points, completed_on: today }));
      else { await MP.sb.from("mission_history").delete().eq("mission_id", id); const i = hist.findIndex(x => x.mission_id === id); if (i > -1) hist.splice(i, 1); }
      m.status = done ? "done" : "pending"; drawMissions(); if (done) MP.toast("Mission complete +" + m.points, "good");
    } catch (err) { e.target.checked = !done; MP.fail(err); }
  });

  /* --- reminders, upcoming, memory, lesson --- */
  const rem = MP.engine.reminders(ctx, { dates, gifts, memories, journalToday: todayJ.length > 0 });
  $("#remindersCard").innerHTML = `<h2>Reminders</h2>${rem.length ? `<ul class="list">${rem.map(r => `<li class="${r.level}"><span class="dot"></span><a href="${r.href}" style="color:inherit">${esc(r.text)}</a></li>`).join("")}</ul>` : ui.empty("All clear. Nothing needs attention right now.")}`;
  const up = MP.engine.upcoming(dates, 90).slice(0, 4);
  $("#upcomingCard").innerHTML = `<h2>Important dates</h2>${up.length ? `<div class="stack">${up.map(d => `<div class="row between"><span>${esc(d.title)}<br><span class="small muted">${MP.fmt(d.next)}</span></span><span class="pill ${d.n <= 7 ? "warn" : "blue"}">${d.n === 0 ? "Today" : d.n + "d"}</span></div>`).join("")}</div>` : ui.empty("No dates in the next 90 days.")}<p style="margin-top:12px"><a href="memories.html#dates">Manage dates →</a></p>`;
  const mem = memories.length ? MP.rot(memories, today, 1)[0] : null;
  $("#memoryCard").innerHTML = `<h2>Memory surfacing</h2>${mem ? `<p class="tag">${esc(MPC.MEMORY_KINDS[mem.kind] || mem.kind)}</p><h3>${esc(mem.title)}</h3><p class="muted">${esc((mem.body || "").slice(0, 180))}</p>` : ui.empty("Save things she tells you in the Memory Vault. They will resurface here.")}<p><a href="memories.html">Open vault →</a></p>`;
  const lesson = MPC.LESSONS[Math.floor(Date.now() / 864e5) % MPC.LESSONS.length];
  $("#lessonCard").innerHTML = `<h2>Today's lesson ${lessons.length ? ui.pill("Done", "good") : ""}</h2><h3>${esc(lesson.title)}</h3><p class="muted">${esc(lesson.topic)} · ${lesson.mins} min</p><a class="btn" href="training.html">${lessons.length ? "Review" : "Start lesson"}</a>`;

  $("#btnStart").onclick = () => ui.modal(MP.stealth() ? "Update timeline" : "Log a new cycle start", ui.field("Start date", `<input type="date" name="d" required max="${today}" value="${today}">`), async o => {
    await MP.db.upsert("cycle_data", MP.own({ start_date: o.d }), "user_id,start_date"); location.reload();
  });

  MP.engine.ensureSignals(ctx, { dates, gifts }).catch(e => console.warn("signals", e));
});
