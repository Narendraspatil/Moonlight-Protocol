/* =====================================================================
   Moonlight Protocol — secret-theme language
   5 themes x (4 phases x 9 + 8 general) = 220 coded notification templates,
   plus coded email shells.

   RULE: nothing in this file may contain the forbidden words
   (the five clinical words listed in MP.BANNED below). tools/check.js verifies this.
   ===================================================================== */
window.MP = window.MP || {};

MP.BANNED = /period|pms|hormon|menstru|ovulat/i;

MP.THEMES = {
  space: {
    label: 'Space Program', alias: 'Mission Control', crew: 'Commander',
    blurb: 'Orbits, supply missions and mission control.',
    phases: { menstrual: 'Low Orbit', follicular: 'Ascent', ovulatory: 'Peak Altitude', luteal: 'Descent', late: 'Re-entry Prep' }
  },
  agent: {
    label: 'Secret Agent', alias: 'Handler', crew: 'Agent',
    blurb: 'Dossiers, safehouses and field operations.',
    phases: { menstrual: 'Lockdown', follicular: 'Open Field', ovulatory: 'High Visibility', luteal: 'Quiet Watch', late: 'Extraction Prep' }
  },
  rpg: {
    label: 'RPG Quest', alias: 'Quest Log', crew: 'Adventurer',
    blurb: 'Parties, levels, loot and side quests.',
    phases: { menstrual: 'Rest at the Inn', follicular: 'Level Up', ovulatory: 'Power Surge', luteal: 'Dungeon Crawl', late: 'Camp Prep' }
  },
  military: {
    label: 'Military Operations', alias: 'Command', crew: 'Captain',
    blurb: 'Briefings, logistics and readiness levels.',
    phases: { menstrual: 'Defensive Posture', follicular: 'Advance', ovulatory: 'Peak Readiness', luteal: 'Fortify', late: 'Resupply Window' }
  },
  fantasy: {
    label: 'Fantasy Kingdom', alias: 'The Realm', crew: 'Knight',
    blurb: 'Courts, quests and moonlit gates.',
    phases: { menstrual: 'Moon Gate', follicular: 'Spring Court', ovulatory: 'Golden Hour', luteal: 'Twilight Vale', late: 'Dusk Watch' }
  }
};

/* Real names — only shown when Discreet Mode is switched off in Settings. */
MP.REAL_PHASES = { menstrual: 'Menstrual phase', follicular: 'Follicular phase', ovulatory: 'Ovulatory phase', luteal: 'Luteal phase', late: 'Late luteal phase' };

MP.TEMPLATES = {
  space: {
    menstrual: [
      'Low-orbit operations beginning. Keep the schedule light.',
      'Supply mission recommended before sundown.',
      'Cabin comfort is the priority. Warm drinks authorized.',
      'Reduce flight plan complexity. Fewer maneuvers, more margin.',
      'Smaller gestures will register at full strength today.',
      'Ground crew assignment: take one chore off the manifest.',
      'Quiet channel recommended. Check in once, then stand by.',
      'Power-save mode in effect. Offer comfort, skip the debates.',
      'Mission goal today: make the cabin feel safe and warm.'
    ],
    follicular: [
      'Ascent phase confirmed. Energy readings trending up.',
      'Launch window open for something new together.',
      'Trajectory looks clear. Good day to plan ahead.',
      'Fuel levels climbing. Propose an adventure.',
      'Crew morale high. Share a goal, ask for hers.',
      'Navigation tip: curiosity over routine today.',
      'Green light for outdoor operations.',
      'Collaborative mission suggested: build or cook something together.',
      'Good conditions for a conversation about the future.'
    ],
    ovulatory: [
      'Peak altitude reached. Connection signals are strong.',
      'Prime window for a high-quality evening out.',
      'Communication channel wide open. Use it generously.',
      'Book the dinner reservation. Let her simply show up.',
      'Clear skies. Compliments are landing with precision.',
      'Docking opportunity: be fully present, phone stowed.',
      'Social frequency high. Invite, include, celebrate.',
      'Photograph the moment. This one belongs in the archive.',
      'Maximum visibility. Make an effort that is easy to notice.'
    ],
    luteal: [
      'Descent sequence started. Steady hands, calm voice.',
      'Communication sensitivity elevated.',
      'Listening protocol preferred over problem-solving.',
      'Avoid heavy transmissions after dark.',
      'Consistency is the primary instrument today. Keep it small and exact.',
      'Re-entry checklist: snacks, comfort items, quiet evening.',
      'Turbulence is possible. Stay patient and do not take it personally.',
      'Inventory review suggested.',
      'Reduce decisions on her side of the console. Choose for both of you.'
    ],
    general: [
      'Daily brief ready. Three objectives await your review.',
      'Logbook entry pending. Two minutes keeps the record sharp.',
      'Training module available. One lesson, five minutes.',
      'Archive reminder: something she mentioned is worth noting.',
      'Upcoming milestone on the flight plan. Preparation window open.',
      'Weekly systems check: review the dashboard.',
      'Mission streak holding. Keep the momentum going.',
      'Gift locker status: check stock before the weekend.'
    ]
  },

  agent: {
    menstrual: [
      'Lockdown protocol active. Keep operations minimal.',
      'Safehouse needs restocking. Supply run recommended.',
      'The Principal\'s comfort is priority one. Warm drinks, soft lighting.',
      'No complex operations today. Simplify the plan.',
      'Low-profile gestures will have maximum impact.',
      'Take one task off the Principal\'s list. No briefing required.',
      'Check in once, quietly, then maintain radio silence.',
      'Standing order: protect rest, reduce noise.',
      'Mission objective: make base the safest place she knows.'
    ],
    follicular: [
      'Open field. Energy signatures rising. Good time to move.',
      'New territory suggested. Propose something unfamiliar.',
      'Green light for planning the next big operation together.',
      'Intel suggests high receptivity to novelty today.',
      'Shared objectives: ask about hers, share yours.',
      'Field exercise recommended: a walk, a workout, a new cafe.',
      'No cover story needed. Be openly curious.',
      'Joint operation window: cook, build, or explore together.',
      'Strategic conversations about the future are well supported today.'
    ],
    ovulatory: [
      'High visibility window. Make your effort noticeable.',
      'Prime conditions for a first-class evening out.',
      'Channel clear. Say the sincere thing out loud.',
      'Secure the reservation. Let the Principal simply arrive.',
      'Specific compliments will land with precision today.',
      'Full attention protocol: phone off, eyes up.',
      'Social bandwidth high. Invite, include, celebrate.',
      'Document the evening. This one belongs in the archive.',
      'Extraction not required today. Stay and enjoy the operation.'
    ],
    luteal: [
      'Quiet watch begins. Steady presence over clever moves.',
      'Communication sensitivity elevated.',
      'Listen first. Solutions only on request.',
      'Hold heavy briefings until a calmer window.',
      'Reliability is your cover story and your strength.',
      'Prepare the safehouse: snacks, comfort items, quiet evening.',
      'Friction possible. Do not treat it as a personal threat.',
      'Inventory review suggested.',
      'Reduce her decision load. Make the plan, offer an exit.'
    ],
    general: [
      'Daily dossier ready. Three objectives on file.',
      'Field report pending. Two minutes keeps your records sharp.',
      'Training file available. One lesson, five minutes.',
      'Intel from conversation is worth filing in the vault.',
      'Key date approaching. Begin preparations.',
      'Weekly debrief: review the dashboard.',
      'Operation streak intact. Maintain tempo.',
      'Supply cache status unknown. Verify stock.'
    ]
  },

  rpg: {
    menstrual: [
      'Party status: resting at the inn. Light quests only.',
      'Inventory restock quest available at the village shop.',
      'Healing potions authorized: warm drinks and cozy blankets.',
      'Quest log simplified. Fewer objectives, more margin.',
      'Small gestures grant bonus morale today.',
      'Side quest: take one chore off the party\'s task list.',
      'Check in at the campfire once, then let the party rest.',
      'Defensive stance active. Skip the debates.',
      'Main quest today: make camp feel safe and warm.'
    ],
    follicular: [
      'Level up in progress. Energy bar refilling.',
      'New zone unlocked. Suggest an unfamiliar adventure.',
      'Skill tree open. A great day to plan the next campaign.',
      'Party buff detected: curiosity. Try something new together.',
      'Shared quest line: ask about her goals, share yours.',
      'Overworld exploration recommended: walk, cafe, market.',
      'Crafting bonus active. Cook or build something together.',
      'Recruit-friends event available. Invite someone along.',
      'Great conditions for a conversation about the next quest line.'
    ],
    ovulatory: [
      'Power surge! Charisma stats are at maximum.',
      'Premium tavern night unlocked. Book the table.',
      'Dialogue options wide open. Pick the sincere ones.',
      'You handle the quest hub. Let her simply show up.',
      'Critical-hit compliments available: be specific.',
      'Full-focus mode: put the controller (phone) down.',
      'Social meter high. Invite, include, celebrate.',
      'Screenshot opportunity. Save this one to the lore book.',
      'Bonus XP for visible effort. Make it count.'
    ],
    luteal: [
      'Dungeon crawl begins. Steady party leader required.',
      'Communication sensitivity elevated.',
      'The listening spell outperforms the fix-it spell today.',
      'Avoid starting boss fights after dark.',
      'Consistency is your strongest passive skill.',
      'Prep the camp: snacks, comfort items, quiet evening.',
      'Random encounters possible. Do not take the damage personally.',
      'Inventory review suggested.',
      'Lower her decision fatigue: choose the path for both.'
    ],
    general: [
      'Daily quests posted. Three objectives await.',
      'Journal entry pending. Two minutes saves your progress.',
      'Training dungeon open. One lesson, five minutes.',
      'Lore drop: something she said belongs in the vault.',
      'Major event on the calendar. Prep window open.',
      'Weekly party review ready on the dashboard.',
      'Quest streak active. Keep the combo going.',
      'Loot chest check: verify gift and snack stock.'
    ]
  },

  military: {
    menstrual: [
      'Defensive posture in effect. Minimal operations.',
      'Resupply run recommended before nightfall.',
      'Morale support priority: warm drinks, soft blankets.',
      'Reduce operational tempo. Fewer objectives, wider margins.',
      'Small acts of support carry full weight today.',
      'Logistics tasking: remove one chore from the unit\'s list.',
      'One check-in, then hold position.',
      'Stand-down order: no debates, no new demands.',
      'Commander\'s intent: make base feel secure and calm.'
    ],
    follicular: [
      'Advance authorized. Energy levels rising.',
      'Reconnaissance of new ground suggested.',
      'Planning window open for the next joint operation.',
      'Morale high. Propose something active or unfamiliar.',
      'Shared objectives: ask about hers, share yours.',
      'Field exercise recommended: walk, workout, new cafe.',
      'Maintain initiative. Avoid routine for its own sake.',
      'Joint exercise: cook or build something together.',
      'Good conditions to brief the long-term plan.'
    ],
    ovulatory: [
      'Peak readiness reached. Make your effort visible.',
      'Prime window for a formal evening out.',
      'Open comms. Deliver the sincere message.',
      'Handle logistics and reservations. She just arrives.',
      'Precise, specific compliments are effective today.',
      'Full attention drill: devices stowed.',
      'Social bandwidth high. Invite and include.',
      'Record the occasion for the unit archive.',
      'Visible effort earns outsized returns today.'
    ],
    luteal: [
      'Fortify phase begins. Steady leadership, calm tone.',
      'Communication sensitivity elevated.',
      'Listening outranks problem-solving on today\'s orders.',
      'Postpone heavy briefings after dark.',
      'Reliability is the mission. Keep promises small and exact.',
      'Pre-stage supplies: snacks, comfort items, quiet evening.',
      'Friction possible. Do not treat it as hostile action.',
      'Inventory review suggested.',
      'Reduce her decision load. Issue the plan, offer options.'
    ],
    general: [
      'Daily briefing ready. Three objectives pending.',
      'After-action log pending. Two minutes keeps records current.',
      'Training block available. One lesson, five minutes.',
      'Intel from conversation should be filed in the vault.',
      'Key date inbound. Begin preparations.',
      'Weekly review ready for inspection.',
      'Readiness streak holding. Maintain tempo.',
      'Supply depot status: verify stock levels.'
    ]
  },

  fantasy: {
    menstrual: [
      'The Moon Gate opens. Keep the day\'s quests gentle.',
      'A trip to the market for provisions is advised.',
      'Warm brews and soft furs are decreed.',
      'The scroll of tasks should be short today.',
      'Small gestures echo loudly in the castle halls.',
      'Royal decree: take one chore from the queen\'s list.',
      'Visit once, speak softly, then let the court rest.',
      'A day for hearth and quiet, not for debates.',
      'Your quest today: make the keep feel safe and warm.'
    ],
    follicular: [
      'The Spring Court awakens. Energy rises like the sun.',
      'A new path through the forest awaits discovery.',
      'The council table is ready for planning future journeys.',
      'A gentle wind of curiosity: suggest something unfamiliar.',
      'Share your dreams of the realm, and ask for hers.',
      'A stroll through the gardens or the market is well starred.',
      'Craft together at the hearth: cook or build something.',
      'Invite friends to the court; the gates are open.',
      'A fine day to speak of the kingdom\'s long future.'
    ],
    ovulatory: [
      'The Golden Hour is upon you. Connection shines brightest.',
      'A grand evening at the finest tavern is well starred.',
      'Speak the sincere word aloud; the halls will carry it.',
      'Arrange the feast. Let her simply walk in.',
      'Specific praise lands like a well-aimed arrow.',
      'Lay down your scrying glass (phone). Be fully here.',
      'The court is lively. Invite, include, celebrate.',
      'Paint this evening into the chronicle.',
      'Visible effort is richly rewarded in the Golden Hour.'
    ],
    luteal: [
      'Twilight settles in the Vale. Steady hands, soft voice.',
      'Communication sensitivity elevated.',
      'Listening magic outshines the magic of fixing.',
      'Leave grave counsel for the morning light.',
      'Constancy is your finest enchantment.',
      'Stock the keep: snacks, comforts, a quiet evening.',
      'Storms may pass through. Do not take them to heart.',
      'Inventory review suggested.',
      'Lift her burden of choices: decree the plan for both.'
    ],
    general: [
      'Today\'s scroll is ready. Three quests await.',
      'The chronicle awaits your entry. Two minutes will do.',
      'A lesson from the academy is available.',
      'A tale she told is worth carving into the archive.',
      'A grand feast day approaches. Begin preparations.',
      'The weekly council report is ready.',
      'Your streak of valor continues. Keep it alive.',
      'The treasury of gifts needs a quick count.'
    ]
  }
};

/* Coded email shells. {{tokens}} are filled by the Edge Function / client. */
MP.EMAIL = {
  space: {
    daily_brief:         { subject: 'Mission Brief · {{date}}',           body: 'Good morning, Commander. Here is today\'s flight plan.' },
    weekly_brief:        { subject: 'Weekly Flight Review · {{date}}',    body: 'Weekly systems report from Mission Control.' },
    mission_alert:       { subject: 'Mission Alert · {{phase}}',          body: 'Mission Control has detected a change in conditions.' },
    support_opportunity: { subject: 'Supply Window Open',                 body: 'A support opportunity has opened. Details below.' },
    monthly_review:      { subject: 'Full-Orbit Debrief · {{month}}',     body: 'The full-orbit debrief is ready for your review.' },
    outro:               { subject: '',                                    body: 'Mission Control out.' }
  },
  agent: {
    daily_brief:         { subject: 'Dossier Update · {{date}}',          body: 'Good morning, Agent. Your daily dossier is attached below.' },
    weekly_brief:        { subject: 'Weekly Debrief · {{date}}',          body: 'Your Handler has compiled this week\'s debrief.' },
    mission_alert:       { subject: 'Priority Intel · {{phase}}',         body: 'Your Handler reports a shift in field conditions.' },
    support_opportunity: { subject: 'Support Window Detected',            body: 'A window for support operations has opened.' },
    monthly_review:      { subject: 'Quarterly-Grade Review · {{month}}', body: 'The full operational review is ready.' },
    outro:               { subject: '',                                    body: 'This message will not self-destruct. Stay sharp.' }
  },
  rpg: {
    daily_brief:         { subject: 'Daily Quests · {{date}}',            body: 'Greetings, Adventurer. Today\'s quests have been posted.' },
    weekly_brief:        { subject: 'Weekly Party Report · {{date}}',     body: 'The Quest Log has tallied your week.' },
    mission_alert:       { subject: 'Zone Change · {{phase}}',            body: 'The Quest Log reports you have entered a new zone.' },
    support_opportunity: { subject: 'Bonus Quest Unlocked',               body: 'A bonus quest is available for a limited time.' },
    monthly_review:      { subject: 'Season Recap · {{month}}',           body: 'Your season recap is ready.' },
    outro:               { subject: '',                                    body: 'Save your progress. See you at the next checkpoint.' }
  },
  military: {
    daily_brief:         { subject: 'Daily Briefing · {{date}}',          body: 'Good morning, Captain. Today\'s briefing follows.' },
    weekly_brief:        { subject: 'Weekly Readiness Report · {{date}}', body: 'Weekly readiness report from Command.' },
    mission_alert:       { subject: 'Status Change · {{phase}}',          body: 'Command advises a change in operating conditions.' },
    support_opportunity: { subject: 'Logistics Window Open',              body: 'A logistics window has opened. See tasking below.' },
    monthly_review:      { subject: 'Monthly After-Action Review · {{month}}', body: 'The monthly after-action review is ready.' },
    outro:               { subject: '',                                    body: 'End of transmission.' }
  },
  fantasy: {
    daily_brief:         { subject: 'Today\'s Scroll · {{date}}',         body: 'Hail, Knight. Today\'s scroll has arrived.' },
    weekly_brief:        { subject: 'The Weekly Council · {{date}}',      body: 'The Realm has gathered its weekly report.' },
    mission_alert:       { subject: 'A Change in the Realm · {{phase}}',  body: 'The Realm reports a change in the season.' },
    support_opportunity: { subject: 'A Royal Errand Awaits',              body: 'A royal errand has appeared. Details below.' },
    monthly_review:      { subject: 'The Moon\'s Chronicle · {{month}}',  body: 'The chronicle of the moon is ready.' },
    outro:               { subject: '',                                    body: 'May your path be well lit.' }
  }
};

/* ---- helpers ------------------------------------------------------ */
MP.hash = function (str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
};

MP.safeText = function (text, fallback) {
  return MP.BANNED.test(String(text || '')) ? (fallback || 'Routine update available. Open the console.') : text;
};

MP.allTemplates = function () {
  const out = [];
  Object.keys(MP.TEMPLATES).forEach(theme => {
    Object.keys(MP.TEMPLATES[theme]).forEach(phase => {
      MP.TEMPLATES[theme][phase].forEach(body => out.push({ theme, phase: phase === 'general' ? null : phase, body }));
    });
  });
  return out;
};

/* Deterministic pick so the same day always shows the same line. */
MP.pickTemplate = function (theme, phase, seed) {
  const set = (MP.TEMPLATES[theme] || MP.TEMPLATES.space);
  const pool = set[phase] && set[phase].length ? set[phase] : set.general;
  return MP.safeText(pool[MP.hash(String(seed) + phase) % pool.length]);
};
