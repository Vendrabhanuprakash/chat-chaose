import { EpisodeExpansion } from './enrich';

// Genuine handcrafted Act 1 & Act 2 multi-decision expansions for Episodes 11–20.
export const ACT_PACKS_B: EpisodeExpansion[] = [
  // EP 11: THE ANONYMOUS INVITATION
  {
    episodeId: 'ep11_invitation',
    newStartNodeId: 'x11_01',
    estimatedMinutes: 6,
    nodes: [
      { id: 'x11_01', speaker: 'system', type: 'system', text: '17:38 · Mailroom Shelf', timestamp: '17:38', next: 'x11_02' },
      { id: 'x11_02', speaker: 'adrian', text: 'Quick warning: someone slipped a heavy cream envelope under three desks on our floor. No postage stamp.', expression: 'worried', timestamp: '17:40', typingDelayMs: 540, next: 'x11_03' },
      {
        id: 'x11_03',
        speaker: 'adrian',
        text: 'Do you break the red seal or hold it up to the window first?',
        expression: 'confused',
        timestamp: '17:41',
        typingDelayMs: 520,
        choices: [
          { id: 'x11_c1_a', text: 'Inspect the paper grain and scent before cracking it open.', tone: 'calm', kind: 'evidence', next: 'x11_04_a' },
          { id: 'x11_c1_b', text: 'Tear it open cleanly — I hate suspense.', tone: 'bold', kind: 'reveal', next: 'x11_04_b' },
        ],
      },
      { id: 'x11_04_a', speaker: 'adrian', text: 'Thick cotton stock + subtle sandalwood wax. Almost nobody prints locally with that seal anymore.', expression: 'smirk', timestamp: '17:43', typingDelayMs: 540, next: 'x11_05_pre' },
      { id: 'x11_04_b', speaker: 'adrian', text: 'Bold. Read the line about "Northbridge" twice before deciding.', expression: 'neutral', timestamp: '17:43', typingDelayMs: 500, next: 'x11_05_pre' },
      {
        id: 'x11_05_pre',
        speaker: 'elena',
        text: '(DM) Quiet evening? Or did you finally find something interesting in your inbox?',
        expression: 'smirk',
        timestamp: '17:46',
        typingDelayMs: 520,
        choices: [
          { id: 'x11_c2_a', text: 'Play coy: "Why, expecting a party tonight?"', tone: 'sly', kind: 'hide', next: 'm3_01' },
          { id: 'x11_c2_b', text: 'Watch her reaction when I drop the wax-seal photo.', tone: 'bold', kind: 'reveal', next: 'm3_01' },
        ],
      },
    ],
  },

  // EP 12: THE HIDDEN IDENTITY
  {
    episodeId: 'ep12_hidden_identity',
    newStartNodeId: 'x12_01',
    estimatedMinutes: 6,
    nodes: [
      { id: 'x12_01', speaker: 'nina', text: 'Stop scrolling for two minutes. Someone just sent me a link to @CityWhisper.', expression: 'angry', timestamp: '20:32', typingDelayMs: 520, next: 'x12_02' },
      {
        id: 'x12_02',
        speaker: 'nina',
        text: 'It has 18,000 followers and knows suspiciously exact details about our rooftop dinner.',
        expression: 'worried',
        timestamp: '20:34',
        typingDelayMs: 520,
        choices: [
          { id: 'x12_c1_a', text: 'Before confronting the group, ask Nina for the last three post timestamps.', tone: 'calm', kind: 'evidence', next: 'x12_03_a' },
          { id: 'x12_c1_b', text: 'Pull everyone into one tribunal chat immediately.', tone: 'bold', kind: 'reveal', next: 'x12_03_b' },
        ],
      },
      { id: 'x12_03_a', speaker: 'nina', text: 'All three posted at 20:15 while Elena’s phone showed airplane mode. Interesting...', expression: 'smirk', timestamp: '20:36', typingDelayMs: 540, next: 'x12_04_alex' },
      { id: 'x12_03_b', speaker: 'nina', text: 'Fair — pressure makes guilty texters slip faster.', expression: 'neutral', timestamp: '20:36', typingDelayMs: 500, next: 'x12_04_alex' },
      {
        id: 'x12_04_alex',
        speaker: 'alex',
        text: '(DM) hey why is nina making a spreadsheet face in the group photo?',
        expression: 'worried',
        timestamp: '20:39',
        typingDelayMs: 460,
        choices: [
          { id: 'x12_c2_a', text: 'Act calm: "Probably just neighborhood gossip. Why ask?"', tone: 'sly', kind: 'hide', next: 'm4_01' },
          { id: 'x12_c2_b', text: 'Drop the hint: "She’s checking punctuation on @CityWhisper."', tone: 'bold', kind: 'contradiction', next: 'm4_01' },
        ],
      },
    ],
  },

  // EP 13: MIDNIGHT NOTIFICATION
  {
    episodeId: 'ep13_midnight_notif',
    newStartNodeId: 'x13_01',
    estimatedMinutes: 6,
    nodes: [
      { id: 'x13_01', speaker: 'zoe', text: 'Wait are you still awake? Power just blinked out on our block for one second.', expression: 'worried', timestamp: '02:11', typingDelayMs: 520, sfx: 'suspense', next: 'x13_02' },
      {
        id: 'x13_02',
        speaker: 'zoe',
        text: 'My desk lamp dimmed and came back buzzing weirdly.',
        expression: 'confused',
        timestamp: '02:12',
        typingDelayMs: 540,
        choices: [
          { id: 'x13_c1_a', text: 'Probably the wind hitting the substation. Deep breath.', tone: 'calm', kind: 'reply', next: 'x13_03_a' },
          { id: 'x13_c1_b', text: 'Great — if you hear violin music, we move out tomorrow.', tone: 'funny', kind: 'reply', next: 'x13_03_b' },
        ],
      },
      { id: 'x13_03_a', speaker: 'zoe', text: 'Totally right. Wait... did your phone just chime from your OWN number?', expression: 'shocked', timestamp: '02:15', typingDelayMs: 560, sfx: 'shock', next: 'x13_04_pre' },
      { id: 'x13_03_b', speaker: 'zoe', text: 'Don’t even joke! Wait — why is my notification banner mirroring yours?', expression: 'shocked', timestamp: '02:15', typingDelayMs: 560, sfx: 'shock', next: 'x13_04_pre' },
      {
        id: 'x13_04_pre',
        speaker: 'zoe',
        text: 'Do NOT open it alone — stay with me while you read it.',
        expression: 'worried',
        timestamp: '02:16',
        typingDelayMs: 480,
        choices: [
          { id: 'x13_c2_open', text: 'Open the thread slowly and share every word with Zoe.', tone: 'bold', next: 'h1_01' },
          { id: 'x13_c2_screen', text: 'Screenshot the header metadata first, then open it.', tone: 'calm', kind: 'evidence', next: 'h1_01' },
        ],
      },
    ],
  },

  // EP 14: THE EMPTY HOTEL
  {
    episodeId: 'ep14_empty_hotel',
    newStartNodeId: 'x14_01',
    estimatedMinutes: 6,
    nodes: [
      { id: 'x14_01', speaker: 'zoe', text: 'Made it off the ferry just before the fog rolled in. This inn looks straight out of a vintage postcard.', expression: 'happy', timestamp: '23:31', typingDelayMs: 500, next: 'x14_02' },
      {
        id: 'x14_02',
        speaker: 'zoe',
        text: 'Weird detail though — the front door wasn’t locked and the bell desk is completely empty.',
        expression: 'confused',
        timestamp: '23:34',
        typingDelayMs: 540,
        choices: [
          { id: 'x14_c1_a', text: 'Double-check your booking email! Right wing or wrong wing?', tone: 'calm', kind: 'evidence', next: 'x14_03_a' },
          { id: 'x14_c1_b', text: 'Ring the desk bell twice and keep your phone battery above 15%.', tone: 'kind', kind: 'reply', next: 'x14_03_b' },
        ],
      },
      { id: 'x14_03_a', speaker: 'zoe', text: 'Email says "East Desk" — maybe that’s around the corner? Rain is pouring too hard to check outside right now.', expression: 'worried', timestamp: '23:41', typingDelayMs: 560, next: 'x14_04_pre' },
      { id: 'x14_03_b', speaker: 'zoe', text: 'I rang once... and the elevator upstairs answered on its own without anyone inside.', expression: 'shocked', timestamp: '23:41', typingDelayMs: 600, sfx: 'suspense', next: 'x14_04_pre' },
      {
        id: 'x14_04_pre',
        speaker: 'maya',
        text: '(Group ping) Wait why is Zoe sending voice notes from a haunted corridor at midnight?!',
        expression: 'worried',
        timestamp: '23:48',
        typingDelayMs: 480,
        choices: [
          { id: 'x14_c2_a', text: 'Stay steady and look closely at the hallway photo.', tone: 'calm', next: 'h2_01' },
          { id: 'x14_c2_b', text: 'Keep Zoe talking so she doesn’t freeze up.', tone: 'kind', next: 'h2_01' },
        ],
      },
    ],
  },

  // EP 15: THE LAST SIGNAL
  {
    episodeId: 'ep15_last_signal',
    newStartNodeId: 'x15_01',
    estimatedMinutes: 6,
    nodes: [
      { id: 'x15_01', speaker: 'system', type: 'system', text: '00:54 · Coastal Storm Warning', timestamp: '00:54', next: 'x15_02' },
      { id: 'x15_02', speaker: 'nina', text: 'Heads up — cell tower 2 just went offline. Switch off auto-backup before we lose the last relay.', expression: 'worried', timestamp: '00:56', typingDelayMs: 500, next: 'x15_03' },
      {
        id: 'x15_03',
        speaker: 'ryan',
        text: 'Wish I’d left the ridge ten minutes earlier. Wipers can barely keep up.',
        expression: 'worried',
        timestamp: '01:01',
        typingDelayMs: 540,
        choices: [
          { id: 'x15_c1_a', text: 'Pull onto the gravel turnout near Mile Marker 4 right now.', tone: 'calm', kind: 'reply', next: 'x15_04_a' },
          { id: 'x15_c1_b', text: 'Dim your dome light and keep texting short updates only.', tone: 'bold', kind: 'evidence', next: 'x15_04_b' },
        ],
      },
      { id: 'x15_04_a', speaker: 'ryan', text: 'Pulled off just in time — a branch dropped ten yards ahead.', expression: 'shocked', timestamp: '01:05', typingDelayMs: 560, next: 'x15_05_pre' },
      { id: 'x15_04_b', speaker: 'ryan', text: 'Smart. Battery dropped from 18% to 12% fighting zero signal.', expression: 'worried', timestamp: '01:05', typingDelayMs: 560, next: 'x15_05_pre' },
      {
        id: 'x15_05_pre',
        speaker: 'nina',
        text: 'Emergency relay banner just flashed on my screen. Stand by!',
        expression: 'shocked',
        timestamp: '01:07',
        typingDelayMs: 480,
        choices: [
          { id: 'x15_c2_a', text: 'Lock into RELAY-09 and save bandwidth.', tone: 'bold', next: 'h3_01' },
          { id: 'x15_c2_b', text: 'Confirm Ryan’s exact turnoff before routing.', tone: 'calm', next: 'h3_01' },
        ],
      },
    ],
  },

  // EP 16: SOMEONE IS TYPING
  {
    episodeId: 'ep16_someone_typing',
    newStartNodeId: 'x16_01',
    estimatedMinutes: 6,
    nodes: [
      { id: 'x16_01', speaker: 'alex', text: 'random insomnia check: you awake or peacefully dreaming of taxes?', expression: 'amused', timestamp: '02:51', typingDelayMs: 460, next: 'x16_02' },
      {
        id: 'x16_02',
        speaker: 'alex',
        text: 'wait. stop laughing. did an old 2023 group thread just float to the top of your inbox?',
        expression: 'shocked',
        timestamp: '02:54',
        typingDelayMs: 520,
        sfx: 'suspense',
        choices: [
          { id: 'x16_c1_a', text: 'Yes — and Adrian’s status just turned active too.', tone: 'calm', kind: 'evidence', next: 'x16_03_a' },
          { id: 'x16_c1_b', text: 'Please tell me you’re pulling a 3 AM prank.', tone: 'funny', kind: 'contradiction', next: 'x16_03_b' },
        ],
      },
      { id: 'x16_03_a', speaker: 'adrian', text: 'I didn’t tap it either. It just pinged with zero message text.', expression: 'worried', timestamp: '02:58', typingDelayMs: 560, next: 'x16_04_pre' },
      { id: 'x16_03_b', speaker: 'alex', text: 'i swear on my best toaster i am not doing this!!', expression: 'embarrassed', timestamp: '02:58', typingDelayMs: 480, next: 'x16_04_pre' },
      {
        id: 'x16_04_pre',
        speaker: 'adrian',
        text: 'Check the chat log — someone’s typing dots just blinked back on.',
        expression: 'worried',
        timestamp: '03:01',
        typingDelayMs: 560,
        choices: [
          { id: 'x16_c2_a', text: 'Open the archived room carefully.', tone: 'bold', next: 'h4_01' },
          { id: 'x16_c2_b', text: 'Stay on together and screenshot everything.', tone: 'calm', next: 'h4_01' },
        ],
      },
    ],
  },

  // EP 17: SALARY NEGOTIATION
  {
    episodeId: 'ep17_salary',
    newStartNodeId: 'x17_01',
    estimatedMinutes: 6,
    nodes: [
      { id: 'x17_01', speaker: 'elena', text: 'Ten minutes to showtime. Quick rehearsal: what is your anchor number?', expression: 'smirk', timestamp: '10:39', typingDelayMs: 500, next: 'x17_02' },
      {
        id: 'x17_02',
        speaker: 'elena',
        text: 'Say it out loud (in text). Don’t shrink your own ask before you even walk in.',
        expression: 'neutral',
        timestamp: '10:40',
        typingDelayMs: 500,
        choices: [
          { id: 'x17_c1_a', text: '18% — backed by the accounts I saved this year.', tone: 'bold', kind: 'reply', next: 'x17_03_a', relationships: [{ characterId: 'elena', stat: 'respect', delta: 10 }] },
          { id: 'x17_c1_b', text: '12%? Wait — maybe I should aim higher with clean proof?', tone: 'honest', kind: 'reply', next: 'x17_03_b' },
        ],
      },
      { id: 'x17_03_a', speaker: 'elena', text: 'Perfect. Firm, defensible, zero apologizing.', expression: 'happy', timestamp: '10:42', typingDelayMs: 480, next: 'x17_04_pre' },
      { id: 'x17_03_b', speaker: 'elena', text: 'Anchor at 18% so compromise lands comfortably where you actually deserve.', expression: 'smirk', timestamp: '10:42', typingDelayMs: 500, next: 'x17_04_pre' },
      {
        id: 'x17_04_pre',
        speaker: 'elena',
        text: 'One last thing: if Victor opens with "budgets are tight," don’t flinch. Pause, breathe, then show the retention numbers.',
        expression: 'neutral',
        timestamp: '10:45',
        typingDelayMs: 520,
        choices: [
          { id: 'x17_c2_a', text: 'Ready. Opening the thread with Victor now.', tone: 'bold', next: 'd1_01' },
          { id: 'x17_c2_b', text: 'Thanks, Elena. Going in calm and factual.', tone: 'calm', next: 'd1_01' },
        ],
      },
    ],
  },

  // EP 18: THE JOB INTERVIEW
  {
    episodeId: 'ep18_interview',
    newStartNodeId: 'x18_01',
    estimatedMinutes: 6,
    nodes: [
      { id: 'x18_01', speaker: 'system', type: 'system', text: '15:02 · Studio Meridian Rapid Chat', timestamp: '15:02', next: 'x18_02' },
      { id: 'x18_02', speaker: 'elena', text: 'Warm-up question 1: why are you exploring something new right now?', expression: 'neutral', timestamp: '15:04', typingDelayMs: 520, next: 'x18_03' },
      {
        id: 'x18_03',
        speaker: 'elena',
        text: 'Skip the textbook answer. One honest sentence.',
        expression: 'smirk',
        timestamp: '15:05',
        typingDelayMs: 500,
        choices: [
          { id: 'x18_c1_a', text: 'I want bigger problems with smart adults and zero bloated slide decks.', tone: 'bold', kind: 'reply', next: 'x18_04_a', relationships: [{ characterId: 'elena', stat: 'respect', delta: 10 }] },
          { id: 'x18_c1_b', text: 'Ready to trade busywork for measurable creative impact.', tone: 'calm', kind: 'reply', next: 'x18_04_b' },
        ],
      },
      { id: 'x18_04_a', speaker: 'elena', text: 'Refreshing. Question 2: biggest project mistake you fixed cleanly?', expression: 'amused', timestamp: '15:07', typingDelayMs: 500, next: 'x18_05_pre' },
      { id: 'x18_04_b', speaker: 'elena', text: 'Crisp. Question 2: how do you push back on bad ideas without burning bridges?', expression: 'neutral', timestamp: '15:07', typingDelayMs: 500, next: 'x18_05_pre' },
      {
        id: 'x18_05_pre',
        speaker: 'elena',
        text: 'Strong start. Ready for the infamous curveball on Question 3?',
        expression: 'smirk',
        timestamp: '15:09',
        typingDelayMs: 480,
        choices: [
          { id: 'x18_c2_a', text: 'Bring on the curveball.', tone: 'bold', next: 'd2_01' },
          { id: 'x18_c2_b', text: 'Only if it’s not about selling pens.', tone: 'funny', next: 'd2_01' },
        ],
      },
    ],
  },

  // EP 19: THE BROKEN PROMISE
  {
    episodeId: 'ep19_broken_promise',
    newStartNodeId: 'x19_01',
    estimatedMinutes: 6,
    nodes: [
      { id: 'x19_01', speaker: 'adrian', text: 'Heads up — Maya’s opening ran smoothly, though she kept glancing toward the lobby door.', expression: 'worried', timestamp: '22:14', typingDelayMs: 560, next: 'x19_02' },
      {
        id: 'x19_02',
        speaker: 'adrian',
        text: 'You really forgot to check the calendar tonight, didn’t you?',
        expression: 'neutral',
        timestamp: '22:16',
        typingDelayMs: 540,
        choices: [
          { id: 'x19_c1_a', text: 'I got swallowed by work and completely lost track of time. I feel awful.', tone: 'honest', kind: 'dm', next: 'x19_03_a' },
          { id: 'x19_c1_b', text: 'My reminder silently failed — though I still should’ve remembered.', tone: 'calm', kind: 'reveal', next: 'x19_03_b' },
        ],
      },
      { id: 'x19_03_a', speaker: 'adrian', text: 'That honesty will help. She doesn’t want perfection — just proof you care enough not to spin it.', expression: 'neutral', timestamp: '22:20', typingDelayMs: 540, next: 'x19_04_pre' },
      { id: 'x19_03_b', speaker: 'adrian', text: 'Good — mention the ownership first, skip blaming the app.', expression: 'smirk', timestamp: '22:20', typingDelayMs: 520, next: 'x19_04_pre' },
      {
        id: 'x19_04_pre',
        speaker: 'adrian',
        text: 'She just sent a text. Take a deep breath before answering.',
        expression: 'worried',
        timestamp: '22:26',
        typingDelayMs: 500,
        choices: [
          { id: 'x19_c2_a', text: 'Open Maya’s message now.', tone: 'honest', next: 'd3_01' },
          { id: 'x19_c2_b', text: 'Read carefully and put pride aside.', tone: 'kind', next: 'd3_01' },
        ],
      },
    ],
  },

  // EP 20: THE GROUP PROJECT
  {
    episodeId: 'ep20_group_project',
    newStartNodeId: 'x20_01',
    estimatedMinutes: 6,
    nodes: [
      { id: 'x20_01', speaker: 'nina', text: 'Quick status check — 110 minutes to final submission. My data appendix is locked and clean.', expression: 'neutral', timestamp: '16:08', typingDelayMs: 480, next: 'x20_02' },
      {
        id: 'x20_02',
        speaker: 'nina',
        text: 'Has anyone actually opened Alex’s section yet?',
        expression: 'worried',
        timestamp: '16:10',
        typingDelayMs: 480,
        choices: [
          { id: 'x20_c1_a', text: 'Let me open the shared link right now and inspect.', tone: 'calm', kind: 'evidence', next: 'x20_03_a' },
          { id: 'x20_c1_b', text: 'Sure, he said it was "almost polished" at noon.', tone: 'funny', kind: 'reply', next: 'x20_03_b' },
        ],
      },
      { id: 'x20_03_a', speaker: 'nina', text: 'Smart instinct. Brace yourself — Elena just opened Slide 7 too.', expression: 'shocked', timestamp: '16:16', typingDelayMs: 480, next: 'x20_04_pre' },
      { id: 'x20_03_b', speaker: 'nina', text: 'In Alex language, "almost polished" usually means an empty Google Doc.', expression: 'amused', timestamp: '16:16', typingDelayMs: 500, next: 'x20_04_pre' },
      {
        id: 'x20_04_pre',
        speaker: 'alex',
        text: '(DM) okay don’t freak out BEFORE i explain about my laptop charger...',
        expression: 'embarrassed',
        timestamp: '16:22',
        typingDelayMs: 460,
        choices: [
          { id: 'x20_c2_a', text: 'Jump into the sprint room — no time for excuses.', tone: 'bold', next: 'd4_01' },
          { id: 'x20_c2_b', text: 'Stay calm and figure out what actually survived the crash.', tone: 'calm', next: 'd4_01' },
        ],
      },
    ],
  },
];
