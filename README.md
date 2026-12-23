# Moonlight Protocol

A private relationship intelligence system: "What can I do today to be a better partner?" Cycle awareness is one input among many (focus mix: relationship improvement 40%, memory assistant 25%, cycle awareness 20%, date planning 10%, gamification 5%). Not a medical or fertility app.

**Stack:** HTML + CSS + vanilla JavaScript + Supabase (Auth, Postgres, Storage, one optional Edge Function). No framework, no build step, deploys straight to GitHub Pages.

## Quick start
1. Create a Supabase project, run `supabase/schema.sql`.
2. Put your URL + anon key in `js/config.js`.
3. Push to GitHub, enable Pages (main / root).
4. Sign in with a magic link, complete onboarding, then disable sign-ups.

Full instructions: **[docs/MANUAL.md](docs/MANUAL.md)**

## Structure
```
index.html            login (magic link / password)
onboarding.html       4-step first-launch wizard
dashboard.html        phase, intelligence, missions, reminders
playbook.html         today / handbook / conflict radar
journal.html          daily journal + pattern detection
inventory.html        snack & gift inventory
memories.html         memory vault + important dates
dates.html            date planner
training.html         daily lesson
knowledge.html        knowledge center
recovery.html         mood recovery kits
analytics.html        scores & trends
notifications.html    coded signals + 200 templates
settings.html         profile, privacy, email, data
css/styles.css        design system
js/                   config, content, cycle, app, ui, engine + one file per page
supabase/schema.sql   tables, RLS, storage, auth trigger, cron
supabase/functions/send-briefs   secret email Edge Function
tools/generate.js     regenerates codes.ts + template docs, banned-word check
docs/                 PRD, UX, design system, architecture, deployment, manual
```

## Docs
- [MANUAL.md](docs/MANUAL.md) setup and usage
- [PRD.md](docs/PRD.md) product requirements
- [UX_FLOW_WIREFRAMES.md](docs/UX_FLOW_WIREFRAMES.md) flows and wireframes
- [DESIGN_SYSTEM.md](docs/DESIGN_SYSTEM.md) UI system, CSS architecture, responsive design
- [ARCHITECTURE.md](docs/ARCHITECTURE.md) database, auth, email, notifications, JS architecture, security
- [DEPLOYMENT.md](docs/DEPLOYMENT.md) GitHub Pages guide
- [NOTIFICATION_TEMPLATES.md](docs/NOTIFICATION_TEMPLATES.md) all 200 coded templates
