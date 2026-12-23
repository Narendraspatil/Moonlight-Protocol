# Moonlight Protocol — Setup & User Manual

A private relationship-support dashboard. Static HTML/CSS/vanilla JS on GitHub Pages, Supabase for auth, database, storage and email automation. No build step.

> **A note on trust.** The app stores sensitive information about her. The healthiest way to use it is with her knowledge and comfort. Stealth mode and coded messages protect privacy from onlookers; they are not a substitute for talking to her.

---

## Part 1 — Setup (about 30 minutes)

### 1. Create the Supabase project
1. Go to https://supabase.com → **New project**. Choose a strong database password and the region closest to you.
2. Wait for it to finish provisioning.

### 2. Create the database
1. Open **SQL Editor → New query**.
2. Paste the entire contents of `supabase/schema.sql` and press **Run**.
3. You should see "Success". This created all 15 tables, Row Level Security, the private `memory-photos` storage bucket and the single-user guard.

### 3. Configure authentication
1. **Authentication → Providers → Email**: keep it enabled. Magic links work automatically. Keep "Confirm email" on.
2. **Authentication → URL Configuration**:
   - **Site URL**: your GitHub Pages address, e.g. `https://YOURNAME.github.io/moonlight-protocol/`
   - **Redirect URLs**: add the same address, plus `http://localhost:8000/` for local testing.
3. (Recommended) Authentication → SMTP Settings: add your own SMTP (or Resend) so magic links are reliable. The built-in mailer is rate-limited.

### 4. Connect the front end
1. **Project Settings → API**. Copy the **Project URL** and the **anon public** key.
2. Edit `js/config.js` and paste both values.
3. Never paste the `service_role` key anywhere in the front end.

### 5. Test locally (optional)
```bash
cd moonlight-protocol
python3 -m http.server 8000
# open http://localhost:8000
```

### 6. Deploy to GitHub Pages
1. Create a **private-looking, neutral-named** repository (e.g. `notes-app`). GitHub Pages on free plans needs a public repo; the app is safe to expose because all data is protected by login and RLS, but keep the name neutral.
2. Upload all files (keep the folder structure; `.nojekyll` must be included).
3. **Settings → Pages → Build and deployment → Deploy from a branch → main / (root)**.
4. Wait a minute, then open `https://YOURNAME.github.io/REPO/`.
5. Make sure that exact URL is in Supabase **Site URL / Redirect URLs** (step 3).

### 7. First sign-in and lock down
1. Open the site, enter your email, press **Email me a magic link**, open the link on the same device.
2. The onboarding wizard starts. Complete the four steps.
3. **Lock the door:** Supabase → Authentication → Sign In / Providers → turn **off "Allow new users to sign up"**. The database trigger also blocks a second account.

### 8. Secret emails (optional)
You need a free Resend account (https://resend.com) or you can adapt `send()` in the function to any email API.

1. Install the Supabase CLI: https://supabase.com/docs/guides/cli
2. ```bash
   supabase login
   supabase link --project-ref YOUR_PROJECT_REF
   supabase secrets set RESEND_API_KEY=re_xxx MAIL_FROM="Mission Control <onboarding@resend.dev>" CRON_SECRET=$(openssl rand -hex 24)
   supabase functions deploy send-briefs --no-verify-jwt
   ```
   Note the CRON_SECRET value you generated (`supabase secrets list` does not show it, so write it down first).
   With the `resend.dev` sender you can only email the address you registered with Resend. For other addresses, verify a domain.
3. Enable **pg_cron** and **pg_net** (Database → Extensions).
4. In the SQL editor, run the commented `cron.schedule(...)` block at the bottom of `schema.sql` after replacing `<PROJECT_REF>` and `<CRON_SECRET>`.
5. In the app: **Settings → Secret signals & email**: turn on "Send secret emails", set your address and delivery hour, choose which email types you want.
6. Test immediately:
   ```bash
   curl -X POST https://YOUR_REF.supabase.co/functions/v1/send-briefs -H "x-cron-secret: YOUR_SECRET"
   ```
   (It only sends when the current hour in your time zone equals your delivery hour.)

---

## Part 2 — Using the app

### Daily routine (about 3 minutes)
1. **Dashboard** — check the phase, support intelligence and today's 4 missions. Tick missions as you do them.
2. **Playbook → Today's Playbook** — read the do/avoid lists and conversation ideas.
3. **Evening: Journal** — rate the day (1–5), tag what you did together and how you showed up, note any tension or positive moment.
4. **Training** — one short lesson a day, with a practice task.

### Pages
| Page | What it does |
|---|---|
| Dashboard | Phase ring, days remaining, support intelligence, timeline, missions, reminders, upcoming dates, memory surfacing, daily lesson, rank and streak. |
| Playbook | **Today** (do / avoid / conversation / support / why, personalised with her favourites and your journal), **Handbook** (what works / what does not, scored 0–100, learns from your journal), **Conflict Radar** (conversation conditions, pre-flight checklist, scripts; about *your* behaviour only). |
| Journal | One entry per day. After a few rated days the app detects patterns, e.g. "Evening walk tends to go well". |
| Inventory | Chocolates, flowers, snacks, comfort items, gift ideas. Mark "Bought", log her reaction (1–5) to build a success score, set restock reminders. |
| Memories | **Vault** (favourites, gift ideas, destinations, plans, memories, stories, bucket list, optional photos) and **Important Dates** (anniversary, birthdays, trips; reminders 30/14/7/1 days ahead by default). |
| Date Planner | 16 ideas ranked by phase energy, her preferences and your journal history. "Plan it" adds it to your calendar with reminders. |
| Training | One lesson per day, streak and history. |
| Knowledge | Short beginner articles (plain terminology; hidden behind a confirmation when stealth mode is on). |
| Recovery Kit | Six kits (stress, sad day, low battery, overwhelm, comfort care, argument repair) that re-order steps by what worked. |
| Analytics | Support score, relationship health, journal consistency, mission completion, communication, gift effectiveness, favourite activities, weekly trends, score history. |
| Signals | Coded notification feed, browser alerts, and the library of 200 templates (5 themes x 8 categories x 5). |
| Settings | Profile, cycle start dates, preferences, theme, stealth mode, email options, password, export, reset. |

### Keeping the cycle accurate
When her next cycle begins, press **Log new cycle start** on the Dashboard (or add it in Settings). After three logged cycles the app uses your real average instead of the estimate. If the timeline looks off, update the start date. Everything is an estimate; ask her.

### Privacy features
- **Stealth mode** (Settings): shows coded phase names ("Low-Orbit Operations") instead of plain terms. Notifications and emails never use the words period, PMS, hormones, menstruation or ovulation. The Knowledge Center is the only place using plain terms.
- **Hide screen**: button in the sidebar, or press **Esc twice**, covers the screen instantly. Click to resume.
- **Themes**: Space Program, Secret Agent, RPG Quest, Military Operations, Fantasy Kingdom.

### Score definitions (last 30 days)
- Journal consistency = days logged / 30.
- Mission completion = missions done / missions generated.
- Relationship health = 60% average day rating + 25% tension-free days + 15% positive-moment days.
- Communication = 60% tension-free days + 40% positive-moment days.
- Support score = 40% mission completion + 30% journal consistency + 20% days with a support action logged + 10% gift effectiveness.
- Insight score = day rating average with a small prior (needs 2+ days to move off 50).

### Backup & reset
Settings → **Export all my data** downloads JSON. **Reset all data** wipes everything after typing RESET.

---

## Part 3 — Troubleshooting
| Symptom | Fix |
|---|---|
| "Connect Supabase" screen | `js/config.js` still has placeholders. |
| Could not load data | Run `supabase/schema.sql`; check URL/anon key. |
| Magic link opens a blank/404 page | Site URL / Redirect URL in Supabase must exactly match your Pages address (including the repo path and trailing slash). |
| "Database error saving new user" | A user already exists (single-user guard). Sign in instead, or delete the old user in Authentication → Users to start over. |
| No magic link email | Check spam; set custom SMTP; use password sign-in as a fallback. |
| Emails never arrive | Hour must match your delivery hour in your time zone; check function logs; `email_enabled` on; RESEND domain/recipient rules. |
| Photos fail to upload | Max 5 MB, jpeg/png/webp only. |
| Looks stale after update | Hard refresh (Ctrl/Cmd + Shift + R). |
