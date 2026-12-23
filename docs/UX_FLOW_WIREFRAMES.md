# User Experience Flow & Wireframes

## Flow
```
index.html ── magic link / password ──► session?
   ├─ settings.onboarded = false ─► onboarding.html (4 steps) ─► dashboard.html
   └─ onboarded ───────────────────► dashboard.html
dashboard ─► playbook (today/handbook/radar) ─► journal (evening debrief)
          ─► memories ─► dates / training / recovery / analytics / signals / settings
```
Daily loop: Dashboard (30s) -> Playbook (1m) -> do missions -> Journal (1m) -> Training (1m).

## Onboarding
1. Relationship profile: nickname, anniversary (+ optional birthday, your name)
2. Cycle basics: average cycle length, period length, last start date
3. Preferences: 8 favourite categories + support preferences
4. Theme: 5 coded themes + stealth toggle

## Wireframes (desktop)
```
┌───────────┬──────────────────────────────────────────────────────────┐
│ ☾ Moonlight│ MISSION CONTROL                      [Log today][Update] │
│           │ Good evening, Sam                                        │
│ Dashboard │ ┌──────────────┐ ┌──────────────────────────────────────┐ │
│ Playbook  │ │ CURRENT PHASE│ │ Support Intelligence    [Space Program]│
│ Journal   │ │  Steady Cruise│ │ • Energy often settles...            │ │
│ Inventory │ │    (ring     │ │ • Quality time at home...            │ │
│ Memories  │ │    6/8)      │ │ • Listening first...                 │ │
│ Date Plan │ │ 2 days left  │ └──────────────────────────────────────┘ │
│ Training  │ └──────────────┘                                          │
│ Knowledge │ ┌─ Timeline ▇▇▇▇▇ ▇▇▇▇▇▇▇ ▇▇▇ ▇▇▇▇▇▇▇▇ ▇▇▇▇▇  ▲today ───┐ │
│ Recovery  │ ┌─ Today's missions ─────┐ ┌─ Reminders ────────────────┐ │
│ Analytics │ │ ☐ Steady routine +10   │ │ • Anniversary in 12 days   │ │
│ Signals   │ │ ☐ Listen first   +15   │ │ • Restock: Silk (low)      │ │
│ Settings  │ │ Rank: Navigator 140pts │ └────────────────────────────┘ │
│           │ ┌ Dates ┐ ┌ Memory ┐ ┌ Lesson ┐                          │
└───────────┴──────────────────────────────────────────────────────────┘
```
```
Playbook:  [Today's Playbook][Partner Handbook][Conflict Radar]
           ┌ What to do ┐ ┌ What to avoid ┐
           ┌ Conversation ideas ┐ ┌ Support suggestions ┐
           ┌ Why these recommendations exist ───────────┐

Journal:   ┌ Form (date, mood, rating 1-5, chips…) ┐ ┌ 30-day bar ┐
                                                     │ Patterns   │
                                                     │ Recent     │
Inventory: stats (3) · filter chips · item rows [Bought][Reaction][Edit][✕]
Memories:  [Vault][Important Dates] · search · type chips · cards
```
## Wireframe (mobile)
```
┌──────────────────────┐
│ ☰  Moonlight Protocol│
│ Good evening, Sam    │
│ ┌──────────────────┐ │
│ │ phase ring       │ │
│ └──────────────────┘ │
│ ┌ Intelligence ────┐ │
│ ┌ Missions ────────┐ │
│ ┌ Reminders ───────┐ │
├──────────────────────┤
│ ▦ Home │ ▤ Play │ ▯ Journal │ ♥ Mem │ ≡ More │
└──────────────────────┘
```
"More" opens the full sidebar as a drawer.
