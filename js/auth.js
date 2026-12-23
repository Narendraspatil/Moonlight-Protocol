/* Moonlight Protocol — login page logic (magic link, email + password). */
(async function () {
  const $ = MP.$, msg = (t, bad) => { const m = $("#authMsg"); m.textContent = t; m.className = "small " + (bad ? "" : "muted"); m.style.color = bad ? "var(--bad)" : ""; };
  if (!MP.configured) { $("#setup").hidden = false; $("#authCard").hidden = true; return; }
  const base = new URL("index.html", location.href).href;

  async function route() {
    let target = "dashboard.html";
    try { const { data } = await MP.sb.from("settings").select("onboarded").maybeSingle(); if (data && !data.onboarded) target = "onboarding.html"; } catch (e) { /* schema not ready: go to dashboard which explains */ }
    location.replace(target);
  }
  const { data: { session } } = await MP.sb.auth.getSession();
  if (session) return route();
  MP.sb.auth.onAuthStateChange((ev, s) => { if (s && ev === "SIGNED_IN") route(); });

  const email = () => $("#email").value.trim(), pass = () => $("#password").value;
  const busy = (b, on) => { b.disabled = on; };
  async function run(btn, fn) { busy(btn, true); msg(""); try { await fn(); } catch (e) { msg(e.message || "Something went wrong", true); } busy(btn, false); }

  $("#btnMagic").onclick = e => run(e.target, async () => {
    if (!email()) throw new Error("Enter your email first.");
    const { error } = await MP.sb.auth.signInWithOtp({ email: email(), options: { emailRedirectTo: base, shouldCreateUser: true } });
    if (error) throw error;
    msg("Magic link sent. Open it on this device to sign in.");
  });
  $("#authForm").onsubmit = e => { e.preventDefault(); run($("#btnPass"), async () => {
    if (!email() || !pass()) throw new Error("Enter email and password.");
    const { error } = await MP.sb.auth.signInWithPassword({ email: email(), password: pass() });
    if (error) throw error;
  }); };
  $("#btnSignup").onclick = e => run(e.target, async () => {
    if (!email() || pass().length < 8) throw new Error("Use your email and a password of at least 8 characters.");
    const { data, error } = await MP.sb.auth.signUp({ email: email(), password: pass(), options: { emailRedirectTo: base } });
    if (error) throw error;
    if (!data.session) msg("Account created. Check your email to confirm, then sign in.");
  });
  $("#btnReset").onclick = e => run(e.target, async () => {
    if (!email()) throw new Error("Enter your email first.");
    const { error } = await MP.sb.auth.resetPasswordForEmail(email(), { redirectTo: base });
    if (error) throw error;
    msg("Reset link sent. After opening it you can set a new password in Settings.");
  });
})();
