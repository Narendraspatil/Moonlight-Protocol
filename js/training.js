/* Moonlight Protocol — Boyfriend Training Mode: one lesson per day + Knowledge Center. */
if (document.body.dataset.page === "training") {
  MP.boot({ page: "training" }, async ctx => {
    const { $, esc, ui } = MP, today = MP.today(), L = MPC.LESSONS;
    let done = await MP.db.list("analytics", q => q.eq("kind", "event").eq("metric", "lesson_done"));
    const dayIdx = Math.floor(Date.now() / 864e5), todays = L[dayIdx % L.length];
    const doneIds = () => new Set(done.map(d => d.meta && d.meta.lesson));
    function streak() { const ds = [...new Set(done.map(d => d.metric_date))].sort().reverse(); let n = 0, c = ds[0] === today || ds[0] === MP.addDays(today, -1) ? ds[0] : null; while (c && ds.includes(c)) { n++; c = MP.addDays(c, -1); } return n; }
    const card = (l, big) => `<div class="card"><p class="tag">${esc(l.topic)} · ${l.mins} min${big ? " · today" : ""}</p><h2 style="font-size:${big ? 22 : 17}px">${esc(l.title)} ${doneIds().has(l.id) ? ui.pill("Completed", "good") : ""}</h2>${ui.list(l.points)}<div class="card" style="background:var(--bg);margin:14px 0 0"><p class="tag">Practice today</p><p style="margin:0">${esc(l.practice)}</p></div>
      <p style="margin-top:14px"><button class="btn primary" data-done="${l.id}" ${done.some(d => d.metric_date === today && d.meta.lesson === l.id) ? "disabled" : ""}>Mark complete</button></p></div>`;
    function draw() {
      $("#stats").innerHTML = `<div class="grid cols-3"><div class="card">${ui.stat("Lessons completed", doneIds().size, `of ${L.length}`, (doneIds().size / L.length) * 100)}</div><div class="card">${ui.stat("Day streak", streak())}</div><div class="card">${ui.stat("Today", done.some(d => d.metric_date === today) ? "Done" : "Open")}</div></div>`;
      $("#today").innerHTML = card(todays, true);
      $("#all").innerHTML = `<h2 style="margin:8px 0 12px">All lessons</h2><div class="stack">${L.map(l => `<details class="card" style="padding:12px 18px;margin:0"><summary style="cursor:pointer"><b>${esc(l.title)}</b> ${doneIds().has(l.id) ? ui.pill("done", "good") : ""} <span class="muted small">${esc(l.topic)}</span></summary>${card(l, false)}</details>`).join("")}</div>`;
    }
    $("#view").addEventListener("click", async e => {
      const id = e.target.dataset.done; if (!id) return;
      try { done.push(await MP.db.insert("analytics", { kind: "event", metric: "lesson_done", metric_date: today, value: 1, meta: { lesson: id } })); draw(); MP.toast("Lesson complete", "good"); } catch (err) { MP.fail(err); }
    });
    draw();
  });
}

/* Knowledge Center */
if (document.body.dataset.page === "knowledge") {
  MP.boot({ page: "knowledge" }, async ctx => {
    const { $, esc, ui } = MP;
    const topics = [...new Set(MPC.ARTICLES.map(a => a.topic))];
    let topic = "all";
    function show() {
      $("#topics").innerHTML = ui.radioChips("t", ["all", ...topics], topic).replace(/<span>all<\/span>/, "<span>All</span>");
      $("#articles").innerHTML = MPC.ARTICLES.filter(a => topic === "all" || a.topic === topic).map(a => `<div class="article"><details><summary>${esc(a.title)} <span class="muted small">· ${esc(a.topic)} · ${a.mins} min</span></summary>${a.body.map(p => `<p>${esc(p)}</p>`).join("")}</details></div>`).join("");
    }
    $("#topics").addEventListener("change", e => { topic = e.target.value; show(); });
    $("#gate").hidden = !MP.stealth();
    $("#library").hidden = MP.stealth();
    $("#reveal").onclick = () => { $("#gate").hidden = true; $("#library").hidden = false; };
    show();
  });
}
