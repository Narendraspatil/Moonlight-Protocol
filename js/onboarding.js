/* Moonlight Protocol — first-launch wizard (4 steps). */
MP.boot({ page: "onboarding", bare: true }, async ctx => {
  const { $, esc, ui } = MP, S = { step: 1, theme: ctx.settings.theme || "space", supports: ctx.prefs.support_prefs || [] }, tz = Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
  const v = n => ($("#" + n) ? $("#" + n).value.trim() : "");
  const keep = {};
  const steps = {
    1: () => `<h2>Relationship profile</h2><p class="muted">Used for reminders and personalisation. Stored privately in your account.</p><div class="fields">
      ${ui.field("Your name (optional)", `<input id="display_name" value="${esc(keep.display_name || ctx.profile.display_name || "")}">`)}
      ${ui.field("Her nickname", `<input id="partner_nickname" required value="${esc(keep.partner_nickname || ctx.profile.partner_nickname || "")}" placeholder="e.g. Luna">`)}
      <div class="fields two">${ui.field("Anniversary date", `<input type="date" id="anniversary" value="${esc(keep.anniversary || ctx.profile.anniversary || "")}">`)}
      ${ui.field("Her birthday (optional)", `<input type="date" id="partner_birthday" value="${esc(keep.partner_birthday || ctx.profile.partner_birthday || "")}">`)}</div></div>`,
    2: () => `<h2>Cycle basics</h2><p class="muted">Estimates are fine. The app refines them as you log new start dates. This is not medical advice.</p><div class="fields">
      <div class="fields two">${ui.field("Average cycle length (days)", `<input type="number" id="avg_cycle_length" min="18" max="60" value="${esc(keep.avg_cycle_length || ctx.profile.avg_cycle_length || 28)}">`)}
      ${ui.field("Average period length (days)", `<input type="number" id="avg_period_length" min="1" max="12" value="${esc(keep.avg_period_length || ctx.profile.avg_period_length || 5)}">`)}</div>
      ${ui.field("Last known start date", `<input type="date" id="last_start" required max="${MP.today()}" value="${esc(keep.last_start || (ctx.cycles[0] && ctx.cycles[0].start_date) || "")}">`)}</div>`,
    3: () => `<h2>Preferences</h2><p class="muted">Comma-separated. Only what you know. You can edit this any time.</p><div class="fields">
      ${MPC.FAV_KEYS.map(([k, l]) => ui.field("Favourite " + l.toLowerCase(), `<input id="fav_${k}" value="${esc(keep["fav_" + k] != null ? keep["fav_" + k] : ((ctx.prefs.favorites || {})[k] || []).join(", "))}" placeholder="e.g. Dairy Milk Silk, Ferrero Rocher">`)).join("")}
      ${ui.group("Support preferences (what she has told you helps)", ui.chips("sp", MPC.SUPPORT_PREFS, S.supports))}</div>`,
    4: () => `<h2>Secret notification theme</h2><p class="muted">Messages and emails use coded language from this theme. Nobody else will understand them.</p>
      <div class="themes">${Object.entries(MPC.THEMES).map(([k, t]) => `<label><input type="radio" name="theme" value="${k}" ${S.theme === k ? "checked" : ""}><span class="t"><b>${esc(t.name)}</b><span>${esc(t.tag)}</span><br><span class="mono">“${esc(MPC.NOTIFS[k].supply[1])}”</span></span></label>`).join("")}</div>
      <label class="check" style="margin-top:14px"><input type="checkbox" id="stealth" checked><span><b>Stealth mode</b><br><span class="small muted">Show coded phase names instead of plain terms across the app.</span></span></label>
      <p class="small muted" style="margin-top:12px">A kind reminder: this works best when she knows you are trying to be more attentive. Consider telling her.</p>`
  };
  function save() { // remember inputs of current step
    $("#wizBody").querySelectorAll("input[id]").forEach(i => { keep[i.id] = i.value; });
    if (S.step === 3) S.supports = ui.formObj($("#wizForm")).sp || [];
    if (S.step === 4) { S.theme = (ui.formObj($("#wizForm")).theme) || S.theme; S.stealth = $("#stealth").checked; }
  }
  function render() {
    $("#steps").innerHTML = [1, 2, 3, 4].map(n => `<i class="${n <= S.step ? "on" : ""}"></i>`).join("");
    $("#wizBody").innerHTML = steps[S.step]();
    $("#back").hidden = S.step === 1; $("#next").textContent = S.step === 4 ? "Launch Moonlight Protocol" : "Continue";
  }
  $("#back").onclick = () => { save(); S.step--; render(); };
  $("#wizForm").onsubmit = async e => {
    e.preventDefault(); save();
    if (S.step < 4) { S.step++; return render(); }
    const b = $("#next"); b.disabled = true;
    try {
      const uid = ctx.user.id, favorites = {};
      MPC.FAV_KEYS.forEach(([k]) => (favorites[k] = MP.csv(keep["fav_" + k])));
      await MP.db.upsert("profiles", { user_id: uid, display_name: keep.display_name || null, partner_nickname: keep.partner_nickname, anniversary: keep.anniversary || null, partner_birthday: keep.partner_birthday || null, avg_cycle_length: +keep.avg_cycle_length, avg_period_length: +keep.avg_period_length, timezone: tz }, "user_id");
      await MP.db.upsert("cycle_data", { user_id: uid, start_date: keep.last_start }, "user_id,start_date");
      await MP.db.upsert("partner_preferences", { user_id: uid, favorites, support_prefs: S.supports }, "user_id");
      if (keep.anniversary) await MP.db.insert("important_dates", { title: "Anniversary", kind: "anniversary", event_date: keep.anniversary, recurring: true, remind_days: [30, 14, 7, 1] });
      if (keep.partner_birthday) await MP.db.insert("important_dates", { title: `${keep.partner_nickname}'s birthday`, kind: "birthday", event_date: keep.partner_birthday, recurring: true, remind_days: [30, 14, 7, 1] });
      await MP.engine.seedInventory(favorites); await MP.engine.seedInsights(); await MP.engine.seedEmailTemplates();
      await MP.db.upsert("settings", { user_id: uid, theme: S.theme, stealth_mode: S.stealth !== false, onboarded: true, email_address: ctx.user.email }, "user_id");
      location.replace("dashboard.html");
    } catch (err) { b.disabled = false; MP.fail(err, "Could not finish setup"); }
  };
  render();
});
