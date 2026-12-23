/* Moonlight Protocol — Mood Recovery Kit: personalised plans that learn which steps work best. */
MP.boot({ page: "recovery" }, async ctx => {
  const { $, esc, ui } = MP, favs = ctx.prefs.favorites || {};
  let events = await MP.db.list("analytics", q => q.eq("kind", "event").eq("metric", "recovery_step")), open = null;
  const stat = (kit, step) => { const r = events.filter(e => e.meta && e.meta.kit === kit && e.meta.step === step); return r.length ? { n: r.length, avg: MP.avg(r.map(x => +x.value)) } : null; };
  const label = s => { const f = s.pref && (favs[s.pref] || [])[0]; return f ? `${s.label}: ${f}` : s.label; };

  function draw() {
    $("#kits").innerHTML = `<div class="grid cols-3">${MPC.RECOVERY.map(k => `<div class="card" style="cursor:pointer;${open === k.id ? "border-color:var(--blue)" : ""}" data-kit="${k.id}"><h2 style="margin:0 0 6px">${esc(k.title)}</h2><p class="muted small" style="margin:0">${esc(k.intro)}</p></div>`).join("")}</div>`;
    const k = MPC.RECOVERY.find(x => x.id === open);
    if (!k) return ($("#plan").innerHTML = ui.empty("Choose a kit to see a plan personalised to her favourites."));
    const steps = [...k.steps].sort((a, b) => ((stat(k.id, b.id) || { avg: 3 }).avg) - ((stat(k.id, a.id) || { avg: 3 }).avg));
    $("#plan").innerHTML = `<div class="card"><h2>${esc(k.title)}</h2><p class="muted">Steps are ordered by what has worked best so far. Offer, don't impose, and read her reaction.</p><div class="stack">${steps.map((s, i) => { const st = stat(k.id, s.id); return `<div class="item"><div style="flex:1"><h3>${i + 1}. ${esc(label(s))}</h3><div class="meta">${st ? `Worked ${st.avg.toFixed(1)}/5 across ${st.n} uses` : "Not tried yet"}</div></div><button class="btn sm" data-rate="${s.id}">Used it</button></div>`; }).join("")}</div></div>`;
  }
  $("#view").addEventListener("click", e => {
    const kit = e.target.closest("[data-kit]"); if (kit) { open = kit.dataset.kit; draw(); return; }
    const sid = e.target.dataset.rate; if (!sid) return;
    ui.modal("How did it land?", ui.group("Her response (1 = unhelpful, 5 = really helped)", ui.rating("r", 4)), async o => {
      if (!o.r) throw new Error("Pick a rating");
      events.push(await MP.db.insert("analytics", { kind: "event", metric: "recovery_step", metric_date: MP.today(), value: +o.r, meta: { kit: open, step: sid } })); draw(); MP.toast("Saved. The kit will adapt.", "good");
    });
  });
  draw();
});
