// Moonlight Protocol — secret email system (Supabase Edge Function, Deno).
// Runs hourly via pg_cron. For each user whose local hour matches their delivery hour it sends coded emails.
// Secrets: RESEND_API_KEY, MAIL_FROM, CRON_SECRET (SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY are provided automatically).
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.4";
import { CODES, ACTIONS } from "./codes.ts";

const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
const RESEND = Deno.env.get("RESEND_API_KEY") ?? "";
const FROM = Deno.env.get("MAIL_FROM") ?? "Mission Control <onboarding@resend.dev>";
const SECRET = Deno.env.get("CRON_SECRET") ?? "";

const D = {
  parse: (s: string) => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d, 12); },
  diff: (a: string, b: string) => Math.round((D.parse(b).getTime() - D.parse(a).getTime()) / 864e5),
  add: (s: string, n: number) => { const d = D.parse(s); d.setDate(d.getDate() + n); return D.iso(d); },
  iso: (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`,
};

// Mirrors js/cycle.js (kept intentionally small)
function cycleState(cycles: any[], profile: any, date: string) {
  const past = cycles.filter((c) => c.start_date <= date).sort((a, b) => (a.start_date < b.start_date ? 1 : -1));
  if (!past.length) return null;
  let cl = profile?.avg_cycle_length ?? 28; const pl = profile?.avg_period_length ?? 5;
  const asc = [...cycles].sort((a, b) => (a.start_date < b.start_date ? -1 : 1)), gaps: number[] = [];
  for (let i = 1; i < asc.length; i++) { const g = D.diff(asc[i - 1].start_date, asc[i].start_date); if (g >= 18 && g <= 60) gaps.push(g); }
  if (gaps.length >= 3) cl = Math.round(gaps.slice(-6).reduce((a, b) => a + b, 0) / Math.min(6, gaps.length));
  let start = past[0].start_date, day = D.diff(start, date) + 1, late = 0;
  if (day > cl) { const over = day - cl; if (over <= 7) { late = over; day = cl; } else { start = D.add(start, Math.floor((day - 1) / cl) * cl); day = D.diff(start, date) + 1; } }
  const ov = Math.max(cl - 14, pl + 3);
  const layout = [["menstrual", 1, pl], ["follicular", pl + 1, ov - 2], ["ovulatory", ov - 1, ov + 1], ["luteal", ov + 2, cl - 5], ["premenstrual", Math.max(cl - 4, ov + 2), cl]]
    .filter((p) => (p[1] as number) <= (p[2] as number));
  const ph = layout.find((p) => day >= (p[1] as number) && day <= (p[2] as number)) ?? layout[layout.length - 1];
  return { phase: ph[0] as string, day, dayInPhase: day - (ph[1] as number) + 1, daysToNext: late ? 0 : Math.max(0, cl - day + 1) };
}

function localParts(tz: string, now: Date) {
  const f = new Intl.DateTimeFormat("en-CA", { timeZone: tz, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", hourCycle: "h23", weekday: "short" });
  const p: Record<string, string> = {}; f.formatToParts(now).forEach((x) => (p[x.type] = x.value));
  return { date: `${p.year}-${p.month}-${p.day}`, hour: +p.hour, weekday: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(p.weekday), dom: +p.day };
}

const esc = (s: string) => s.replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]!));
function wrap(subject: string, text: string) {
  const body = esc(text).split("\n\n").map((p) => `<p style="margin:0 0 14px">${p.replace(/\n/g, "<br>")}</p>`).join("");
  return `<div style="background:#05070d;padding:24px;font-family:Inter,Arial,sans-serif"><div style="max-width:520px;margin:auto;background:#0d1527;border:1px solid #1d2a47;border-radius:14px;padding:24px;color:#e8edf8;line-height:1.55"><div style="font:600 11px monospace;letter-spacing:.14em;color:#7fb2ff;text-transform:uppercase;margin-bottom:12px">${esc(subject)}</div>${body}</div></div>`;
}

async function send(to: string, subject: string, text: string) {
  const r = await fetch("https://api.resend.com/emails", {
    method: "POST", headers: { Authorization: `Bearer ${RESEND}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from: FROM, to: [to], subject, text, html: wrap(subject, text) }),
  });
  if (!r.ok) throw new Error(`Resend ${r.status}: ${await r.text()}`);
}

Deno.serve(async (req) => {
  if (!SECRET || req.headers.get("x-cron-secret") !== SECRET) return new Response("forbidden", { status: 403 });
  if (!RESEND) return new Response("RESEND_API_KEY missing", { status: 500 });
  const now = new Date(), report: any[] = [];
  const { data: users } = await sb.from("settings").select("*").eq("email_enabled", true).not("email_address", "is", null);

  for (const s of users ?? []) {
    try {
      const { data: profile } = await sb.from("profiles").select("*").eq("user_id", s.user_id).maybeSingle();
      const tz = profile?.timezone || "UTC", L = localParts(tz, now);
      if (L.hour !== s.brief_hour) continue;
      const { data: cycles } = await sb.from("cycle_data").select("*").eq("user_id", s.user_id);
      const st = cycleState(cycles ?? [], profile, L.date); if (!st) continue;
      const theme = CODES[s.theme] ? s.theme : "space", code = CODES[theme][st.phase];
      const kinds = s.email_kinds ?? {};

      // upcoming markers within 14 days
      const { data: dates } = await sb.from("important_dates").select("*").eq("user_id", s.user_id);
      const marks: string[] = [], soon: string[] = [];
      for (const d of dates ?? []) {
        let next = d.event_date;
        if (d.recurring) { const [, m, dd] = d.event_date.split("-"); next = `${L.date.slice(0, 4)}-${m}-${dd}`; if (next < L.date) next = `${+L.date.slice(0, 4) + 1}-${m}-${dd}`; }
        const n = D.diff(L.date, next);
        if (n >= 0 && n <= 14) marks.push(`${CODES[theme].marker}: ${d.title} in ${n} day${n === 1 ? "" : "s"}.`);
        if (n >= 0 && n <= 7) soon.push(d.title);
      }

      // which kinds are due now
      const due: string[] = [];
      if (kinds.daily_brief !== false) due.push("daily_brief");
      if (kinds.weekly_brief !== false && L.weekday === s.weekly_day) due.push("weekly_brief");
      if (kinds.monthly_review !== false && L.dom === 1) due.push("monthly_review");
      if (kinds.mission_alert !== false && (st.dayInPhase === 1 && (st.phase === "menstrual" || st.phase === "premenstrual"))) due.push("mission_alert");
      if (kinds.support_opportunity !== false && ((st.dayInPhase === 1 && (st.phase === "follicular" || st.phase === "ovulatory")) || soon.length)) due.push("support_opportunity");

      // simple stats
      const since7 = D.add(L.date, -6), since30 = D.add(L.date, -29);
      const { count: j7 } = await sb.from("journal_entries").select("id", { count: "exact", head: true }).eq("user_id", s.user_id).gte("entry_date", since7);
      const { count: j30 } = await sb.from("journal_entries").select("id", { count: "exact", head: true }).eq("user_id", s.user_id).gte("entry_date", since30);
      const { count: m30 } = await sb.from("missions").select("id", { count: "exact", head: true }).eq("user_id", s.user_id).eq("status", "done").gte("mission_date", since30);

      for (const kind of due) {
        const key = `email:${kind}:${L.date}`;
        const { data: ins } = await sb.from("notifications").upsert(
          { user_id: s.user_id, theme, category: kind, title: kind, body: code.name, channel: "email", dedupe_key: key },
          { onConflict: "user_id,dedupe_key", ignoreDuplicates: true },
        ).select();
        if (!ins?.length) continue; // already sent today

        const { data: tpl } = await sb.from("email_templates").select("subject,body").eq("user_id", s.user_id).eq("kind", kind).eq("theme", theme).maybeSingle();
        const vars: Record<string, string> = {
          date: L.date, code_name: code.name, signal: code.signal, action: ACTIONS[st.phase],
          countdown: st.daysToNext ? `Next transition in ${st.daysToNext} days.` : "Next transition: any day now.",
          markers: marks.join("\n"), stats: `${j7 ?? 0} journal days this week, ${j30 ?? 0} this month, ${m30 ?? 0} missions completed.`,
          hq: CODES[theme].hq, sign: CODES[theme].sign,
        };
        const fill = (t: string) => t.replace(/\{\{(\w+)\}\}/g, (_, k) => vars[k] ?? "").replace(/\n{3,}/g, "\n\n").trim();
        const subject = fill(tpl?.subject ?? `{{hq}} · ${kind.replace("_", " ")} · {{date}}`);
        const text = fill(tpl?.body ?? "{{hq}}\n\nStatus: {{code_name}}\n{{signal}}\n\nAction: {{action}}\n\n— {{sign}}");
        await send(s.email_address, subject, text);
        report.push({ user: s.user_id, kind });
      }
    } catch (e) { report.push({ user: s.user_id, error: String(e) }); }
  }
  return new Response(JSON.stringify({ sent: report }), { headers: { "Content-Type": "application/json" } });
});
