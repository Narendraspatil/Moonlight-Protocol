/* Moonlight Protocol — snack & gift inventory with success scores and restock reminders. */
MP.boot({ page: "inventory" }, async ctx => {
  const { $, esc, ui } = MP, today = MP.today();
  let items = [], filter = "all";
  const load = async () => (items = await MP.db.list("gift_inventory", q => q.order("name")));
  await load();
  const stock = { unknown: "Unknown", have: "In stock", low: "Running low", out: "Out of stock" };
  const verdict = s => (s == null ? "Not rated yet" : s >= 80 ? "Appears highly effective" : s >= 60 ? "Generally well received" : "Mixed. Try alternatives");

  function draw() {
    $("#filters").innerHTML = ui.radioChips("f", ["all", ...Object.keys(MPC.GIFT_CATS)].map(k => k), filter).replace(/value="(\w+)"/g, (m, k) => m).replace(/<span>(\w+)<\/span>/g, (m, k) => `<span>${k === "all" ? "All" : MPC.GIFT_CATS[k]}</span>`);
    const list = items.filter(i => filter === "all" || i.category === filter);
    const rated = items.filter(i => i.success_score != null);
    $("#summary").innerHTML = `<div class="grid cols-3"><div class="card">${ui.stat("Items tracked", items.length)}</div><div class="card">${ui.stat("Avg. success score", rated.length ? Math.round(MP.avg(rated.map(i => i.success_score))) : null, "across rated items", rated.length ? MP.avg(rated.map(i => i.success_score)) : null)}</div><div class="card">${ui.stat("Needs restocking", items.filter(i => i.in_stock === "low" || i.in_stock === "out").length)}</div></div>`;
    $("#items").innerHTML = list.length ? list.map(i => {
      const age = i.last_purchased ? MP.diff(i.last_purchased, today) : null, due = i.in_stock !== "have" && age != null && age > (i.reminder_days || 21);
      return `<div class="item"><div style="flex:1"><h3>${esc(i.name)} ${ui.pill(MPC.GIFT_CATS[i.category] || i.category)} ${ui.pill(stock[i.in_stock] || i.in_stock, i.in_stock === "have" ? "good" : i.in_stock === "unknown" ? "" : "warn")} ${due ? ui.pill("Reminder", "warn") : ""}</h3>
        <div class="meta">${i.last_purchased ? "Last purchased " + MP.fmt(i.last_purchased) + " (" + age + " days ago)" : "Never purchased"} · ${esc(verdict(i.success_score))}${i.rating_count ? " · " + i.rating_count + " ratings" : ""}</div>
        ${i.success_score != null ? `<div style="max-width:260px;margin-top:6px">${ui.bar(i.success_score)}</div>` : ""}${i.notes ? `<p class="small" style="margin:6px 0 0">${esc(i.notes)}</p>` : ""}</div>
        <div class="row" style="justify-content:flex-end"><button class="btn sm" data-a="bought" data-id="${i.id}">Bought</button><button class="btn sm" data-a="rate" data-id="${i.id}">Reaction</button><button class="btn sm ghost" data-a="edit" data-id="${i.id}">Edit</button><button class="btn sm ghost" data-a="del" data-id="${i.id}">✕</button></div></div>`;
    }).join("") : ui.empty("Nothing here yet. Add chocolates, flowers, snacks, comfort items or gift ideas.");
  }
  const formHtml = i => ui.field("Name", `<input name="name" required value="${esc(i.name || "")}">`) + `<div class="fields two">${ui.field("Category", `<select name="category">${ui.options(MPC.GIFT_CATS, i.category || "snack")}</select>`)}${ui.field("Stock", `<select name="in_stock">${ui.options(stock, i.in_stock || "unknown")}</select>`)}</div><div class="fields two">${ui.field("Last purchased", `<input type="date" name="last_purchased" value="${i.last_purchased || ""}">`)}${ui.field("Remind after (days)", `<input type="number" name="reminder_days" min="3" max="180" value="${i.reminder_days || 21}">`)}</div>` + ui.field("Notes", `<textarea name="notes">${esc(i.notes || "")}</textarea>`);
  const clean = o => ({ name: o.name, category: o.category, in_stock: o.in_stock, last_purchased: o.last_purchased || null, reminder_days: +o.reminder_days || 21, notes: o.notes || null });

  $("#filters").addEventListener("change", e => { filter = e.target.value; draw(); });
  $("#addItem").onclick = () => ui.modal("Add item", formHtml({}), async o => { await MP.db.insert("gift_inventory", clean(o)); await load(); draw(); });
  $("#items").addEventListener("click", async e => {
    const a = e.target.dataset.a, id = e.target.dataset.id; if (!a) return; const i = items.find(x => x.id === id);
    try {
      if (a === "bought") { await MP.db.update("gift_inventory", id, { last_purchased: today, in_stock: "have" }); await load(); draw(); MP.toast("Marked as bought", "good"); }
      if (a === "del" && confirm(`Remove ${i.name}?`)) { await MP.db.remove("gift_inventory", id); await load(); draw(); }
      if (a === "edit") ui.modal("Edit item", formHtml(i), async o => { await MP.db.update("gift_inventory", id, clean(o)); await load(); draw(); });
      if (a === "rate") ui.modal(`How did she react to ${i.name}?`, ui.group("Reaction (1 = not great, 5 = loved it)", ui.rating("r", 4)) + ui.field("Notes (optional)", `<input name="n">`), async o => {
        if (!o.r) throw new Error("Pick a rating"); await MP.db.update("gift_inventory", id, { rating_sum: i.rating_sum + +o.r, rating_count: i.rating_count + 1, last_purchased: i.last_purchased || today, notes: o.n ? [i.notes, o.n].filter(Boolean).join(" · ") : i.notes }); await load(); draw();
      });
    } catch (err) { MP.fail(err); }
  });
  draw();
});
