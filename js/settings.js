/* Moonlight Protocol — settings: profile, cycle history, preferences, theme, notifications, email, data tools. */
MP.boot({ page: "settings" }, async ctx => {
  const { $, esc, ui } = MP, uid = ctx.user.id, p = ctx.profile, s = ctx.settings, favs = (ctx.prefs.favorites || {}), ek = s.email_kinds || { daily_brief: true, weekly_brief: true, mission_alert: true, support_opportunity: true, monthly_review: true };
  const days = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

  $("#profileForm").innerHTML = `<h2>Profile & cycle basics</h2><div class="fields">
    <div class="fields two">${ui.field("Your name", `<input name="display_name" value="${esc(p.display_name || "")}">`)}${ui.field("Her nickname", `<input name="partner_nickname" value="${esc(p.partner_nickname || "")}">`)}</div>
    <div class="fields two">${ui.field("Anniversary", `<input type="date" name="anniversary" value="${p.anniversary || ""}">`)}${ui.field("Her birthday", `<input type="date" name="partner_birthday" value="${p.partner_birthday || ""}">`)}</div>
    <div class="fields two">${ui.field("Average cycle length (days)", `<input type="number" name="avg_cycle_length" min="18" max="60" value="${p.avg_cycle_length || 28}">`)}${ui.field("Average period length (days)", `<input type="number" name="avg_period_length" min="1" max="12" value="${p.avg_period_length || 5}">`)}</div>
    ${ui.field("Time zone (used for emails)", `<input name="timezone" value="${esc(p.timezone || Intl.DateTimeFormat().resolvedOptions().timeZone)}">`)}
    <div><button class="btn primary">Save profile</button></div></div>`;
  $("#profileForm").onsubmit = async e => { e.preventDefault(); const o = ui.formObj(e.target); try { await MP.db.upsert("profiles", { user_id: uid, display_name: o.display_name || null, partner_nickname: o.partner_nickname || null, anniversary: o.anniversary || null, partner_birthday: o.partner_birthday || null, avg_cycle_length: +o.avg_cycle_length, avg_period_length: +o.avg_period_length, timezone: o.timezone || "UTC" }, "user_id"); MP.toast("Profile saved", "good"); } catch (err) { MP.fail(err); } };

  /* cycle history */
  function drawCycles() {
    $("#cycles").innerHTML = `<h2>${MP.stealth() ? "Timeline anchors" : "Cycle start dates"}</h2><form id="addStart" class="row"><input type="date" name="d" required max="${MP.today()}" style="max-width:180px"><button class="btn">Add start date</button></form>
      <div class="stack" style="margin-top:12px">${ctx.cycles.length ? ctx.cycles.map((c, i) => `<div class="row between"><span>${MP.fmt(c.start_date)} ${ctx.cycles[i + 1] ? `<span class="muted small">· ${MP.diff(ctx.cycles[i + 1].start_date, c.start_date)} days after previous</span>` : ""}</span><button class="btn sm ghost" data-delc="${c.id}">✕</button></div>`).join("") : ui.empty("No start dates yet.")}</div>
      <p class="small muted">After 3+ entries the app uses your logged average instead of the number above.</p>`;
    $("#addStart").onsubmit = async e => { e.preventDefault(); try { await MP.db.upsert("cycle_data", MP.own({ start_date: ui.formObj(e.target).d }), "user_id,start_date"); ctx.cycles = await MP.db.list("cycle_data", q => q.order("start_date", { ascending: false })); ctx.refreshCycle(); drawCycles(); } catch (err) { MP.fail(err); } };
  }
  $("#cycles").addEventListener("click", async e => { const id = e.target.dataset.delc; if (!id) return; await MP.db.remove("cycle_data", id); ctx.cycles = ctx.cycles.filter(c => c.id !== id); ctx.refreshCycle(); drawCycles(); });
  drawCycles();

  $("#prefsForm").innerHTML = `<h2>Her preferences</h2><div class="fields">${MPC.FAV_KEYS.map(([k, l]) => ui.field(l, `<input name="fav_${k}" value="${esc((favs[k] || []).join(", "))}">`)).join("")}${ui.group("Support preferences", ui.chips("sp", MPC.SUPPORT_PREFS, ctx.prefs.support_prefs || []))}${ui.field("Dislikes / allergies", `<input name="dislikes" value="${esc(ctx.prefs.dislikes || "")}">`)}<div><button class="btn primary">Save preferences</button></div></div>`;
  $("#prefsForm").onsubmit = async e => { e.preventDefault(); const o = ui.formObj(e.target), f = {}; MPC.FAV_KEYS.forEach(([k]) => (f[k] = MP.csv(o["fav_" + k]))); try { await MP.db.upsert("partner_preferences", { user_id: uid, favorites: f, support_prefs: o.sp || [], dislikes: o.dislikes || null }, "user_id"); MP.toast("Preferences saved", "good"); } catch (err) { MP.fail(err); } };

  $("#secretForm").innerHTML = `<h2>Secret signals & email</h2><div class="fields">
    ${ui.field("Theme", `<select name="theme">${Object.entries(MPC.THEMES).map(([k, t]) => `<option value="${k}" ${k === (s.theme || "space") ? "selected" : ""}>${esc(t.name)}</option>`).join("")}</select>`)}
    <label class="check"><input type="checkbox" data-bool name="stealth_mode" ${s.stealth_mode !== false ? "checked" : ""}><span><b>Stealth mode</b><br><span class="small muted">Show coded phase names everywhere instead of plain terms.</span></span></label>
    <label class="check"><input type="checkbox" data-bool name="notifications_enabled" ${s.notifications_enabled !== false ? "checked" : ""}><span><b>Generate daily signals</b></span></label>
    <label class="check"><input type="checkbox" data-bool name="email_enabled" ${s.email_enabled ? "checked" : ""}><span><b>Send secret emails</b><br><span class="small muted">Requires the send-briefs Edge Function (see manual).</span></span></label>
    <div class="fields two">${ui.field("Email address", `<input type="email" name="email_address" value="${esc(s.email_address || ctx.user.email || "")}">`)}${ui.field("Delivery hour (0-23, your time zone)", `<input type="number" name="brief_hour" min="0" max="23" value="${s.brief_hour == null ? 8 : s.brief_hour}">`)}</div>
    ${ui.field("Weekly brief day", `<select name="weekly_day">${days.map((d, i) => `<option value="${i}" ${i === (s.weekly_day == null ? 0 : s.weekly_day) ? "selected" : ""}>${d}</option>`).join("")}</select>`)}
    ${ui.group("Email types", `<div class="chips">${[["daily_brief", "Daily brief"], ["weekly_brief", "Weekly brief"], ["mission_alert", "Mission alert"], ["support_opportunity", "Support opportunity"], ["monthly_review", "Monthly review"]].map(([k, l]) => `<label class="chip"><input type="checkbox" name="ek" value="${k}" ${ek[k] !== false ? "checked" : ""}><span>${l}</span></label>`).join("")}</div>`)}
    <div class="row"><button class="btn primary">Save</button><button type="button" class="btn" id="reseed">Reinstall email templates</button></div></div>`;
  $("#secretForm").onsubmit = async e => {
    e.preventDefault(); const o = ui.formObj(e.target), kinds = {}; ["daily_brief", "weekly_brief", "mission_alert", "support_opportunity", "monthly_review"].forEach(k => (kinds[k] = (o.ek || []).includes(k)));
    try { await MP.db.upsert("settings", { user_id: uid, theme: o.theme, stealth_mode: o.stealth_mode, notifications_enabled: o.notifications_enabled, email_enabled: o.email_enabled, email_address: o.email_address || null, brief_hour: +o.brief_hour, weekly_day: +o.weekly_day, email_kinds: kinds }, "user_id"); MP.toast("Saved. Reloading…", "good"); setTimeout(() => location.reload(), 600); } catch (err) { MP.fail(err); }
  };
  $("#reseed").onclick = async () => { try { await MP.sb.from("email_templates").delete().eq("user_id", uid); await MP.engine.seedEmailTemplates(); MP.toast("Templates reinstalled", "good"); } catch (err) { MP.fail(err); } };

  $("#accountForm").innerHTML = `<h2>Account & data</h2><div class="fields"><div class="fields two">${ui.field("New password (min 8 chars)", `<input type="password" name="pw" minlength="8" autocomplete="new-password">`)}<div style="align-self:end"><button class="btn">Change password</button></div></div></div>
    <div class="row" style="margin-top:16px"><button class="btn" id="export">Export all my data (JSON)</button><button class="btn danger" id="wipe">Reset all data</button></div><p class="small muted">Reset deletes journal, missions, inventory, memories, dates, signals and insights, then restarts onboarding.</p>`;
  $("#accountForm").onsubmit = async e => { e.preventDefault(); const pw = ui.formObj(e.target).pw; if (!pw) return; const { error } = await MP.sb.auth.updateUser({ password: pw }); error ? MP.fail(error) : MP.toast("Password updated", "good"); e.target.reset(); };
  const TABLES = ["profiles", "cycle_data", "partner_preferences", "journal_entries", "playbook_insights", "missions", "mission_history", "gift_inventory", "memory_vault", "important_dates", "notifications", "email_templates", "analytics", "settings"];
  $("#export").onclick = async () => { const out = {}; for (const t of TABLES) out[t] = await MP.db.list(t); ui.download(`moonlight-export-${MP.today()}.json`, JSON.stringify(out, null, 2)); };
  $("#wipe").onclick = async () => {
    if (prompt('Type RESET to delete all your data. This cannot be undone.') !== "RESET") return;
    try { for (const t of ["mission_history", "missions", "journal_entries", "playbook_insights", "gift_inventory", "memory_vault", "important_dates", "notifications", "email_templates", "analytics", "cycle_data"]) await MP.sb.from(t).delete().eq("user_id", uid); await MP.db.upsert("settings", { user_id: uid, onboarded: false }, "user_id"); location.replace("onboarding.html"); } catch (err) { MP.fail(err); }
  };
});
