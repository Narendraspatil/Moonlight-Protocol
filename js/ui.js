/* Moonlight Protocol — UI primitives: rings, bars, charts, chips, rating, modal, tabs. */
(function () {
  const { esc } = MP, ui = (MP.ui = {});
  const uid = () => "g" + Math.random().toString(36).slice(2, 8);

  ui.ring = (pct, o = {}) => {
    const size = o.size || 170, st = o.stroke || 11, r = (size - st) / 2, c = 2 * Math.PI * r, p = Math.max(0, Math.min(100, pct)), id = uid();
    return `<div class="ring" style="width:${size}px;height:${size}px"><svg viewBox="0 0 ${size} ${size}" width="${size}" height="${size}" role="img" aria-label="${esc(o.small || "progress")} ${Math.round(p)} percent"><defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" style="stop-color:var(--blue)"/><stop offset="1" style="stop-color:var(--blue2)"/></linearGradient></defs><circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="var(--line)" stroke-width="${st}"/><circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="url(#${id})" stroke-width="${st}" stroke-linecap="round" stroke-dasharray="${c}" stroke-dashoffset="${c * (1 - p / 100)}" transform="rotate(-90 ${size / 2} ${size / 2})"/></svg><div class="ring-label"><b>${esc(o.big != null ? o.big : Math.round(p) + "%")}</b><span>${esc(o.small || "")}</span></div></div>`;
  };
  ui.cls = v => (v >= 70 ? "good" : v >= 45 ? "" : v == null ? "" : "bad");
  ui.bar = (pct, cls) => `<div class="bar ${cls != null ? cls : ui.cls(pct)}"><i style="width:${Math.max(0, Math.min(100, pct || 0))}%"></i></div>`;
  ui.stat = (label, value, sub, pct) => `<div class="stat"><span class="tag">${esc(label)}</span><b>${value == null ? "—" : esc(value)}</b>${pct != null ? ui.bar(pct) : ""}<span>${esc(sub || "")}</span></div>`;
  ui.empty = t => `<div class="empty">${esc(t)}</div>`;
  ui.hbars = items => items.map(i => `<div class="hbar"><span>${esc(i.label)}</span>${ui.bar(i.value)}<b class="mono">${Math.round(i.value)}</b></div>`).join("");

  /* multi-series line chart. series: [{name, values:[n|null], color}] */
  ui.line = (series, labels) => {
    const W = 640, H = 220, P = 30, n = labels.length, x = i => P + (n < 2 ? 0 : (i * (W - 2 * P)) / (n - 1)), y = v => H - P - (v / 100) * (H - 2 * P);
    let g = [0, 25, 50, 75, 100].map(v => `<line x1="${P}" x2="${W - P}" y1="${y(v)}" y2="${y(v)}" stroke="var(--line)"/><text x="4" y="${y(v) + 4}" fill="var(--muted)" font-size="10">${v}</text>`).join("");
    const step = Math.max(1, Math.ceil(n / 8));
    g += labels.map((l, i) => (i % step === 0 ? `<text x="${x(i)}" y="${H - 8}" fill="var(--muted)" font-size="10" text-anchor="middle">${esc(l)}</text>` : "")).join("");
    const paths = series.map(s => {
      const pts = s.values.map((v, i) => (v == null ? null : [x(i), y(v)])).filter(Boolean);
      if (!pts.length) return "";
      return `<path d="${pts.map((p, i) => (i ? "L" : "M") + p[0].toFixed(1) + " " + p[1].toFixed(1)).join(" ")}" fill="none" stroke="${s.color}" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"/>` + pts.map(p => `<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="3" fill="${s.color}"/>`).join("");
    }).join("");
    return `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img">${g}${paths}</svg><div class="legend">${series.map(s => `<span><i style="background:${s.color}"></i>${esc(s.name)}</span>`).join("")}</div>`;
  };

  ui.chips = (name, opts, sel = []) => `<div class="chips">${opts.map(o => `<label class="chip"><input type="checkbox" name="${name}" value="${esc(o)}" ${sel.includes(o) ? "checked" : ""}><span>${esc(o)}</span></label>`).join("")}</div>`;
  ui.radioChips = (name, opts, sel) => `<div class="chips">${opts.map(o => `<label class="chip"><input type="radio" name="${name}" value="${esc(o)}" ${sel === o ? "checked" : ""}><span>${esc(o)}</span></label>`).join("")}</div>`;
  ui.rating = (name, val) => `<div class="rating" role="radiogroup">${[1, 2, 3, 4, 5].map(n => `<label><input type="radio" name="${name}" value="${n}" ${+val === n ? "checked" : ""}><span>${n}</span></label>`).join("")}</div>`;
  ui.field = (label, inner) => `<label class="f">${esc(label)}${inner}</label>`;
  ui.group = (label, inner) => `<div class="f" style="display:grid;gap:6px;font-size:13px;color:var(--silver);font-weight:500"><span>${esc(label)}</span>${inner}</div>`;
  ui.options = (obj, sel) => Object.entries(obj).map(([k, v]) => `<option value="${esc(k)}" ${k === sel ? "selected" : ""}>${esc(v)}</option>`).join("");

  ui.formObj = f => {
    const o = {};
    for (const el of f.elements) {
      if (!el.name) continue;
      if (el.type === "checkbox") { if (el.dataset.bool !== undefined) o[el.name] = el.checked; else { (o[el.name] = o[el.name] || []); if (el.checked) o[el.name].push(el.value); } }
      else if (el.type === "radio") { if (el.checked) o[el.name] = el.value; }
      else o[el.name] = el.value;
    }
    return o;
  };

  /* modal(title, formHtml, onSubmit(obj, form)) — closes when onSubmit resolves */
  ui.modal = (title, body, onSubmit, label = "Save") => {
    const d = document.createElement("dialog");
    d.innerHTML = `<form><h2>${esc(title)}</h2>${body}<div class="foot"><button type="button" class="btn ghost" data-x>Cancel</button><button class="btn primary">${esc(label)}</button></div></form>`;
    document.body.appendChild(d);
    const f = d.querySelector("form"), close = () => { d.close(); d.remove(); };
    d.querySelector("[data-x]").onclick = close;
    d.addEventListener("cancel", () => d.remove());
    f.onsubmit = async e => {
      e.preventDefault();
      const b = f.querySelector(".btn.primary"); b.disabled = true;
      try { await onSubmit(ui.formObj(f), f); close(); } catch (err) { b.disabled = false; MP.fail(err); }
    };
    d.showModal();
    return d;
  };

  /* tabs(rootEl): buttons[data-tab] toggle sections #tab-<id>; remembers #hash */
  ui.tabs = (root, onChange) => {
    const btns = [...root.querySelectorAll("[data-tab]")];
    const show = id => { btns.forEach(b => b.classList.toggle("on", b.dataset.tab === id)); btns.forEach(b => { const s = document.getElementById("tab-" + b.dataset.tab); if (s) s.hidden = b.dataset.tab !== id; }); if (onChange) onChange(id); };
    btns.forEach(b => (b.onclick = () => { history.replaceState(null, "", "#" + b.dataset.tab); show(b.dataset.tab); }));
    const h = location.hash.slice(1); show(btns.some(b => b.dataset.tab === h) ? h : btns[0].dataset.tab);
  };

  ui.pill = (t, cls = "") => `<span class="pill ${cls}">${esc(t)}</span>`;
  ui.list = (arr, cls = "") => `<ul class="list ${cls}">${arr.map(t => `<li><span class="dot"></span><span>${esc(t)}</span></li>`).join("")}</ul>`;
  ui.download = (name, text, type = "application/json") => { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([text], { type })); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); };
})();
