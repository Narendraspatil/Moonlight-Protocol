/* Moonlight Protocol — content library (themes, playbooks, 200 coded notifications, lessons, articles, ideas).
 * Everything in here EXCEPT `PHASES[].label`, `PHASE_CONTENT[].whyReal` and `ARTICLES` is written in neutral/coded
 * language so it is safe to show in stealth mode and in notifications/emails. tools/check.js enforces this. */
window.MPC = (function () {
  const M = {};

  M.PHASES = {
    menstrual:    { label: "Menstrual" },
    follicular:   { label: "Follicular" },
    ovulatory:    { label: "Ovulatory" },
    luteal:       { label: "Early Luteal" },
    premenstrual: { label: "Late Luteal" }
  };

  /* ---------- Themes (coded vocabulary) ---------- */
  M.THEMES = {
    space: { name: "Space Program", tag: "Orbital operations", hq: "Mission Control", sign: "Flight Director", marker: "Flight-plan marker",
      ranks: ["Cadet", "Navigator", "Flight Engineer", "Mission Specialist", "Commander"],
      codes: {
        menstrual:    { name: "Low-Orbit Operations", signal: "Low-orbit operations underway. Comfort supplies and quiet support recommended." },
        follicular:   { name: "Launch Window",        signal: "Systems climbing. Good window for plans and shared projects." },
        ovulatory:    { name: "Peak Transmission",    signal: "Signal strong. High-bandwidth conversations and outings favoured." },
        luteal:       { name: "Steady Cruise",        signal: "Cruise phase. Keep routines smooth and check in gently." },
        premenstrual: { name: "Pre-Descent Watch",    signal: "Communication sensitivity elevated. Supply mission recommended." } } },
    agent: { name: "Secret Agent", tag: "Covert operations", hq: "Handler Desk", sign: "Control", marker: "Briefing marker",
      ranks: ["Recruit", "Field Agent", "Operative", "Handler", "Director"],
      codes: {
        menstrual:    { name: "Deep Cover",   signal: "Deep cover protocol. Provide quiet logistics and comfort resources." },
        follicular:   { name: "Green Light",  signal: "Green light for new operations. Morale high, planning favoured." },
        ovulatory:    { name: "Open Channel", signal: "Open channel. Excellent conditions for field engagement." },
        luteal:       { name: "Steady Watch", signal: "Steady watch. Keep operations predictable and low-drama." },
        premenstrual: { name: "Code Amber",   signal: "Code amber. Sensitivity to tone elevated. Proceed with discretion." } } },
    rpg: { name: "RPG Quest", tag: "Party & quests", hq: "Guild Hall", sign: "Quest Master", marker: "Quest marker",
      ranks: ["Squire", "Ranger", "Knight", "Paladin", "Archmage"],
      codes: {
        menstrual:    { name: "Rest at the Inn", signal: "Party is resting at the inn. Healing items recommended, quest load reduced." },
        follicular:   { name: "Dawn Quests",     signal: "Dawn breaks. New quests available and energy regenerating." },
        ovulatory:    { name: "Power Surge",     signal: "Power surge. Peak stats for social quests." },
        luteal:       { name: "Mid-Dungeon",     signal: "Mid-dungeon stretch. Keep the party steady and well supplied." },
        premenstrual: { name: "Boss Approach",   signal: "Boss approach detected. Equip patience and gentle dialogue options." } } },
    military: { name: "Military Operations", tag: "Command & logistics", hq: "Command Post", sign: "Duty Officer", marker: "Operation marker",
      ranks: ["Private", "Corporal", "Sergeant", "Lieutenant", "Captain"],
      codes: {
        menstrual:    { name: "Stand-Down Window", signal: "Stand-down window. Reduce tempo and provide comfort logistics." },
        follicular:   { name: "Advance Phase",     signal: "Advance phase. Morale rising, joint operations favoured." },
        ovulatory:    { name: "Peak Readiness",    signal: "Peak readiness. Excellent conditions for outings and strategic talks." },
        luteal:       { name: "Steady Patrol",     signal: "Steady patrol. Maintain routine and consistency." },
        premenstrual: { name: "Pre-Op Brief",      signal: "Pre-op brief. Elevated sensitivity expected. Maintain calm discipline." } } },
    fantasy: { name: "Fantasy Kingdom", tag: "Realm & court", hq: "Royal Court", sign: "The Royal Scribe", marker: "Royal decree marker",
      ranks: ["Page", "Bard", "Knight-Errant", "Royal Advisor", "Sovereign's Hand"],
      codes: {
        menstrual:    { name: "The Quiet Moon", signal: "The quiet moon rises. Bring warmth and comfort to the castle." },
        follicular:   { name: "Rising Dawn",    signal: "Dawn over the kingdom. New adventures beckon." },
        ovulatory:    { name: "High Sun",       signal: "High sun in the realm. A feast or outing is well timed." },
        luteal:       { name: "Long Dusk",      signal: "Long dusk settles. Keep the hearth warm and the days gentle." },
        premenstrual: { name: "Twilight Watch", signal: "Twilight watch. Tread softly; kindness and patience serve the realm." } } }
  };

  /* One neutral directive per phase, used by the email system */
  M.ACTIONS = {
    menstrual: "Comfort supplies, reduced workload, quiet company.",
    follicular: "Propose something new and plan something together.",
    ovulatory: "Go out, connect, and say what you appreciate.",
    luteal: "Keep routines smooth, listen first, protect downtime.",
    premenstrual: "Restock favourites, lower friction, keep evenings gentle."
  };

  /* ---------- Playbook content per phase ---------- */
  M.PHASE_CONTENT = {
    menstrual: {
      intel: ["Energy may run lower than usual. Smaller gestures can carry more weight.", "Comfort and low demands are likely appreciated. Ask what would help.", "A good day to take things off her plate."],
      do: ["Offer to handle a meal, errand or chore without being asked", "Bring her favourite drink or snack", "Keep plans flexible and low-key", "Offer a warm blanket, heat pack or a quiet movie night", "Check in once with a simple \"what would help today?\""],
      avoid: ["Pushing for big plans or a packed schedule", "Joking about her mood or energy", "Starting heavy discussions late in the day", "Offering unrequested fixes or advice", "Taking quietness personally"],
      conv: ["How are you feeling today, and what would make it easier?", "Want company, or would you rather have some space?", "Is there anything I can take off your plate this week?"],
      support: ["Keep tea, comfort food and a heat pack within reach", "Take over one recurring chore for a few days", "Offer gentle affection if it is welcome", "Protect her rest time"],
      why: "Many people have lower energy and higher comfort needs at the start of the cycle. This is a prompt, not a rule: experiences vary a lot, so follow her cues and ask her.",
      whyReal: "This is the bleeding phase. Hormone levels are at their lowest, and cramps, fatigue or low mood are common for many (not all) people." },
    follicular: {
      intel: ["Energy and optimism often trend upward.", "A good window for new plans and shared projects.", "Conversations about goals and ideas tend to flow."],
      do: ["Suggest something new: a cafe, a trail, a class", "Plan something together for the coming weeks", "Ask about her goals and current projects", "Be an enthusiastic supporter of her ideas", "Book the tickets or reservation you have been postponing"],
      avoid: ["Assuming she wants the same pace as last week", "Over-planning every minute", "Skipping check-ins because things feel easy", "Dismissing her ideas too quickly"],
      conv: ["What are you excited about lately?", "If we had a free weekend, what would you want to try?", "How can I support your goals this month?"],
      support: ["Join an activity she enjoys", "Help with prep for a project she cares about", "Offer a mini-adventure plan with two options"],
      why: "Many people feel more energetic and outgoing as the cycle moves on from the first days. It is a good time to build momentum, as long as you keep asking rather than assuming.",
      whyReal: "Estrogen is rising through this phase, which is often associated with higher energy and mood for many people." },
    ovulatory: {
      intel: ["Social energy is often at its highest around now.", "Outings and meaningful conversations may land well.", "A great time to express appreciation specifically."],
      do: ["Plan an outing: dinner, an event or time with friends", "Have the meaningful conversation you have been saving, if she is open to it", "Tell her something specific you appreciate", "Try something active together", "Take photos or note a moment worth remembering"],
      avoid: ["Taking the good mood for granted", "Cancelling plans at the last minute", "Skipping check-ins because everything seems fine", "Assuming she wants a crowd every time"],
      conv: ["What has been the best part of your week?", "Is there something you have wanted to talk about together?", "What would make this weekend feel special?"],
      support: ["Offer to make the reservation or arrangements", "Suggest inviting a friend she enjoys", "Capture the moment: a photo, a note, a story for the Vault"],
      why: "Around the middle of the cycle many people report feeling more social and communicative. Use it as a cue to invest in connection, not as a guarantee.",
      whyReal: "This is the fertile window around ovulation, when estrogen peaks. Many people report higher confidence and social energy." },
    luteal: {
      intel: ["Energy often settles. Routine and calm usually go down well.", "Quality time at home can beat big plans.", "Listening first is a reliable approach."],
      do: ["Keep the routine steady and predictable", "Offer to cook, order in or handle a chore", "Quality time at home: a show, a game, a walk", "Listen first; advise only if asked", "Check that her favourite snacks are stocked"],
      avoid: ["Piling on commitments", "Giving advice before she asks", "Changing plans repeatedly", "Minimising something she tells you"],
      conv: ["How has your week been, really?", "Do you want ideas, or do you want me to just listen?", "What would make this week easier?"],
      support: ["Take care of a small recurring task", "Plan a calm evening with her favourite things", "Keep the schedule light"],
      why: "After the middle of the cycle, many people prefer calmer, more predictable days. Steady routines and attentive listening are low-risk ways to show up.",
      whyReal: "Progesterone rises in the luteal phase and can bring a calmer, lower-energy feel for some people." },
    premenstrual: {
      intel: ["Sensitivity to stress and tone may be higher for some people. Patience pays off.", "Smaller gestures may have higher impact.", "Support opportunities available: stock comforts before they are needed."],
      do: ["Stock favourite snacks, tea and comfort items now", "Lower friction: handle small chores, be on time, stay calm", "Keep evenings gentle: a walk, a movie, a quiet dinner", "Lead with warmth and reassurance", "Ask: \"Do you want help, or just company?\""],
      avoid: ["Raising serious topics late at night", "Excessive scheduling", "Giving advice immediately", "Suggesting her feelings are \"just\" the calendar", "Escalating when tension appears. Pause instead"],
      conv: ["Do you want help with anything, or just company?", "Is there anything stressing you that I can lighten?", "Want to take a walk and talk, or keep it quiet?"],
      support: ["Make a supply run before you are asked", "Offer a back rub, tea or a quiet movie", "Take a task off her list without commentary"],
      why: "Some people notice more sensitivity to stress in the days before a new cycle begins. Lowering friction and listening first helps regardless, and you should never attribute her feelings to timing.",
      whyReal: "Estrogen and progesterone fall in the days before bleeding starts. Some people experience premenstrual symptoms such as irritability, fatigue or low mood; severe symptoms are worth discussing with a doctor." }
  };

  /* ---------- Missions ---------- (title, description, category, points) */
  M.MISSIONS = {
    menstrual: [["Comfort drop", "Bring her favourite drink or snack without being asked.", "care", 15], ["Take one chore", "Quietly take over a chore or errand she usually handles.", "care", 15], ["Low-key evening", "Offer a calm night in: her favourite show, soft lighting, no agenda.", "planning", 10], ["One gentle check-in", "Ask once: \"What would help most today?\" Then follow her lead.", "communication", 10]],
    follicular: [["Plan something new", "Suggest a new cafe, trail or activity for this week.", "planning", 15], ["Ask about goals", "Ask what she is excited about, then ask one follow-up question.", "communication", 10], ["Back her idea", "Support something she mentioned: research it or offer to help.", "care", 15], ["Book it", "Make the reservation or booking you have been postponing.", "planning", 15]],
    ovulatory: [["Go out", "Plan dinner, a show or time with friends.", "planning", 15], ["Say it specifically", "Tell her one specific thing you appreciate about her.", "communication", 10], ["Capture a memory", "Take photos or note a moment worth remembering.", "memory", 10], ["Active date", "Suggest something active: a walk, hike, bowling or dancing.", "planning", 10]],
    luteal: [["Steady routine", "Keep the day predictable: be on time, keep plans simple.", "care", 10], ["Quiet quality time", "One hour together with no phones: a show, a game or a walk.", "care", 15], ["Listen first", "In one conversation, listen and reflect before offering any ideas.", "communication", 15], ["Snack check", "Make sure her favourite snacks and drinks are stocked.", "gift", 10]],
    premenstrual: [["Supply run", "Restock favourite snacks, tea and comfort items before they are needed.", "gift", 20], ["Lower the friction", "Handle small tasks early. Be calm, be on time, keep schedules light.", "care", 15], ["Gentle evening", "Plan a calm evening: a walk, a movie or a quiet dinner.", "planning", 15], ["Pause, then repair", "If tension appears, pause, breathe, and return with warmth, not logic.", "communication", 15]],
    universal: [["Journal debrief", "Log today's observations in the Journal.", "memory", 10], ["Daily lesson", "Complete today's training lesson.", "learning", 10], ["Memory entry", "Add something she mentioned to the Memory Vault.", "memory", 10], ["Appreciation message", "Send a short message that says what you value in her.", "communication", 10], ["Small surprise", "A note, a flower, a favourite snack: something unexpected.", "gift", 15]]
  };

  /* ---------- Journal vocab ---------- */
  M.MOODS = ["Calm", "Happy", "Energetic", "Tired", "Stressed", "Low", "Anxious", "Irritable"];
  M.ACTIVITIES = ["Evening walk", "Movie night", "Cooked together", "Cafe visit", "Game night", "Long conversation", "Road trip / drive", "Quality time at home", "Outdoors", "Shared a meal out", "Music together", "Tea / warm drink"];
  M.SUPPORT_ACTIONS = ["Listened first", "Gave space", "Brought a treat", "Took over a chore", "Small surprise", "Hug / affection", "Apologised properly", "Planned ahead", "Gave advice immediately", "Raised a serious topic late", "Packed schedule", "Minimised her feelings", "Attributed her mood to the calendar"];
  M.SEED_INSIGHTS = {
    works: ["Listened first", "Evening walk", "Tea / warm drink", "Quality time at home", "Small surprise"],
    avoid: ["Gave advice immediately", "Raised a serious topic late", "Packed schedule", "Minimised her feelings", "Attributed her mood to the calendar"]
  };

  M.FAV_KEYS = [["chocolate", "Chocolate"], ["snacks", "Snacks"], ["drinks", "Drinks"], ["flowers", "Flowers"], ["movies", "Movies"], ["music", "Music"], ["restaurants", "Restaurants"], ["comfort", "Comfort activities"]];
  M.SUPPORT_PREFS = ["Wants listening", "Wants solutions", "Wants space", "Wants hugs", "Wants distraction", "Wants practical help", "Wants reassurance"];
  M.GIFT_CATS = { chocolate: "Chocolates", flower: "Flowers", snack: "Snacks", comfort: "Comfort items", gift_idea: "Gift ideas" };
  M.MEMORY_KINDS = { favorite: "Favourite things", gift_idea: "Gift ideas", destination: "Dream destinations", plan: "Future plans", memory: "Special memories", story: "Stories she shared", bucket_list: "Bucket list" };
  M.DATE_KINDS = { anniversary: "Anniversary", birthday: "Birthday", first_date: "First date", event: "Memorable event", trip: "Trip", other: "Other" };

  /* ---------- Date ideas ---------- */
  M.DATE_IDEAS = [
    { id: "movie", title: "Home movie night", desc: "Blankets, snacks, and a film you both pick.", energy: "low", tag: "Movie night", pref: "movies" },
    { id: "walk", title: "Evening walk", desc: "A slow loop at golden hour with no agenda.", energy: "low", tag: "Evening walk" },
    { id: "cafe", title: "Cafe visit", desc: "A cosy cafe, good drinks, unhurried talk.", energy: "low", tag: "Cafe visit", pref: "drinks" },
    { id: "game", title: "Game night", desc: "Board games or a co-op video game with snacks.", energy: "mid", tag: "Game night", pref: "snacks" },
    { id: "roadtrip", title: "Road trip / scenic drive", desc: "Pick a destination, build a playlist, stop where you like.", energy: "high", tag: "Road trip / drive", pref: "music" },
    { id: "cook", title: "Cook something new together", desc: "Choose a recipe neither of you has tried.", energy: "mid", tag: "Cooked together" },
    { id: "picnic", title: "Picnic in a park", desc: "Simple food, a blanket, a good spot.", energy: "mid", tag: "Outdoors", pref: "snacks" },
    { id: "dinner", title: "Restaurant she has wanted to try", desc: "Book ahead and make it feel special.", energy: "high", tag: "Shared a meal out", pref: "restaurants" },
    { id: "dessert", title: "Dessert run", desc: "Get her favourite sweet treat and eat it somewhere pretty.", energy: "low", tag: "Brought a treat", pref: "chocolate" },
    { id: "spa", title: "Home spa evening", desc: "Candles, tea, face masks, soft music.", energy: "low", tag: "Tea / warm drink", pref: "comfort" },
    { id: "museum", title: "Museum or exhibition", desc: "Wander, talk about what you see, finish with coffee.", energy: "mid", tag: "Outdoors" },
    { id: "music", title: "Live music or concert", desc: "Catch a show of an artist she loves.", energy: "high", tag: "Music together", pref: "music" },
    { id: "stars", title: "Stargazing", desc: "Drive somewhere dark, bring a blanket and hot drinks.", energy: "low", tag: "Outdoors" },
    { id: "books", title: "Bookstore browse", desc: "Pick a book for each other.", energy: "low", tag: "Quality time at home" },
    { id: "hike", title: "Sunrise hike or active day", desc: "Something active and scenic, with a big breakfast after.", energy: "high", tag: "Outdoors" },
    { id: "photos", title: "Memory-lane evening", desc: "Revisit photos, trips and stories from your time together.", energy: "low", tag: "Quality time at home" }
  ];
  M.PHASE_ENERGY = { menstrual: "low", follicular: "mid", ovulatory: "high", luteal: "mid", premenstrual: "low" };

  /* ---------- Recovery kits ---------- */
  M.RECOVERY = [
    { id: "stress", title: "Stress recovery", intro: "For when she seems overloaded.", steps: [
      { id: "drink", label: "Make her favourite drink", pref: "drinks", fb: "Tea" }, { id: "walk", label: "Go for a short walk together", fb: "A short walk" },
      { id: "song", label: "Put on a favourite song", pref: "music", fb: "A favourite song" }, { id: "food", label: "Bring comfort food", pref: "snacks", fb: "Comfort food" }] },
    { id: "sad", title: "Sad day recovery", intro: "For low days when she needs warmth.", steps: [
      { id: "movie", label: "Watch a favourite movie", pref: "movies", fb: "A favourite movie" }, { id: "dessert", label: "Share a favourite dessert", pref: "chocolate", fb: "A favourite dessert" },
      { id: "quiet", label: "Quiet time together, no fixing", fb: "Quiet time together" }, { id: "hug", label: "Offer a hug if it is welcome", fb: "A hug" }] },
    { id: "tired", title: "Low-battery recovery", intro: "For exhausted days.", steps: [
      { id: "chore", label: "Take over a chore", fb: "A chore" }, { id: "early", label: "Early quiet evening", fb: "Quiet evening" },
      { id: "warm", label: "Warm drink and blanket", pref: "drinks", fb: "Warm drink" }, { id: "dim", label: "Dim lights, no demands", fb: "Calm lighting" }] },
    { id: "overwhelmed", title: "Overwhelm reset", intro: "When there is too much on her plate.", steps: [
      { id: "task", label: "Take one task off her list", fb: "One task" }, { id: "cancel", label: "Cancel or soften one plan", fb: "Lighter plans" },
      { id: "meal", label: "Make or order a simple meal", pref: "restaurants", fb: "A simple meal" }, { id: "ask", label: "Ask: \"What is one thing I can handle?\"", fb: "Ask" }] },
    { id: "comfort", title: "Comfort care", intro: "For days she feels physically uncomfortable.", steps: [
      { id: "heat", label: "Heat pack or warm blanket", fb: "Warmth" }, { id: "snack", label: "Her favourite snack", pref: "snacks", fb: "A favourite snack" },
      { id: "show", label: "Gentle show or movie", pref: "movies", fb: "A gentle show" }, { id: "water", label: "Water, tea and an easy evening", pref: "drinks", fb: "Tea" }] },
    { id: "repair", title: "Argument repair", intro: "After a disagreement.", steps: [
      { id: "pause", label: "Pause and calm yourself first", fb: "Pause" }, { id: "own", label: "Apologise for your part, no \"but\"", fb: "Apology" },
      { id: "listen", label: "Listen to her side without defending", fb: "Listen" }, { id: "gesture", label: "A small gesture afterwards", pref: "chocolate", fb: "A small gesture" }] }
  ];

  /* ---------- Training lessons ---------- */
  M.LESSONS = [
    { id: "l1", title: "Listening vs Problem Solving", topic: "Communication", mins: 3, points: ["Most people want to feel heard before they want a fix.", "Reflect back what you heard: \"So it sounds like...\"", "Ask: \"Do you want ideas, or do you want me to just listen?\""], practice: "In one conversation today, ask the question above before you offer any solution." },
    { id: "l2", title: "How to Apologise Properly", topic: "Repair", mins: 3, points: ["Name exactly what you did.", "Acknowledge how it affected her, without defending yourself.", "Skip the \"but\". Say what you will do differently."], practice: "Write a three-sentence apology for your last disagreement, even if you never send it." },
    { id: "l3", title: "How to Comfort Someone", topic: "Emotional support", mins: 3, points: ["Presence beats advice. Sit close and stay calm.", "Validate: \"That sounds really hard.\"", "Offer one practical thing: a drink, a blanket, a task off her list."], practice: "Next time she is upset, validate first and offer exactly one practical thing." },
    { id: "l4", title: "Understanding Emotional Needs", topic: "Relationship intelligence", mins: 4, points: ["Behind most feelings is a need: to be heard, safe, appreciated or supported.", "You cannot guess reliably. Ask: \"What do you need most right now?\"", "Needs change by day. Last week's answer may not apply today."], practice: "Ask the question once today and write down her answer in the Memory Vault." },
    { id: "l5", title: "Handling Difficult Conversations", topic: "Communication", mins: 4, points: ["Choose your timing: not when either of you is tired, hungry or rushed.", "Start softly: \"I would like to talk about X because I care about us.\"", "One topic at a time. Take a break if it heats up, and agree when to return."], practice: "Pick one pending topic and write the first sentence you would use." },
    { id: "l6", title: "The Power of Small Gestures", topic: "Relationship intelligence", mins: 2, points: ["Consistency beats grand gestures.", "Small, specific, unprompted acts show you pay attention.", "Aim for one tiny gesture every day."], practice: "Do one small unprompted thing today and log it in the Journal." },
    { id: "l7", title: "Noticing Before Being Asked", topic: "Emotional support", mins: 3, points: ["Anticipation is a form of love: refill, restock, remind.", "Watch for repeated small frustrations and quietly remove them.", "Do it without announcing it."], practice: "Spot one recurring annoyance in her week and quietly fix it." },
    { id: "l8", title: "Remembering the Details", topic: "Memory", mins: 2, points: ["People feel loved when details are remembered.", "Write things down the same day: names, wishes, stories.", "Bring one back later: \"You mentioned...\""], practice: "Add one thing she said this week to the Memory Vault." },
    { id: "l9", title: "Reflective Listening", topic: "Active listening", mins: 3, points: ["Paraphrase before responding.", "Name the emotion you hear: \"That sounds frustrating.\"", "Check: \"Did I get that right?\""], practice: "Paraphrase her words in your next two conversations." },
    { id: "l10", title: "Timing Matters", topic: "Communication", mins: 3, points: ["Serious talks go better when both of you are rested and fed.", "Late at night is rarely the right time.", "Ask permission: \"Is now a good time to talk about something?\""], practice: "Before any serious topic this week, ask the permission question first." },
    { id: "l11", title: "Asking Better Questions", topic: "Active listening", mins: 3, points: ["Open questions invite stories: \"What was the best part of your day?\"", "Avoid yes/no questions for emotional topics.", "Follow up on one detail."], practice: "Ask three open questions today and follow up on one answer." },
    { id: "l12", title: "Managing Your Own Stress", topic: "Self-regulation", mins: 4, points: ["Notice your own tension before you speak.", "Breathe slowly and drop your shoulders.", "If you need a break, say: \"I need 20 minutes, and I will come back.\" Then do."], practice: "Practise one slow breath cycle before your next tense conversation." },
    { id: "l13", title: "Appreciation and Praise", topic: "Relationship intelligence", mins: 2, points: ["Specific beats generic: \"I loved how you handled that call.\"", "Stable couples are often described as having many more positive moments than negative ones.", "Say it out loud, not only in your head."], practice: "Give two specific, sincere compliments today." },
    { id: "l14", title: "Planning Together Without Over-Scheduling", topic: "Planning", mins: 3, points: ["Offer two options instead of one fixed plan.", "Leave open space in the week.", "Confirm the plan lightly and be flexible."], practice: "Propose two options for this weekend and let her pick." }
  ];

  /* ---------- Knowledge Center (plain terminology) ---------- */
  M.ARTICLES = [
    { id: "a1", topic: "Understanding the menstrual cycle", title: "The cycle in one page", mins: 3, body: ["A menstrual cycle is counted from the first day of bleeding to the day before the next bleed begins. For most adults it lasts 21 to 35 days, and bleeding usually lasts 2 to 7 days.", "The cycle is often described in four phases: menstrual (bleeding), follicular (the body prepares to release an egg), ovulatory (the egg is released, usually around the middle of the cycle) and luteal (the time after ovulation until the next bleed).", "Every body is different, and cycles vary from month to month. Treat any prediction as an estimate. Her experience is the real source of truth."] },
    { id: "a2", topic: "Understanding the menstrual cycle", title: "What each phase can feel like (and why you should ask)", mins: 3, body: ["Some people feel low energy and cramps at the start, more energy in the follicular phase, a social peak near ovulation, and a calmer or more sensitive stretch before the next bleed. Others notice almost nothing.", "Use these patterns as hypotheses for what might help, never as explanations for her mood. Saying \"is it that time?\" turns a real feeling into something to dismiss.", "The best habit: observe, ask gently, and log what actually works in your Journal."] },
    { id: "a3", topic: "Hormones explained simply", title: "Hormones in plain language", mins: 3, body: ["Estrogen rises through the first half of the cycle and peaks just before ovulation. Many people feel more energetic and outgoing as it climbs.", "Progesterone rises after ovulation. It can feel calming for some and make others more tired or sensitive.", "Both drop shortly before bleeding starts. This shift is linked to premenstrual symptoms for some people. Severe or disruptive symptoms are medical matters, and she may want to speak with a doctor. This app is not medical advice."] },
    { id: "a4", topic: "Emotional support", title: "Support without fixing", mins: 3, body: ["Emotional support is mostly about presence: staying calm, validating, and offering practical help.", "Try the three steps: acknowledge (\"That sounds hard\"), ask (\"What would help?\"), assist (do the one thing she chooses).", "If she wants solutions she will usually say so. If you are unsure, ask: \"Do you want ideas, or do you want me to listen?\""] },
    { id: "a5", topic: "Communication skills", title: "Soft start-ups and good timing", mins: 3, body: ["How a conversation begins largely determines how it ends. Start with care and a specific request: \"I would like to talk about the weekend plans, is now okay?\"", "Avoid serious topics when either of you is tired, hungry or rushed.", "Use \"I\" statements and describe the situation, not her character."] },
    { id: "a6", topic: "Active listening", title: "Active listening in four moves", mins: 3, body: ["1. Put the phone away and face her. 2. Let her finish without interrupting. 3. Reflect back what you heard. 4. Ask one open follow-up question.", "Resist the urge to defend yourself mid-sentence. You can respond fully once she feels understood.", "Silence is allowed. Comfortable pauses show you are thinking, not waiting to speak."] },
    { id: "a7", topic: "Common mistakes partners make", title: "Seven mistakes worth avoiding", mins: 4, body: ["1. Offering solutions before listening. 2. Minimising: \"it is not a big deal\". 3. Blaming her mood on the calendar. 4. Raising serious topics late at night. 5. Over-scheduling. 6. Taking quietness personally. 7. Forgetting details she told you.", "Nobody avoids all of these all the time. Notice which ones you do most, then practise the opposite in small ways.", "Use the Journal to see which of your own habits correlate with better days."] },
    { id: "a8", topic: "Relationship intelligence", title: "Building a relationship playbook", mins: 3, body: ["Relationship intelligence is the habit of noticing what works, remembering it, and repeating it consistently.", "Track small experiments: a different kind of evening, a new way of checking in. Rate the outcome. Keep what works.", "The goal is not to manage her. It is to become a more attentive, reliable partner."] },
    { id: "a9", topic: "Relationship intelligence", title: "Privacy, consent and respect", mins: 2, body: ["Tracking someone's cycle is sensitive. The healthiest version of this app is one she knows about and is comfortable with. Consider telling her you are trying to be more attentive and asking what she would like you to know.", "Never use cycle information to criticise, dismiss or make assumptions about her.", "Keep her information private: stealth mode and coded notifications protect it, but trust is the real safeguard."] }
  ];

  /* ---------- Rank thresholds ---------- */
  M.RANK_POINTS = [0, 100, 300, 600, 1000];

  /* ---------- 200 coded notification templates: 5 themes x 8 categories x 5 ---------- */
  M.NOTIF_CATEGORIES = ["prep", "menstrual", "follicular", "ovulatory", "luteal", "supply", "connect", "review"];
  M.NOTIFS = {
    space: {
      prep: ["Communication sensitivity elevated. Patience protocols recommended.", "Pre-descent checks begin. Smooth the flight path today.", "Turbulence possible ahead. Keep the cabin calm and the snacks stocked.", "Supply mission recommended before the next window.", "Low-orbit operations approach. Prepare quiet comforts."],
      menstrual: ["Low-orbit operations beginning. Comfort supplies on standby.", "Station running on reserve power. Warm drinks and soft lighting advised.", "Reduce mission load today. Small gestures carry extra weight.", "Rest cycle in effect. Offer help before it is requested.", "Quiet orbit continues. Check in once, gently, then give space."],
      follicular: ["Launch window opening. Energy rising across the station.", "Good conditions for new plans. Propose something small and fun.", "Systems climbing. A shared project would land well today.", "Fresh momentum detected. Suggest a new route or a new cafe.", "Clear skies for conversation. Ask about her goals this week."],
      ovulatory: ["Peak transmission. Great day for an outing or a bold plan.", "Signal strong. Dinner under the stars is a viable mission.", "High-bandwidth window. Deep conversation likely to go well.", "Social orbit at maximum range. Invite friends or go out together.", "Optimal conditions for celebration. Say the thing you have been saving."],
      luteal: ["Cruise phase engaged. Keep routines smooth and predictable.", "Steady flight. Quiet evenings together recommended.", "Energy trending lower. Protect her downtime on the schedule.", "Fuel check: comfort items and favourite snacks.", "Maintain gentle comms. Listen first, advise only when asked."],
      supply: ["Inventory review suggested. Check the snack locker.", "Supply mission recommended. Restock favourites tonight.", "Cargo bay running low. A quick store run is advised.", "Resupply window open. Pick up something unexpected.", "Check comfort stores: tea, chocolate, warm things."],
      connect: ["Transmission reminder: send a message just because.", "Open a channel today. Ask one thoughtful question.", "Record a memory entry before it fades.", "Plan a small surprise for this week's orbit.", "Acknowledge one thing she did well today."],
      review: ["Mission debrief available. Log today's observations.", "Weekly review ready. See what worked in orbit.", "Update the flight log with tonight's highlights.", "Playbook refresh: new patterns detected.", "End-of-day report: rate today's mission outcome."]
    },
    agent: {
      prep: ["Handler advisory: sensitivity to tone is elevated. Proceed with discretion.", "Pre-op brief: keep comms soft and agendas light.", "Safehouse supplies should be checked before the window.", "Heightened alert. Low-friction approach recommended.", "Prepare the care package. Timing matters."],
      menstrual: ["Deep cover protocol active. Deliver comfort supplies quietly.", "Asset on low-power mode. Minimise demands and maximise warmth.", "Operation Soft Landing: tea, blanket, no agenda.", "Stand-down day. Handle logistics without being asked.", "Stay close, stay calm, ask once, then listen."],
      follicular: ["Green light for new operations. Morale high.", "Intel suggests appetite for adventure. Propose a mission.", "Open window for joint planning. Be specific and enthusiastic.", "Momentum rising. A small surprise would pay off.", "Favourable conditions for planning a weekend operation."],
      ovulatory: ["Open channel. Excellent conditions for a night out.", "Peak visibility. Make the reservation you have been postponing.", "Full-bandwidth conversation window. Use it well.", "Charm offensive authorised. Be present and attentive.", "High-value engagement day. Say yes to spontaneous plans."],
      luteal: ["Steady watch. Keep operations predictable and low-drama.", "Mid-mission lull. Quality time beats big gestures.", "Patience protocol is recommended in all briefings.", "Check the supply cache before pressure builds.", "Listen first. Solutions only on request."],
      supply: ["Cache audit recommended. Verify the comfort stash.", "Supply drop required. Favourite snacks, low profile.", "Resupply run advised. Pick up the usual and one surprise.", "Inventory below threshold. Restock discreetly.", "Dead drop idea: leave her favourite treat where she will find it."],
      connect: ["Send a check-in message. Keep it warm and brief.", "File a field note: something she mentioned today.", "Plan a covert act of kindness.", "Give credit where it is due. One specific compliment.", "Ask about her day, then actually listen to the answer."],
      review: ["Debrief required. Log today's outcomes.", "Weekly intel report is ready for review.", "Update field notes before you forget the details.", "New patterns flagged in the dossier.", "Rate the mission: what worked, what did not."]
    },
    rpg: {
      prep: ["Boss approach detected. Equip patience and gentle words.", "Side quest unlocked: stock the inventory with comfort items.", "Dialogue difficulty increased. Choose kind options.", "Buff available: pre-emptive snacks and a calm evening.", "The path darkens soon. Prepare the party's supplies."],
      menstrual: ["Rest at the Inn. Healing items recommended.", "Party in recovery mode. Reduce quest load today.", "Cast Comfort: tea, blanket, soft music.", "Energy bar is low. Small support actions give bonus XP.", "Camp for the night. Offer help, ask nothing in return."],
      follicular: ["Dawn breaks. New quests available.", "Energy regenerating. Suggest an adventure.", "Experience gain is boosted. Try something new together.", "Map expanded: a new cafe or trail awaits.", "Party morale is rising. Plan a weekend quest."],
      ovulatory: ["Power surge! Peak stats for social quests.", "Charisma bonus active. Date night strongly recommended.", "Legendary window: say the heartfelt thing.", "Critical-hit conversations are likely today.", "Festival day in the realm. Go out and celebrate."],
      luteal: ["Mid-dungeon grind. Keep the party steady.", "Stamina trending down. Protect rest time.", "Use Listen before Advice. Advice is on cooldown.", "Check the potion shelf: snacks and comfort items.", "Quiet quests give the best rewards now."],
      supply: ["Inventory check: restock the comfort potions.", "Merchant visit advised. Buy favourites and one surprise.", "Loot low. A quick shop run grants bonus loyalty.", "Crafting idea: assemble a care package.", "Replenish tea, chocolate and warm things."],
      connect: ["Send a message scroll. No reason needed.", "Record a story in the Chronicle before it fades.", "Side quest: one genuine compliment.", "Ask a deep question. Reward: connection.", "Plan a surprise encounter this week."],
      review: ["Quest log ready. Record today's results.", "Weekly summary unlocked. See which spells worked.", "Update the Bestiary of Mistakes. Learn from them.", "New achievements pending. Review your streak.", "Rate the quest outcome: victory, draw or retreat?"]
    },
    military: {
      prep: ["Pre-op brief: expect elevated sensitivity. Maintain calm discipline.", "Logistics review advised before the next window.", "Adjust communication posture to soft and patient.", "Readiness check: supplies, schedule, attitude.", "Tactical patience recommended in all engagements."],
      menstrual: ["Stand-down window begins. Provide comfort logistics.", "Reduce operational tempo. Support without conditions.", "Priority task: warm drinks, quiet space, no pressure.", "Rest and recovery in effect. Offer assistance proactively.", "Maintain presence. Speak little, help much."],
      follicular: ["Advance phase initiated. Morale rising.", "Green status. Propose a joint operation.", "Tempo increasing. Good time for shared goals.", "Open terrain ahead. Suggest a new location.", "Planning window active. Be decisive and warm."],
      ovulatory: ["Peak readiness. Excellent conditions for outings.", "Full engagement authorised. Make the reservation.", "High-clarity comms. Strategic conversations will go well.", "Social operations are favoured today.", "Prime window for celebration. Execute the plan."],
      luteal: ["Steady patrol. Maintain routine and consistency.", "Reduce scheduling pressure. Flexibility is an asset.", "Listen first. Brief only when asked.", "Supply check: comfort rations and favourites.", "Quiet evenings preferred. Protect downtime."],
      supply: ["Inventory audit recommended.", "Resupply mission advised. Favourite items first.", "Stock below minimum. Restock today.", "Ration review: tea, chocolate, snacks.", "Prepare a care package for rapid deployment."],
      connect: ["Send a status message. No agenda required.", "File a memory report while details are fresh.", "Issue one specific commendation today.", "Ask an open question and hold the floor for her.", "Plan a surprise for this week."],
      review: ["After-action review pending. Log today's outcomes.", "Weekly report ready for inspection.", "Update the field manual with new lessons.", "Pattern analysis complete. Review the findings.", "Score the day's mission and note improvements."]
    },
    fantasy: {
      prep: ["Clouds gather at the horizon. Prepare kindness and patience.", "The council advises soft words and light schedules.", "Stock the pantry before the twilight watch.", "A gentle approach will serve the kingdom well.", "Evening draws near. Ready the hearth and the tea."],
      menstrual: ["The quiet moon rises. Bring warmth and comfort to the castle.", "A day of rest decreed. Tend the hearth without being asked.", "Lighten the royal duties. Small gestures shine brightly.", "Offer broth, blankets and gentle company.", "The realm needs stillness. Ask once, then keep watch."],
      follicular: ["Dawn over the kingdom. New adventures beckon.", "The spring winds favour new plans. Propose a journey.", "Spirits lift in the realm. A shared project would flourish.", "Fresh paths open. Suggest a new tavern or trail.", "The court is in good cheer. Ask about her dreams."],
      ovulatory: ["High sun in the realm. A feast or outing is well timed.", "The kingdom is radiant. Speak your heart today.", "A fine day for festivals. Take her somewhere special.", "Great conversations await beneath the golden sun.", "Bold plans are blessed today. Make the reservation."],
      luteal: ["Long dusk settles. Keep the hearth warm and the days gentle.", "The road is steady. Protect quiet evenings together.", "Counsel only when asked. Listening is the stronger magic.", "Check the larder for favourite comforts.", "Tread softly. Kind routines are the best enchantments."],
      supply: ["The royal larder needs review. Restock favourites.", "A market visit is advised. Choose something thoughtful.", "Provisions run low. A quick errand would be wise.", "Assemble a gift basket fit for a queen.", "Stock tea, sweets and warm blankets."],
      connect: ["Send a raven with a kind word, no reason needed.", "Write a tale in the chronicle before it fades.", "Offer one sincere compliment to the court.", "Ask a question that invites a story.", "Plot a small surprise for the week."],
      review: ["The scribes await. Record today's events.", "Weekly chronicle ready. See which charms worked.", "Update the royal handbook with fresh wisdom.", "New patterns appear in the scrolls.", "Judge the day's quest: triumph, tie or lesson?"]
    }
  };

  /* ---------- Email templates (placeholders filled by the Edge Function) ---------- */
  M.EMAIL_KINDS = {
    daily_brief: { subject: "{{hq}} · Daily Brief · {{date}}", body: "{{hq}} · status report\n\nCurrent status: {{code_name}}\n{{signal}}\n\nRecommended action: {{action}}\n{{countdown}}\n{{markers}}\n\n— {{sign}}" },
    weekly_brief: { subject: "{{hq}} · Weekly Outlook · {{date}}", body: "{{hq}} · weekly outlook\n\nThis week's status: {{code_name}}\n{{signal}}\n\nLast 7 days: {{stats}}\n{{countdown}}\n{{markers}}\n\nPlan one small gesture and one real conversation this week.\n\n— {{sign}}" },
    mission_alert: { subject: "{{hq}} · Mission Alert", body: "{{hq}} · ALERT\n\nStatus change detected: {{code_name}}\n{{signal}}\n\nImmediate action: {{action}}\n\n— {{sign}}" },
    support_opportunity: { subject: "{{hq}} · Opportunity Window", body: "{{hq}} · opportunity window\n\nConditions look favourable: {{code_name}}.\n{{signal}}\n\nSuggested: {{action}}\n{{markers}}\n\n— {{sign}}" },
    monthly_review: { subject: "{{hq}} · Monthly Review · {{date}}", body: "{{hq}} · monthly review\n\nLast 30 days: {{stats}}\n\nThe goal is consistency, not perfection. Pick one habit to improve next month.\n\n— {{sign}}" }
  };
  M.buildEmailTemplates = function (themeId) {
    const t = M.THEMES[themeId], fill = s => s.replace(/\{\{hq\}\}/g, t.hq).replace(/\{\{sign\}\}/g, t.sign);
    return Object.entries(M.EMAIL_KINDS).map(([kind, v]) => ({ kind, theme: themeId, subject: fill(v.subject), body: fill(v.body) }));
  };

  return M;
})();
if (typeof module !== "undefined") module.exports = window.MPC;
