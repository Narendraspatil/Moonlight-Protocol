# Product Requirements Document — Moonlight Protocol

## 1. Purpose
Help a boyfriend become more thoughtful, supportive, organised and aware across his girlfriend's whole month. Core question: **"What can I do today to be a better partner?"**

## 2. Non-goals
Not a fertility tracker, not a medical app, not a surveillance tool, no social features, no public profiles, no diagnosis or prediction of her feelings.

## 3. User
One authenticated user (the boyfriend). Single-user is enforced in the database.

## 4. Principles
1. Improve the user's behaviour, never make assumptions or stereotypes about her.
2. Estimates are prompts: "ask her" is built into copy.
3. Privacy by default: stealth mode, coded notifications, RLS everywhere.
4. Entire month matters: every phase has useful actions.
5. Short and practical: every suggestion is actionable.

Product mix: 40% relationship improvement, 25% memory assistant, 20% cycle awareness, 10% date/experience planning, 5% gamification.

## 5. Functional requirements
| # | Feature | Acceptance summary |
|---|---|---|
| F0 | Auth | Magic link + email/password via Supabase; session persistence; sign-out. |
| F0b | Onboarding | 4 steps: relationship profile, cycle basics, preferences + support prefs, theme. Seeds inventory, insights, email templates, anniversary. |
| F-D | Dashboard | Current phase, days remaining, phase progress ring, support intelligence, timeline, missions, reminders, dates, memory, lesson, rank. |
| F1 | Today's Playbook | Do / avoid / conversation / support / why; personalised by favourites, support preferences and learned insights. |
| F2 | Journal | Mood, activities, support actions, argument, positive moment, notes; one per day; pattern detection. |
| F3 | Partner Handbook | Works / does-not / mixed with 0–100 scores; seeded then learned; manual add/remove. |
| F4 | Inventory | Five categories; last purchased, success score from reactions, notes, stock, restock reminders. |
| F5 | Conflict Radar | Conversation readiness from timing, recent tension, historical journal data; pre-flight checklist; scripts. |
| F6 | Knowledge Center | 9 short articles across the 7 required topics. |
| F7 | Training Mode | 14 lessons, one per day, practice task, streak. |
| F8 | Recovery Kit | 6 kits, personalised by favourites, step order learned from ratings. |
| F9 | Date Planner | 16 ideas scored by phase energy, preferences and journal history; plan with reminders. |
| F10 | Memory Vault | 7 memory types, tags, search, reminders, optional private photos. |
| F11 | Important Dates | Recurring or one-off, reminders 30/14/7/1 days by default. |
| F12 | Secret Notifications | 200 templates (5 themes x 8 categories x 5); no banned words; in-app feed + optional browser alerts. |
| F13 | Secret Emails | Daily, weekly, alert, opportunity, monthly; coded; hourly scheduler; per-type toggles. |
| F14 | Analytics | Six scores, favourite activities, weekly trends, score history. |

## 6. Non-functional requirements
- Static hosting on GitHub Pages; no server code except one optional Edge Function.
- Responsive from 360px to desktop; dark mode first with a light option.
- All data private under RLS; no secrets in the front end.
- WCAG-minded: keyboard focus, labels, contrast, reduced-motion.
- Banned words (period, PMS, hormones, menstruation, ovulation) never appear in notifications, emails, missions or coded UI; enforced by `tools/generate.js`.

## 7. Success metrics (personal)
Journal consistency >= 70%, mission completion >= 60%, rising support score and day-quality trend.

## 8. Risks
- Consent and trust: the app encourages telling her (onboarding and Knowledge copy).
- Prediction error: copy frames everything as estimates; user logs real start dates.
- Over-reliance: Radar and Playbook emphasise asking, listening, and noticing her cues.
