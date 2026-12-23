# Architecture

## 1. Database design (Supabase Postgres)
All tables have `user_id uuid default auth.uid()` referencing `auth.users` with cascade delete, and RLS owner-only policies for select/insert/update/delete (role `authenticated`; `anon` is revoked).

| Table | Purpose | Notable columns |
|---|---|---|
| users | mirror of auth user | id, email |
| profiles | relationship profile + cycle basics | partner_nickname, anniversary, partner_birthday, avg_cycle_length, avg_period_length, timezone |
| cycle_data | logged cycle start dates | start_date (unique per user), end_date |
| partner_preferences | favourites (jsonb) + support prefs | favorites, support_prefs[], dislikes |
| journal_entries | one per day | mood, outcome 1–5, activities[], support_actions[], had_argument, positive_moment, cycle_phase |
| playbook_insights | handbook items | kind works/avoid/mixed, label, score 0–100, source seed/learned/manual |
| missions | generated daily missions | mission_date, title, category, points, status |
| mission_history | completions | points, completed_on |
| gift_inventory | snacks, gifts | category, in_stock, last_purchased, rating_sum/count, generated success_score |
| memory_vault | memories | kind (7 types), tags[], remind_on, photo_path |
| important_dates | anniversaries etc. | event_date, recurring, remind_days[] |
| notifications | signal feed + email log | category, channel, dedupe_key (unique per user) |
| email_templates | coded email templates | kind, theme, subject, body with placeholders |
| analytics | daily score snapshots and learning events | kind snapshot/event, metric, value, meta jsonb |
| settings | theme, stealth, notification and email prefs | brief_hour, weekly_day, email_kinds, onboarded |

Triggers: `updated_at` maintenance; `handle_new_user` creates the user, profile, settings and preferences rows and **rejects a second user**.

## 2. Authentication
Supabase Auth with email magic link (`signInWithOtp`) and password (`signInWithPassword`, `signUp`, reset). Sessions persist in the browser. Every page calls `MP.boot()` which verifies the session, loads context and redirects (login or onboarding). Disable public sign-ups after the first login.

## 3. Storage
Private bucket `memory-photos`, 5 MB limit, jpeg/png/webp, path `{user_id}/{uuid}.ext`. Policies restrict each folder to its owner. The client displays photos via 1-hour signed URLs.

## 4. Cycle engine (js/cycle.js)
Day-of-cycle from the latest logged start. Phase layout for cycle length C and period length P: menstrual 1..P; follicular P+1..ov-2; ovulatory ov-1..ov+1 where ov = max(C-14, P+3); luteal ov+2..C-5; late luteal C-4..C. Uses a learned average once 3+ cycles are logged. If late by up to 7 days it holds the final phase; beyond that it projects forward and warns. Estimates only.

## 5. JavaScript architecture
No modules or bundler; ordered classic scripts sharing a `MP` namespace.
```
config.js  → Supabase URL/key
content.js → MPC: themes, playbooks, missions, 200 notifications, lessons, articles, ideas, kits
cycle.js   → MP.cycle: date math + phase engine (also runs in Node for tests)
app.js     → MP: Supabase client, helpers, MP.db data access, MP.boot auth guard, shell/nav
ui.js      → MP.ui: rings, bars, charts, chips, rating, modal, tabs
engine.js  → MP.engine: missions, reminders, learned insights, patterns, signals, seeding
<page>.js  → one per page, calls MP.boot({page}, render)
```
Rendering is template strings with `MP.esc` on every user-controlled value. Event delegation on containers.

## 6. Learning system
Insight score = ((sum + 3*2) / (n + 2) - 1) / 4 * 100 (prior mean 3, weight 2). Labels with n>=2 are classified works (>=65), avoid (<=40) else mixed and upserted as `learned`. Patterns also by mood and phase. Recovery kit steps and lessons are stored as `analytics` events.

## 7. Notification system
- 5 themes x 8 categories (prep, menstrual, follicular, ovulatory, luteal, supply, connect, review) x 5 = 200 templates (`docs/NOTIFICATION_TEMPLATES.md`).
- Generated client-side on dashboard load: a phase signal, a supply or connect signal, an evening review, and date markers at 30/14/7/3/1/0 days. Idempotent through `dedupe_key`.
- Optional browser alerts through the Notification API while the site is open.
- Banned words are checked by `node tools/generate.js`.

## 8. Email system design
```
pg_cron (hourly) → pg_net http_post → Edge Function send-briefs (x-cron-secret)
  → for each settings row with email_enabled:
      local hour == brief_hour ?  (profile.timezone)
      compute phase (same algorithm) → pick coded name/signal from codes.ts
      due kinds: daily, weekly (weekly_day), monthly (day 1), alert (day 1 of menstrual/late luteal),
                 opportunity (day 1 of follicular/ovulatory or a date within 7 days)
      dedupe via notifications(channel=email, dedupe_key=email:kind:date)
      render email_templates row ({{hq}}, {{code_name}}, {{signal}}, {{action}}, {{countdown}}, {{markers}}, {{stats}})
      send via Resend API
```
Content is coded, subjects are neutral ("Mission Control · Daily Brief"), sender name is themed.

## 9. Security guidelines
1. RLS on every table; owner-only policies; `anon` revoked.
2. Only the anon key is in the front end. Keep `service_role` and `RESEND_API_KEY` as Edge Function secrets.
3. Disable public sign-ups after the first login; DB trigger enforces a single user.
4. Strict CSP meta tag (scripts only from self and jsDelivr, connections only to Supabase), no inline scripts, `noindex`, `robots.txt` disallow.
5. All dynamic text is HTML-escaped; no `eval`, no `innerHTML` with raw user data.
6. Edge Function requires a secret header; deploy with `--no-verify-jwt` only because of that secret.
7. Private storage bucket with per-user folder policies and signed URLs.
8. Use a neutral repo name and rely on stealth mode, Hide screen (Esc x2) and a device lock.
9. Pin the Supabase JS version (done) and consider self-hosting it to remove the CDN dependency.
10. Export and reset are in Settings; deleting your auth user cascades all data.
