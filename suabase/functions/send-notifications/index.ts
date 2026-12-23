// =====================================================================
// MOONLIGHT PROTOCOL — secret email Edge Function
//
// Called every hour by pg_cron (see sql/cron.sql) with header  x-cron-secret.
// For every user with email_enabled = true, at their chosen local hour it sends:
//   • Daily Brief         (every day)
//   • Mission Alert / Support Opportunity   (when the phase changes)
//   • Weekly Brief        (on their chosen weekday)
//   • Monthly Review      (on the 1st of the month)
//
// It can also be called from the app with the user's own login token
// (Settings → "Send test brief") — that sends one daily brief immediately.
//
// All wording comes from coded templates. A final guard blocks the five
// forbidden clinical words from ever leaving the building.
// =====================================================================
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SERVICE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const RESEND_API_KEY = Deno.env.get("RESEND_API_KEY") ?? "";
const FROM_EMAIL = Deno.env.get("FROM_EMAIL") ?? "Mission Control <onboarding@resend.dev>";
const CRON_SECRET = Deno.env.get("CRON_SECRET") ?? "";

const BANNED = /period|pms|hormon|menstru|ovulat/i;
const FALLBACK = "Routine update available. Open the console.";

const admin = createClient(SUPABASE_URL, SERVICE_KEY, { auth: { persistSession: false } });

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-cron-secret",
};

const THEMES: Record<string, { alias: string; phases: Record<string, string> }> = {
  space:    { alias: "Mission Control", phases: { menstrual: "Low Orbit", follicular: "Ascent", ovulatory: "Peak Altitude", luteal: "Descent", late: "Re-entry Prep" } },
  agent:    { alias: "Handler",         phases: { menstrual: "Lockdown", follicular: "Open Field", ovulatory: "High Visibility", luteal: "Quiet Watch", late: "Extraction Prep" } },
  rpg:      { alias: "Quest Log",       phases: { menstrual: "Rest at the Inn", follicular: "Level Up", ovulatory: "Power Surge", luteal: "Dungeon Crawl", late: "Camp Prep" } },
  military: { alias: "Command",         phases: { menstrual: "Defensive Posture", follicular: "Advance", ovulatory: "Peak Readiness", luteal: "Fortify", late: "Resupply Window" } },
  fantasy:  { alias: "The Realm",       phases: { menstrual: "Moon Gate", follicular: "Spring Court", ovulatory: "Golden Hour", luteal: "Twilight Vale", late: "Dusk Watch" } },
};

// Neutral objective lines per phase (nothing here reveals what they refer to).
const OBJECTIVES: Record<string, string[]> = {
  menstrual: [
    "Take one chore off her list without being asked.",
    "Arrange a warm drink or a comfort snack.",
    "Keep tonight's plan simple and flexible.",
    "Check in once, kindly. Then give her room.",
  ],
  follicular: [
    "Suggest something new to do together.",
    "Ask about a goal she is excited about.",
    "Plan something small for the weekend.",
    "Invite her on a walk or a new cafe.",
  ],
  ovulatory: [
    "Book something nice and let her simply show up.",
    "Give one specific, sincere compliment.",
    "Put the phone away for one full hour.",
    "Take a photo worth keeping.",
  ],
  luteal: [
    "Listen first. Offer solutions only if asked.",
    "Keep promises small and exact today.",
    "Save heavy topics for a calm daytime moment.",
    "Make one decision for both of you.",
  ],
  late: [
    "Run a supply check: snacks, comfort items, essentials.",
    "Clear one obligation from her week.",
    "Prepare a low-effort plan for the next few evenings.",
    "Pick something she likes and have it ready.",
  ],
};

// ---------- tiny date utils (UTC arithmetic on YYYY-MM-DD strings) ----------
const parse = (iso: string) => { const [y, m, d] = iso.slice(0, 10).split("-").map(Number); return Date.UTC(y, m - 1, d); };
const daysBetween = (a: string, b: string) => Math.round((parse(b) - parse(a)) / 864e5);
const addDays = (iso: string, n: number) => new Date(parse(iso) + n * 864e5).toISOString().slice(0, 10);

function localParts(tz: string, now = new Date()) {
  let zone = tz || "UTC";
  try { new Intl.DateTimeFormat("en-US", { timeZone: zone }); } catch { zone = "UTC"; }
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: zone, year: "numeric", month: "2-digit", day: "2-digit",
    hour: "2-digit", hourCycle: "h23", weekday: "short",
  }).formatToParts(now);
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? "";
  const wk = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(get("weekday"));
  return {
    date: `${get("year")}-${get("month")}-${get("day")}`,
    hour: parseInt(get("hour"), 10) % 24,
    weekday: wk,
    dayOfMonth: parseInt(get("day"), 10),
    monthName: new Intl.DateTimeFormat("en-US", { timeZone: zone, month: "long", year: "numeric" }).format(now),
  };
}

// ---------- cycle engine (must match js/cycle.js) ----------
function segments(L: number, p: number) {
  L = Math.min(45, Math.max(21, L)); p = Math.min(10, Math.max(2, p));
  let ov = Math.max(p + 3, L - 14); ov = Math.min(ov, L - 3);
  const lutealStart = ov + 2;
  const lutealLen = L - lutealStart + 1;
  const lateLen = Math.min(5, Math.max(1, lutealLen - 2));
  return [
    { key: "menstrual", start: 1, end: p },
    { key: "follicular", start: p + 1, end: ov - 2 },
    { key: "ovulatory", start: ov - 1, end: ov + 1 },
    { key: "luteal", start: lutealStart, end: L - lateLen },
    { key: "late", start: L - lateLen + 1, end: L },
  ];
}

function phaseFor(start: string, L: number, p: number, today: string) {
  L = Math.min(45, Math.max(21, L));
  const diff = daysBetween(start, today);
  const day = ((diff % L) + L) % L + 1;
  const segs = segments(L, p);
  const seg = segs.find((s) => day >= s.start && day <= s.end) ?? segs[0];
  const next = segs[(segs.indexOf(seg) + 1) % segs.length];
  const daysLeft = seg.end - day + 1;
  return { day, key: seg.key, isStart: day === seg.start, daysLeft, nextKey: next.key, L };
}

// ---------- helpers ----------
const clean = (s: string) => (BANNED.test(s) ? FALLBACK : s);
const hash = (str: string) => { let h = 2166136261; for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));
const fill = (tpl: string, vars: Record<string, string>) => tpl.replace(/\{\{(\w+)\}\}/g, (_, k) => vars[k] ?? "");

type Block = { h: string; lines: string[] };

function renderEmail(alias: string, subject: string, intro: string, blocks: Block[], outro: string) {
  const text = [intro, "", ...blocks.flatMap((b) => [b.h.toUpperCase(), ...b.lines.map((l) => "- " + l), ""]), outro].join("\n");
  const rows = blocks.map((b) =>
    `<tr><td style="padding:18px 0 4px;color:#8fb4ff;font:600 12px/1.2 -apple-system,Segoe UI,Roboto,sans-serif;letter-spacing:.12em;text-transform:uppercase">${esc(b.h)}</td></tr>` +
    b.lines.map((l) => `<tr><td style="padding:6px 0;color:#e8edf7;font:400 15px/1.5 -apple-system,Segoe UI,Roboto,sans-serif;border-bottom:1px solid #1b2740">${esc(l)}</td></tr>`).join("")
  ).join("");
  const html = `<!doctype html><html><body style="margin:0;background:#05080f;padding:24px">
<table role="presentation" width="100%" style="max-width:560px;margin:0 auto;background:#0b1424;border:1px solid #1b2740;border-radius:14px;padding:28px">
<tr><td style="color:#9aa8c2;font:600 11px/1 -apple-system,Segoe UI,Roboto,sans-serif;letter-spacing:.2em;text-transform:uppercase">${esc(alias)}</td></tr>
<tr><td style="padding:10px 0 4px;color:#f4f7ff;font:600 20px/1.3 -apple-system,Segoe UI,Roboto,sans-serif">${esc(subject)}</td></tr>
<tr><td style="padding:4px 0 8px;color:#c5d0e6;font:400 15px/1.5 -apple-system,Segoe UI,Roboto,sans-serif">${esc(intro)}</td></tr>
${rows}
<tr><td style="padding-top:22px;color:#7d8aa5;font:italic 13px/1.4 -apple-system,Segoe UI,Roboto,sans-serif">${esc(outro)}</td></tr>
</table></body></html>`;
  return { html, text };
}

async function sendMail(to: string, subject: string, html: string, text: string) {
  if (!RESEND_API_KEY) return { ok: false, error: "RESEND_API_KEY is not set" };
  const r = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${RESEND_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from: FROM_EMAIL, to: [to], subject, html, text }),
  });
  if (!r.ok) return { ok: false, error: `${r.status} ${await r.text()}` };
  return { ok: true, error: "" };
}

// ---------- per-user work ----------
type Tpl = { theme: string; kind: string; phase: string | null; subject: string | null; body: string };

async function processUser(userId: string, templates: Tpl[], force: boolean) {
  const sent: string[] = [];
  const [s, u, c, d, g] = await Promise.all([
    admin.from("settings").select("*").eq("user_id", userId).single(),
    admin.from("users").select("email").eq("id", userId).single(),
    admin.from("cycle_data").select("start_date,cycle_length,period_length").eq("user_id", userId).order("start_date", { ascending: false }).limit(1),
    admin.from("important_dates").select("title,event_date,recurring").eq("user_id", userId),
    admin.from("gift_inventory").select("name,last_purchased,restock_days").eq("user_id", userId),
  ]);
  const settings = s.data; if (!settings) return sent;
  const cycle = c.data?.[0]; if (!cycle) return sent;
  const to = settings.email_address || u.data?.email; if (!to) return sent;

  const theme = THEMES[settings.theme] ? settings.theme : "space";
  const T = THEMES[theme];
  const lp = localParts(settings.timezone);
  if (!force && lp.hour !== settings.brief_hour) return sent;

  const ph = phaseFor(cycle.start_date, cycle.cycle_length, cycle.period_length, lp.date);
  const code = clean(T.phases[ph.key]);
  const nextCode = clean(T.phases[ph.nextKey]);
  const tplFor = (kind: string) => templates.find((t) => t.theme === theme && t.kind === kind);
  const outro = clean(tplFor("outro")?.body ?? "");

  // pick a coded one-liner for the current phase
  const notePool = templates.filter((t) => t.theme === theme && t.kind === "notification" && t.phase === (ph.key === "late" ? "luteal" : ph.key));
  const generalPool = templates.filter((t) => t.theme === theme && t.kind === "notification" && !t.phase);
  const line = notePool.length ? notePool[hash(lp.date + userId) % notePool.length].body : (generalPool[0]?.body ?? FALLBACK);

  // objectives
  const objs = OBJECTIVES[ph.key];
  const start = hash(lp.date + "o" + userId) % objs.length;
  const objectives = [0, 1, 2].map((i) => objs[(start + i) % objs.length]);

  // upcoming events (14 days)
  const upcoming: string[] = [];
  for (const e of d.data ?? []) {
    let when = e.event_date as string;
    if (e.recurring) {
      const y = parseInt(lp.date.slice(0, 4), 10);
      for (const yy of [y, y + 1]) {
        const cand = `${yy}-${(e.event_date as string).slice(5, 10)}`;
        if (daysBetween(lp.date, cand) >= 0) { when = cand; break; }
      }
    }
    const n = daysBetween(lp.date, when);
    if (n >= 0 && n <= 14) upcoming.push(`${clean(e.title)} — ${n === 0 ? "today" : n === 1 ? "tomorrow" : "in " + n + " days"}`);
  }

  // supply check
  const stale = (g.data ?? []).filter((x) => {
    if (!x.restock_days) return false;
    if (!x.last_purchased) return true;
    return daysBetween(x.last_purchased, lp.date) > x.restock_days;
  }).length;

  const statusLines = [`Status: ${code}`, `Next transition: ${nextCode} in ${ph.daysLeft} day${ph.daysLeft === 1 ? "" : "s"}`];
  const baseBlocks = (): Block[] => {
    const b: Block[] = [{ h: "Status", lines: statusLines }, { h: "Signal", lines: [clean(line)] }, { h: "Objectives", lines: objectives }];
    if (upcoming.length) b.push({ h: "On the horizon", lines: upcoming });
    if (stale > 0 && (ph.key === "late" || ph.key === "menstrual" || ph.key === "luteal")) b.push({ h: "Inventory", lines: [`Supply check suggested: ${stale} item${stale === 1 ? "" : "s"} due for review.`] });
    return b;
  };

  const queue: { kind: string; dedupe: string; extra?: Block[] }[] = [];
  if (force) {
    queue.push({ kind: "daily_brief", dedupe: "test:" + Date.now() });
  } else {
    queue.push({ kind: "daily_brief", dedupe: "daily:" + lp.date });
    if (ph.isStart) queue.push({ kind: (ph.key === "menstrual" || ph.key === "late") ? "support_opportunity" : "mission_alert", dedupe: "alert:" + lp.date });
    if (lp.weekday === settings.weekly_day) queue.push({ kind: "weekly_brief", dedupe: "weekly:" + lp.date });
    if (lp.dayOfMonth === 1 && settings.monthly_review) queue.push({ kind: "monthly_review", dedupe: "monthly:" + lp.date.slice(0, 7) });
  }

  for (const item of queue) {
    // reserve the slot first so the same email is never sent twice
    const { data: row, error: insErr } = await admin.from("notifications").insert({
      user_id: userId, kind: item.kind, theme, channel: "email", dedupe_key: item.dedupe,
      title: item.kind, body: "(pending)", scheduled_for: new Date().toISOString(),
    }).select("id").single();
    if (insErr) { if ((insErr as any).code === "23505") continue; console.error(insErr); continue; }

    const shell = tplFor(item.kind);
    const vars = { date: lp.date, month: lp.monthName, phase: code };
    let subject = clean(fill(shell?.subject ?? "Brief · {{date}}", vars));
    let intro = clean(shell?.body ?? "Your update is ready.");
    let blocks = baseBlocks();

    if (item.kind === "weekly_brief" || item.kind === "monthly_review") {
      const span = item.kind === "weekly_brief" ? 7 : 30;
      const since = addDays(lp.date, -span);
      const [mh, je] = await Promise.all([
        admin.from("mission_history").select("mission_key").eq("user_id", userId).gte("mission_date", since).not("mission_key", "like", "lesson:%"),
        admin.from("journal_entries").select("day_quality,activities,entry_date").eq("user_id", userId).gte("entry_date", since),
      ]);
      const done = mh.data?.length ?? 0;
      const entries = je.data ?? [];
      const q = entries.filter((e) => e.day_quality).map((e) => e.day_quality as number);
      const avg = q.length ? (q.reduce((a, b) => a + b, 0) / q.length).toFixed(1) : "n/a";
      const days = new Set(entries.map((e) => e.entry_date)).size;
      const rate = Math.min(100, Math.round((done / (span * 3)) * 100));
      const stats = [`Objectives completed: ${done} (${rate}%)`, `Log days recorded: ${days} of ${span}`, `Morale index: ${avg} / 5`];
      if (item.kind === "monthly_review") {
        const acc: Record<string, number[]> = {};
        entries.forEach((e) => (e.activities ?? []).forEach((a: string) => { if (e.day_quality) (acc[a] ??= []).push(e.day_quality); }));
        const top = Object.entries(acc).filter(([, v]) => v.length >= 2)
          .map(([k, v]) => [k, v.reduce((a, b) => a + b, 0) / v.length] as [string, number])
          .sort((a, b) => b[1] - a[1]).slice(0, 3).map(([k, v]) => `${clean(k)} (${v.toFixed(1)})`);
        blocks = [{ h: "Debrief", lines: stats }, ...(top.length ? [{ h: "Best performers", lines: top }] : []), { h: "Next up", lines: statusLines }];
      } else {
        blocks = [{ h: "Week in review", lines: stats }, ...baseBlocks().filter((b) => b.h !== "Signal")];
      }
    } else if (item.kind === "mission_alert" || item.kind === "support_opportunity") {
      blocks = [{ h: "Status change", lines: [`Entering: ${code}`] }, { h: "Signal", lines: [clean(line)] }, { h: "Objectives", lines: objectives }];
    }

    const { html, text } = renderEmail(clean(T.alias), subject, intro, blocks, outro);
    const result = await sendMail(to, subject, html, text);
    await admin.from("notifications").update({
      title: subject, body: clean(line), sent_at: result.ok ? new Date().toISOString() : null,
      meta: result.ok ? { to_hint: to.replace(/(.).+(@.+)/, "$1***$2") } : { error: result.error },
    }).eq("id", row!.id);
    if (!result.ok) console.error("send failed", result.error);
    else sent.push(item.kind);
  }
  return sent;
}

// ---------- HTTP entry ----------
Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  const json = (obj: unknown, status = 200) => new Response(JSON.stringify(obj), { status, headers: { ...CORS, "Content-Type": "application/json" } });

  try {
    const { data: tplData, error: tplErr } = await admin.from("email_templates").select("theme,kind,phase,subject,body").is("user_id", null);
    if (tplErr) throw tplErr;
    const templates = (tplData ?? []) as Tpl[];

    // Mode A: scheduler
    if (CRON_SECRET && req.headers.get("x-cron-secret") === CRON_SECRET) {
      const { data: users, error } = await admin.from("settings").select("user_id").eq("email_enabled", true);
      if (error) throw error;
      const report: Record<string, string[]> = {};
      for (const u of users ?? []) report[u.user_id.slice(0, 8)] = await processUser(u.user_id, templates, false);
      return json({ ok: true, processed: users?.length ?? 0, report });
    }

    // Mode B: signed-in user pressing "Send test brief"
    const auth = req.headers.get("Authorization") ?? "";
    const token = auth.replace(/^Bearer\s+/i, "");
    if (token) {
      const { data: who, error } = await admin.auth.getUser(token);
      if (!error && who?.user) {
        const sent = await processUser(who.user.id, templates, true);
        return json({ ok: sent.length > 0, sent, hint: sent.length ? "Check your inbox." : "Nothing sent. Log a cycle start in Settings and set RESEND_API_KEY." });
      }
    }
    return json({ ok: false, error: "Unauthorized" }, 401);
  } catch (e) {
    console.error(e);
    return json({ ok: false, error: String((e as Error).message ?? e) }, 500);
  }
});
