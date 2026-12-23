/* Moonlight Protocol — Signals: coded notification feed + the 200-template library. */
MP.boot({ page: "notifications" }, async ctx => {
  const { $, esc, ui } = MP;
  ui.tabs($("#tabs"));
  let feed = await MP.db.list("notifications", q => q.order("created_at", { ascending: false }).limit(80));
  function drawFeed() {
    const unread = feed.filter(n => !n.read_at).length;
    $("#feed").innerHTML = feed.length ? feed.map(n => `<div class="item" style="${n.read_at ? "opacity:.65" : ""}"><div><p class="tag">${esc(n.title || "")} · ${esc(n.category || "")} · ${new Date(n.created_at).toLocaleString([], { dateStyle: "medium", timeStyle: "short" })} ${n.channel === "email" ? "· email" : ""}</p><p style="margin:2px 0 0">${esc(n.body)}</p></div>${n.read_at ? "" : `<button class="btn sm ghost" data-read="${n.id}">Mark read</button>`}</div>`).join("") : ui.empty("No signals yet. Open the dashboard to generate today's.");
    $("#readAll").hidden = !unread;
  }
  $("#feed").addEventListener("click", async e => { const id = e.target.dataset.read; if (!id) return; const r = await MP.db.update("notifications", id, { read_at: new Date().toISOString() }); feed = feed.map(n => (n.id === id ? r : n)); drawFeed(); });
  $("#readAll").onclick = async () => { await MP.sb.from("notifications").update({ read_at: new Date().toISOString() }).is("read_at", null); feed = await MP.db.list("notifications", q => q.order("created_at", { ascending: false }).limit(80)); drawFeed(); };

  /* browser alerts */
  const perm = () => ("Notification" in window ? Notification.permission : "unsupported");
  function drawAlerts() {
    $("#alerts").innerHTML = `<p class="muted">Browser alerts show coded signals while this site is open. For alerts when it is closed, use the secret email system (Settings).</p><p>Status: ${ui.pill(perm() === "granted" && ctx.settings.browser_alerts ? "On" : "Off", perm() === "granted" && ctx.settings.browser_alerts ? "good" : "")}</p><div class="row"><button class="btn" id="alertOn">${ctx.settings.browser_alerts ? "Send test" : "Enable browser alerts"}</button>${ctx.settings.browser_alerts ? `<button class="btn ghost" id="alertOff">Disable</button>` : ""}</div>`;
    $("#alertOn").onclick = async () => {
      if (!("Notification" in window)) return MP.toast("Not supported in this browser", "bad");
      const p = await Notification.requestPermission(); if (p !== "granted") return MP.toast("Permission was not granted", "bad");
      if (!ctx.settings.browser_alerts) { await MP.db.upsert("settings", { user_id: ctx.user.id, browser_alerts: true }, "user_id"); ctx.settings.browser_alerts = true; }
      new Notification(MP.theme().hq, { body: MPC.NOTIFS[ctx.settings.theme || "space"].supply[0], icon: "assets/moon.svg" }); drawAlerts();
    };
    const off = $("#alertOff"); if (off) off.onclick = async () => { await MP.db.upsert("settings", { user_id: ctx.user.id, browser_alerts: false }, "user_id"); ctx.settings.browser_alerts = false; drawAlerts(); };
  }

  /* template library */
  let th = ctx.settings.theme || "space", cat = "all";
  function drawLib() {
    $("#themePick").innerHTML = `<select id="thSel" aria-label="Theme">${Object.entries(MPC.THEMES).map(([k, t]) => `<option value="${k}" ${k === th ? "selected" : ""}>${esc(t.name)}</option>`).join("")}</select>`;
    $("#catPick").innerHTML = ui.radioChips("c", ["all", ...MPC.NOTIF_CATEGORIES], cat).replace(/<span>all<\/span>/, "<span>All</span>");
    const cats = cat === "all" ? MPC.NOTIF_CATEGORIES : [cat];
    $("#lib").innerHTML = cats.map(c => `<div class="card"><h2>${esc(c)} <span class="tag">${MPC.NOTIFS[th][c].length} templates</span></h2>${ui.list(MPC.NOTIFS[th][c])}</div>`).join("");
    $("#thSel").onchange = e => { th = e.target.value; drawLib(); };
    $("#catPick").onchange = e => { cat = e.target.value; drawLib(); };
  }
  drawFeed(); drawAlerts(); drawLib();
});
