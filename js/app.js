/* Moonlight Protocol — core: Supabase client, helpers, data access, auth guard, app shell. */
(function () {
  "use strict";
  const cfg = window.MP_CONFIG || {};
  const MP = (window.MP = window.MP || {});
  MP.configured = !!(window.supabase && cfg.SUPABASE_URL && cfg.SUPABASE_ANON_KEY && !/YOUR_/.test(cfg.SUPABASE_URL + cfg.SUPABASE_ANON_KEY));
  MP.sb = MP.configured ? window.supabase.createClient(cfg.SUPABASE_URL, cfg.SUPABASE_ANON_KEY, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true } }) : null;

  /* ---------- helpers ---------- */
  MP.$ = (s, r = document) => r.querySelector(s);
  MP.$$ = (s, r = document) => [...r.querySelectorAll(s)];
  MP.esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const D = MP.cycle._D;
  MP.iso = D.iso; MP.parse = D.parse; MP.diff = D.diff; MP.addDays = D.add; MP.avg = D.avg;
  MP.today = () => D.iso(new Date());
  MP.fmt = (s, o) => D.parse(s).toLocaleDateString(undefined, o || { day: "numeric", month: "short", year: "numeric" });
  MP.fmtShort = s => MP.fmt(s, { day: "numeric", month: "short" });
  MP.hash = str => { let h = 2166136261; for (const ch of String(str)) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  MP.rot = (arr, seed, n) => { if (!arr.length) return []; const s = MP.hash(seed) % arr.length, out = []; for (let i = 0; i < Math.min(n, arr.length); i++) out.push(arr[(s + i) % arr.length]); return out; };
  MP.csv = s => String(s || "").split(",").map(x => x.trim()).filter(Boolean);
  MP.own = row => Object.assign({}, row, { user_id: MP.user.id });
  MP.toast = (msg, kind) => { const t = document.createElement("div"); t.className = "toast " + (kind || ""); t.textContent = msg; document.body.appendChild(t); setTimeout(() => t.remove(), 3600); };
  MP.fail = (e, msg) => { console.error(e); MP.toast((msg || "Something went wrong") + (e && e.message ? ": " + e.message : ""), "bad"); };
  MP.theme = () => MPC.THEMES[(MP.ctx && MP.ctx.settings && MP.ctx.settings.theme) || "space"] || MPC.THEMES.space;
  MP.stealth = () => !MP.ctx || MP.ctx.settings.stealth_mode !== false;
  MP.phaseName = k => (MP.stealth() ? MP.theme().codes[k].name : MPC.PHASES[k].label);
  try { document.documentElement.dataset.theme = localStorage.getItem("mp_theme") || "dark"; } catch (e) { /* storage blocked */ }

  /* ---------- data access ---------- */
  const must = ({ data, error }) => { if (error) throw error; return data; };
  MP.db = {
    list: async (t, f) => { let q = MP.sb.from(t).select("*"); if (f) q = f(q); return must(await q) || []; },
    one: async (t, f) => { let q = MP.sb.from(t).select("*"); if (f) q = f(q); return must(await q.maybeSingle()); },
    insert: async (t, row) => { const d = must(await MP.sb.from(t).insert(row).select()); return Array.isArray(row) ? d : d[0]; },
    update: async (t, id, patch, key = "id") => { const d = must(await MP.sb.from(t).update(patch).eq(key, id).select()); return d && d[0]; },
    upsert: async (t, row, onConflict, ignoreDuplicates = false) => must(await MP.sb.from(t).upsert(row, { onConflict, ignoreDuplicates }).select()),
    remove: async (t, id, key = "id") => { must(await MP.sb.from(t).delete().eq(key, id).select()); }
  };

  /* ---------- context ---------- */
  MP.loadContext = async () => {
    const uid = MP.user.id;
    const [profile, settings, prefs, cycles] = await Promise.all([
      MP.db.one("profiles", q => q.eq("user_id", uid)), MP.db.one("settings", q => q.eq("user_id", uid)),
      MP.db.one("partner_preferences", q => q.eq("user_id", uid)), MP.db.list("cycle_data", q => q.order("start_date", { ascending: false }))
    ]);
    const ctx = MP.ctx = { user: MP.user, profile: profile || {}, settings: settings || { onboarded: false, theme: "space", stealth_mode: true }, prefs: prefs || { favorites: {}, support_prefs: [] }, cycles };
    ctx.refreshCycle = () => { ctx.cs = MP.cycle.state(ctx.cycles, ctx.profile, MP.today()); };
    ctx.refreshCycle();
    return ctx;
  };

  /* ---------- boot ---------- */
  MP.setupScreen = () => {
    document.body.classList.remove("loading");
    document.body.innerHTML = '<div class="auth-wrap"><div class="card auth-card"><p class="eyebrow">Setup required</p><h2>Connect Supabase</h2><p class="muted">Open <code>js/config.js</code> and paste your Supabase Project URL and anon key, then reload. See docs/MANUAL.md.</p></div></div>';
  };
  MP.boot = async (opts, render) => {
    if (!MP.configured) return MP.setupScreen();
    const { data: { session } } = await MP.sb.auth.getSession();
    if (!session) return location.replace("index.html");
    MP.user = session.user;
    try { await MP.loadContext(); } catch (e) {
      document.body.classList.remove("loading");
      return MP.fail(e, "Could not load data. Did you run supabase/schema.sql?");
    }
    if (!MP.ctx.settings.onboarded && opts.page !== "onboarding") return location.replace("onboarding.html");
    if (!opts.bare) MP.renderShell(opts.page);
    document.body.classList.remove("loading");
    try { await render(MP.ctx); } catch (e) { MP.fail(e); }
  };

  /* ---------- shell ---------- */
  const I = {
    dashboard: '<rect x="3" y="3" width="7" height="9"/><rect x="14" y="3" width="7" height="5"/><rect x="14" y="12" width="7" height="9"/><rect x="3" y="16" width="7" height="5"/>',
    playbook: '<path d="M4 4h16v16H4z"/><path d="M8 8h8M8 12h8M8 16h5"/>',
    journal: '<path d="M5 3h12a2 2 0 0 1 2 2v16H7a2 2 0 0 1-2-2z"/><path d="M9 8h6M9 12h6"/>',
    inventory: '<path d="M3 7l9-4 9 4-9 4z"/><path d="M3 7v10l9 4 9-4V7M12 11v10"/>',
    memories: '<path d="M12 21s-8-5.3-8-11a4.5 4.5 0 0 1 8-2.7A4.5 4.5 0 0 1 20 10c0 5.7-8 11-8 11z"/>',
    dates: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M8 3v4M16 3v4M3 10h18"/>',
    training: '<path d="M2 9l10-5 10 5-10 5z"/><path d="M6 11v5c0 1.5 3 3 6 3s6-1.5 6-3v-5"/>',
    knowledge: '<circle cx="12" cy="12" r="9"/><path d="M12 8h.01M11 12h1v5h1"/>',
    recovery: '<path d="M12 4v16M4 12h16"/>',
    analytics: '<path d="M4 20V10M10 20V4M16 20v-8M22 20H2"/>',
    signals: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10 21h4"/>',
    settings: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2"/>',
    more: '<path d="M4 7h16M4 12h16M4 17h16"/>'
  };
  MP.NAV = [["dashboard", "Dashboard"], ["playbook", "Playbook"], ["journal", "Journal"], ["inventory", "Inventory"], ["memories", "Memories"], ["dates", "Date Planner"], ["training", "Training"], ["knowledge", "Knowledge"], ["recovery", "Recovery Kit"], ["analytics", "Analytics"], ["notifications", "Signals"], ["settings", "Settings"]];
  const icon = k => `<svg viewBox="0 0 24 24" aria-hidden="true">${I[k === "notifications" ? "signals" : k] || I.dashboard}</svg>`;
  MP.renderShell = page => {
    const nav = MP.NAV.map(([k, l]) => `<a href="${k}.html" class="${k === page ? "on" : ""}" ${k === page ? 'aria-current="page"' : ""}>${icon(k)}<span>${l}</span>${k === "notifications" ? '<em class="badge" id="unreadBadge" hidden></em>' : ""}</a>`).join("");
    const quick = ["dashboard", "playbook", "journal", "memories"].map(k => `<a href="${k}.html" class="${k === page ? "on" : ""}">${icon(k)}<span>${MP.NAV.find(n => n[0] === k)[1]}</span></a>`).join("");
    MP.$("#shell").innerHTML = `
      <div class="topbar"><button id="menuBtn" aria-label="Menu">☰</button><b>Moonlight Protocol</b></div>
      <aside class="sidebar"><div class="brand"><svg viewBox="0 0 24 24"><path d="M18 14.2A6.8 6.8 0 1 1 9.8 6a5.6 5.6 0 0 0 8.2 8.2z"/></svg><div>Moonlight<small>Protocol</small></div></div>
        <nav class="nav">${nav}</nav>
        <div class="side-foot"><span>${MP.esc(MP.user.email || "")}</span>
          <div class="row"><button class="btn sm ghost" id="themeBtn">Light / Dark</button><button class="btn sm ghost" id="coverBtn" title="Esc twice">Hide screen</button><button class="btn sm ghost" id="outBtn">Sign out</button></div></div></aside>
      <nav class="bottomnav">${quick}<a href="#" id="moreBtn">${icon("more")}<span>More</span></a></nav>`;
    MP.$("#menuBtn").onclick = MP.$("#moreBtn").onclick = e => { e.preventDefault(); document.body.classList.toggle("nav-open"); };
    MP.$("#view").addEventListener("click", () => document.body.classList.remove("nav-open"));
    MP.$("#outBtn").onclick = async () => { await MP.sb.auth.signOut(); location.replace("index.html"); };
    MP.$("#themeBtn").onclick = () => { const n = document.documentElement.dataset.theme === "light" ? "dark" : "light"; document.documentElement.dataset.theme = n; try { localStorage.setItem("mp_theme", n); } catch (e) { /* ignore */ } };
    const cover = () => { if (MP.$("#cover")) return; const c = document.createElement("div"); c.id = "cover"; c.onclick = () => c.remove(); document.body.appendChild(c); };
    MP.$("#coverBtn").onclick = cover;
    let last = 0; document.addEventListener("keydown", e => { if (e.key === "Escape") { const n = Date.now(); if (n - last < 600) cover(); last = n; } });
    MP.engine && MP.engine.unreadCount().then(n => { const b = MP.$("#unreadBadge"); if (b && n) { b.textContent = n; b.hidden = false; } }).catch(() => {});
  };
})();
