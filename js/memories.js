/* Moonlight Protocol — Memory Vault + Important Dates intelligence. */
MP.boot({ page: "memories" }, async ctx => {
  const { $, esc, ui } = MP, BUCKET = "memory-photos";
  let mems = [], dates = [], kind = "all", q = "";
  ui.tabs($("#tabs"));
  const loadM = async () => (mems = await MP.db.list("memory_vault", x => x.order("created_at", { ascending: false })));
  const loadD = async () => (dates = await MP.db.list("important_dates"));
  await Promise.all([loadM(), loadD()]);

  /* ---------- Vault ---------- */
  async function drawVault() {
    $("#kinds").innerHTML = ui.radioChips("k", ["all", ...Object.keys(MPC.MEMORY_KINDS)], kind).replace(/<span>(\w+)<\/span>/g, (m, k) => `<span>${k === "all" ? "All" : MPC.MEMORY_KINDS[k]}</span>`);
    const list = mems.filter(m => (kind === "all" || m.kind === kind) && (!q || (m.title + " " + (m.body || "") + " " + (m.tags || []).join(" ")).toLowerCase().includes(q)));
    const paths = list.filter(m => m.photo_path).map(m => m.photo_path); let urls = {};
    if (paths.length) { const { data } = await MP.sb.storage.from(BUCKET).createSignedUrls(paths, 3600); (data || []).forEach(d => (urls[d.path] = d.signedUrl)); }
    $("#vault").innerHTML = list.length ? list.map(m => `<div class="item"><div style="flex:1"><p class="tag">${esc(MPC.MEMORY_KINDS[m.kind] || m.kind)}${m.remind_on ? " · remind " + MP.fmtShort(m.remind_on) : ""}</p><h3>${m.kind === "bucket_list" && m.done ? "✓ " : ""}${esc(m.title)}</h3>
      <p class="muted small" style="margin:4px 0">${esc(m.body || "")}</p>${(m.tags || []).map(t => ui.pill(t)).join(" ")}${m.photo_path && urls[m.photo_path] ? `<img class="thumb" alt="" src="${esc(urls[m.photo_path])}">` : ""}</div>
      <div class="row">${m.kind === "bucket_list" ? `<button class="btn sm" data-a="done" data-id="${m.id}">${m.done ? "Undo" : "Done"}</button>` : ""}<button class="btn sm ghost" data-a="edit" data-id="${m.id}">Edit</button><button class="btn sm ghost" data-a="del" data-id="${m.id}">✕</button></div></div>`).join("") : ui.empty("Nothing saved yet. Write down what she tells you: favourites, stories, dreams.");
  }
  const mForm = m => ui.field("Title", `<input name="title" required value="${esc(m.title || "")}">`) + `<div class="fields two">${ui.field("Type", `<select name="kind">${ui.options(MPC.MEMORY_KINDS, m.kind || "memory")}</select>`)}${ui.field("Remind me on", `<input type="date" name="remind_on" value="${m.remind_on || ""}">`)}</div>` + ui.field("Details", `<textarea name="body">${esc(m.body || "")}</textarea>`) + ui.field("Tags (comma-separated)", `<input name="tags" value="${esc((m.tags || []).join(", "))}">`) + ui.field("Photo (optional, max 5 MB)", `<input type="file" name="photo" accept="image/jpeg,image/png,image/webp">`);
  async function saveM(o, f, id) {
    const row = { title: o.title, kind: o.kind, body: o.body || null, tags: MP.csv(o.tags), remind_on: o.remind_on || null }, file = f.elements.photo.files[0];
    if (file) {
      if (file.size > 5242880) throw new Error("Photo is larger than 5 MB");
      const path = `${MP.user.id}/${crypto.randomUUID()}.${(file.name.split(".").pop() || "jpg").toLowerCase().replace(/[^a-z0-9]/g, "")}`;
      const { error } = await MP.sb.storage.from(BUCKET).upload(path, file, { contentType: file.type }); if (error) throw error; row.photo_path = path;
    }
    if (id) await MP.db.update("memory_vault", id, row); else await MP.db.insert("memory_vault", row);
    await loadM(); drawVault();
  }
  $("#addMem").onclick = () => ui.modal("Add to the vault", mForm({}), (o, f) => saveM(o, f));
  $("#kinds").addEventListener("change", e => { kind = e.target.value; drawVault(); });
  $("#search").oninput = e => { q = e.target.value.toLowerCase(); drawVault(); };
  $("#vault").addEventListener("click", async e => {
    const a = e.target.dataset.a, id = e.target.dataset.id; if (!a) return; const m = mems.find(x => x.id === id);
    try {
      if (a === "del" && confirm("Delete this memory?")) { if (m.photo_path) await MP.sb.storage.from(BUCKET).remove([m.photo_path]); await MP.db.remove("memory_vault", id); await loadM(); drawVault(); }
      if (a === "done") { await MP.db.update("memory_vault", id, { done: !m.done }); await loadM(); drawVault(); }
      if (a === "edit") ui.modal("Edit memory", mForm(m), (o, f) => saveM(o, f, id));
    } catch (err) { MP.fail(err); }
  });

  /* ---------- Important dates ---------- */
  function drawDates() {
    const up = MP.engine.upcoming(dates, 366), past = dates.filter(d => !d.recurring && d.event_date < MP.today());
    $("#datesList").innerHTML = up.length ? up.map(d => `<div class="item"><div style="flex:1"><h3>${esc(d.title)} ${ui.pill(MPC.DATE_KINDS[d.kind] || d.kind)}</h3><div class="meta">${MP.fmt(d.next, { weekday: "short", day: "numeric", month: "long", year: "numeric" })} · ${d.recurring ? "yearly" : "one-off"} · reminders ${(d.remind_days || []).join(", ")} days before</div>${d.notes ? `<p class="small" style="margin:6px 0 0">${esc(d.notes)}</p>` : ""}</div>
      <div class="row"><span class="pill ${d.n <= 7 ? "warn" : "blue"}">${d.n === 0 ? "Today" : d.n + " days"}</span><button class="btn sm ghost" data-a="edit" data-id="${d.id}">Edit</button><button class="btn sm ghost" data-a="del" data-id="${d.id}">✕</button></div></div>`).join("") : ui.empty("No upcoming dates. Add anniversaries, birthdays, trips and special events.");
    $("#pastList").innerHTML = past.length ? `<p class="tag" style="margin-top:20px">Past events</p>` + past.map(d => `<div class="item"><span>${esc(d.title)} · ${MP.fmt(d.event_date)}</span><button class="btn sm ghost" data-a="del" data-id="${d.id}">✕</button></div>`).join("") : "";
  }
  const dForm = d => ui.field("Title", `<input name="title" required value="${esc(d.title || "")}">`) + `<div class="fields two">${ui.field("Type", `<select name="kind">${ui.options(MPC.DATE_KINDS, d.kind || "event")}</select>`)}${ui.field("Date", `<input type="date" name="event_date" required value="${d.event_date || ""}">`)}</div><label class="check"><input type="checkbox" data-bool name="recurring" ${d.recurring !== false ? "checked" : ""}><span>Repeats every year</span></label>` + ui.field("Remind me (days before, comma-separated)", `<input name="remind" value="${(d.remind_days || [30, 14, 7, 1]).join(", ")}">`) + ui.field("Notes / gift ideas", `<textarea name="notes">${esc(d.notes || "")}</textarea>`);
  const dRow = o => ({ title: o.title, kind: o.kind, event_date: o.event_date, recurring: !!o.recurring, remind_days: MP.csv(o.remind).map(Number).filter(n => n >= 0 && n <= 365), notes: o.notes || null });
  $("#addDate").onclick = () => ui.modal("Add a date", dForm({}), async o => { await MP.db.insert("important_dates", dRow(o)); await loadD(); drawDates(); });
  $("#tab-dates").addEventListener("click", async e => {
    const a = e.target.dataset.a, id = e.target.dataset.id; if (!a) return; const d = dates.find(x => x.id === id);
    try {
      if (a === "del" && confirm("Delete this date?")) { await MP.db.remove("important_dates", id); await loadD(); drawDates(); }
      if (a === "edit") ui.modal("Edit date", dForm(d), async o => { await MP.db.update("important_dates", id, dRow(o)); await loadD(); drawDates(); });
    } catch (err) { MP.fail(err); }
  });
  drawVault(); drawDates();
});
