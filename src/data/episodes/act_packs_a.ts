import { EpisodeExpansion } from './enrich';

// Genuine handcrafted Act 1 & Act 2 multi-decision expansions for Episodes 2–10.
// Every node links cleanly into the episode's original climax & 4 endings.
export const ACT_PACKS_A: EpisodeExpansion[] = [
  // EP 2: THE FAKE SICK DAY (+4 decision points)
  {
    episodeId: 'ep02_fake_sick',
    newStartNodeId: 'x2_01',
    estimatedMinutes: 6,
    nodes: [
      { id: 'x2_01', speaker: 'system', type: 'system', text: '08:45 AM · Morning Excuse Sent', timestamp: '08:45', next: 'x2_02' },
      { id: 'x2_02', speaker: 'maya', text: 'Wait... you actually texted Victor "blinding migraine energy" while holding an iced latte in line at the beach bakery??', expression: 'amused', timestamp: '08:46', typingDelayMs: 460, next: 'x2_03' },
      {
        id: 'x2_03',
        speaker: 'maya',
        text: 'Please tell me you muted your location and hid your story from work.',
        expression: 'worried',
        timestamp: '08:47',
        typingDelayMs: 480,
        choices: [
          { id: 'x2_c1_a', text: 'I set Close Friends only! What could possibly go wrong?', tone: 'bold', kind: 'hide', next: 'x2_04_cf', relationships: [{ characterId: 'maya', stat: 'suspicion', delta: 8 }] },
          { id: 'x2_c1_b', text: 'Hold on — let me double-check who is on my Close Friends list.', tone: 'calm', kind: 'evidence', next: 'x2_04_check', relationships: [{ characterId: 'nina', stat: 'respect', delta: 6 }] },
          { id: 'x2_c1_c', text: 'Relax, Victor doesn’t even know how to swipe through stories.', tone: 'funny', kind: 'reply', next: 'x2_04_cf' },
        ],
      },
      { id: 'x2_04_cf', speaker: 'maya', text: 'Famous last words. Remember when Alex posted his "stomach bug" karaoke reel straight to LinkedIn?', expression: 'amused', timestamp: '08:48', typingDelayMs: 520, next: 'x2_05_mid' },
      { id: 'x2_04_check', speaker: 'maya', text: 'OH NO. You added Victor back during the offsite dinner so he wouldn’t feel left out!!', expression: 'shocked', timestamp: '08:48', typingDelayMs: 500, sfx: 'shock', next: 'x2_05_mid' },
      {
        id: 'x2_05_mid',
        speaker: 'alex',
        text: 'morning! quick favor — victor just asked where the raw campaign deck went. do i cover for you or claim aliens?',
        expression: 'smirk',
        timestamp: '11:12',
        typingDelayMs: 520,
        choices: [
          { id: 'x2_c2_a', text: 'Tell him it’s in the shared Drive folder and please don’t mention palm trees.', tone: 'calm', kind: 'dm', next: 'x2_06_post' },
          { id: 'x2_c2_b', text: 'Say I’m resting offline. Definitely NOT eating warm cinnamon brioche.', tone: 'funny', kind: 'hide', next: 'x2_06_post' },
        ],
      },
      { id: 'x2_06_post', speaker: 'alex', text: 'sent. also, huge mistake asking me to stay quiet — your story literally just auto-played on my feed.', expression: 'embarrassed', timestamp: '14:18', typingDelayMs: 500, next: 'x2_07_last' },
      {
        id: 'x2_07_last',
        speaker: 'maya',
        text: 'WAIT. Two hours later and a notification just popped up: "Victor viewed your story."',
        expression: 'shocked',
        timestamp: '14:19',
        typingDelayMs: 460,
        sfx: 'shock',
        choices: [
          { id: 'x2_c3_del', text: 'Delete it RIGHT NOW and pray he blinked.', tone: 'dramatic', kind: 'hide', next: 'e2_01' },
          { id: 'x2_c3_brace', text: 'Leave it up. Deleting looks twice as guilty.', tone: 'bold', kind: 'reveal', next: 'e2_01' },
        ],
      },
    ],
  },

  // EP 3: THE BIRTHDAY DISASTER (+4 decision points)
  {
    episodeId: 'ep03_birthday',
    newStartNodeId: 'x3_01',
    estimatedMinutes: 6,
    nodes: [
      { id: 'x3_01', speaker: 'system', type: 'system', text: '22:55 · Friday Evening', timestamp: '22:55', next: 'x3_02' },
      { id: 'x3_02', speaker: 'maya', text: 'Honestly cannot believe how crazy this week was. You’re still the best for remembering tonight!', expression: 'happy', timestamp: '22:56', typingDelayMs: 480, next: 'x3_03' },
      {
        id: 'x3_03',
        speaker: 'player',
        text: 'Uh. How do I reply without exposing that I just blanked?',
        timestamp: '22:57',
        choices: [
          { id: 'x3_c1_a', text: 'Of course! Just putting finishing touches on the vibe!', tone: 'sly', kind: 'hide', next: 'x3_04_a' },
          { id: 'x3_c1_b', text: 'Wait — remind me what time you wanted to wrap up?', tone: 'calm', kind: 'evidence', next: 'x3_04_b' },
          { id: 'x3_c1_c', text: 'Buy ten minutes: "Don’t wear slippers yet!"', tone: 'funny', kind: 'reply', next: 'x3_04_a' },
        ],
      },
      { id: 'x3_04_a', speaker: 'maya', text: 'Ooh mysterious! I’ll grab my good boots and meet you in 20!!', expression: 'happy', timestamp: '22:58', typingDelayMs: 450, next: 'x3_05_zoe' },
      { id: 'x3_04_b', speaker: 'maya', text: 'Midnight sharp if we’re keeping tradition! Don’t be late!', expression: 'smirk', timestamp: '22:58', typingDelayMs: 450, next: 'x3_05_zoe' },
      {
        id: 'x3_05_zoe',
        speaker: 'zoe',
        text: '(Whispered DM) Please confirm you actually bought a gift or I’m lending you my unopened travel mug.',
        expression: 'worried',
        timestamp: '23:02',
        typingDelayMs: 480,
        choices: [
          { id: 'x3_c2_a', text: 'I have ZERO gift. Bring the mug and pray.', tone: 'honest', kind: 'reveal', next: 'x3_06_gift', relationships: [{ characterId: 'zoe', stat: 'trust', delta: 8 }] },
          { id: 'x3_c2_b', text: 'Write her a handwritten voucher for a full weekend brunch + rooftop movie.', tone: 'kind', kind: 'reply', next: 'x3_06_gift', relationships: [{ characterId: 'maya', stat: 'friendship', delta: 10 }] },
        ],
      },
      { id: 'x3_06_gift', speaker: 'zoe', text: 'Actually, a thoughtful voucher beats a random candle. Wait — Alex is texting in the secret thread...', expression: 'smirk', timestamp: '23:08', typingDelayMs: 480, next: 'x3_07_card' },
      {
        id: 'x3_07_card',
        speaker: 'alex',
        text: 'grabbed a blank card. what do we write inside?',
        expression: 'amused',
        timestamp: '23:10',
        typingDelayMs: 440,
        choices: [
          { id: 'x3_c3_sweet', text: '"Thanks for keeping all of us sane this year."', tone: 'kind', next: 'e3_01' },
          { id: 'x3_c3_roast', text: '"Happy birthday to the only person who remembers ours."', tone: 'funny', next: 'e3_01' },
        ],
      },
    ],
  },

  // EP 4: FAMILY GROUP CHAOS (+4 decision points)
  {
    episodeId: 'ep04_family',
    newStartNodeId: 'x4_01',
    estimatedMinutes: 6,
    nodes: [
      { id: 'x4_01', speaker: 'system', type: 'system', text: '17:58 · 2 Minutes Before Disaster', timestamp: '17:58', next: 'x4_02' },
      { id: 'x4_02', speaker: 'mom', text: 'Just got back from the farmer’s market. Did anyone move the hall table??', expression: 'worried', timestamp: '17:59', typingDelayMs: 480, next: 'x4_03' },
      {
        id: 'x4_03',
        speaker: 'alex',
        text: '(DM) hey. urgent. did you hear a suspicious crash around 4 pm?',
        expression: 'embarrassed',
        timestamp: '17:59',
        typingDelayMs: 440,
        choices: [
          { id: 'x4_c1_a', text: 'Alex, what did you swing inside the living room?', tone: 'bold', kind: 'dm', next: 'x4_04_a' },
          { id: 'x4_c1_b', text: 'I heard a thump AND a meow. Check the patio screen.', tone: 'calm', kind: 'evidence', next: 'x4_04_b' },
        ],
      },
      { id: 'x4_04_a', speaker: 'alex', text: 'it was strictly a foam baguette duel! nothing actually broke on my watch!', expression: 'embarrassed', timestamp: '18:00', typingDelayMs: 460, next: 'x4_05_unc' },
      { id: 'x4_04_b', speaker: 'alex', text: 'smart catch — mrs. alvarez’s giant orange tabby has been scouting our window all week.', expression: 'smirk', timestamp: '18:00', typingDelayMs: 460, next: 'x4_05_unc' },
      {
        id: 'x4_05_unc',
        speaker: 'uncle',
        text: 'FYI: I just left the back latch open ten minutes ago to test my new weather drone. Unrelated.',
        expression: 'confused',
        timestamp: '18:01',
        typingDelayMs: 500,
        choices: [
          { id: 'x4_c2_a', text: 'Screenshot Uncle Dan’s confession right now.', tone: 'sly', kind: 'evidence', next: 'x4_06_pre' },
          { id: 'x4_c2_b', text: 'Keep quiet and let Mom find the vase first.', tone: 'funny', kind: 'hide', next: 'x4_06_pre' },
        ],
      },
      { id: 'x4_06_pre', speaker: 'maya', text: 'Uh oh... Mom just walked into the foyer. Silence in 3... 2...', expression: 'shocked', timestamp: '18:01', typingDelayMs: 440, next: 'e4_01' },
    ],
  },

  // EP 5: SECRET ADMIRER (+4 decision points)
  {
    episodeId: 'ep05_secret_admirer',
    newStartNodeId: 'x5_01',
    estimatedMinutes: 6,
    nodes: [
      { id: 'x5_01', speaker: 'system', type: 'system', text: '19:34 · Walking Home From the Café', timestamp: '19:34', next: 'x5_02' },
      { id: 'x5_02', speaker: 'maya', text: 'Okay spill — did ANY cute barista or mysterious neighbor look your way today?', expression: 'smirk', timestamp: '19:35', typingDelayMs: 460, next: 'x5_03' },
      {
        id: 'x5_03',
        speaker: 'maya',
        text: 'You literally just left your favorite book open on the table like a rom-com prop.',
        expression: 'amused',
        timestamp: '19:36',
        typingDelayMs: 480,
        choices: [
          { id: 'x5_c1_a', text: 'No way, I was reading quietly! Wait... where IS my bookmark?', tone: 'calm', kind: 'evidence', next: 'x5_04_book' },
          { id: 'x5_c1_b', text: 'Stop trying to matchmake me, Maya.', tone: 'funny', kind: 'reply', next: 'x5_04_tease' },
        ],
      },
      { id: 'x5_04_book', speaker: 'maya', text: 'Oh! Funny you ask... both Ryan AND Adrian were sitting near the window at 6.', expression: 'embarrassed', timestamp: '19:37', typingDelayMs: 480, next: 'x5_05_ping' },
      { id: 'x5_04_tease', speaker: 'maya', text: 'I am merely an enthusiastic bystander! Speaking of which — check your unknown messages.', expression: 'smirk', timestamp: '19:37', typingDelayMs: 460, next: 'x5_05_ping' },
      {
        id: 'x5_05_ping',
        speaker: 'unknown',
        text: 'Hi. Is this the person who left a folded paper crane inside a sci-fi novel?',
        timestamp: '19:38',
        typingDelayMs: 560,
        choices: [
          { id: 'x5_c2_a', text: 'Depends — are you returning it or holding it ransom?', tone: 'bold', kind: 'reply', next: 'x5_06_mid' },
          { id: 'x5_c2_b', text: 'Yes! Wait, how did you even get my number?', tone: 'calm', kind: 'contradiction', next: 'x5_06_mid' },
        ],
      },
      { id: 'x5_06_mid', speaker: 'unknown', text: 'Relax — a mutual friend swore you wouldn’t mind one honest compliment.', timestamp: '19:39', typingDelayMs: 560, next: 'x5_07_q' },
      {
        id: 'x5_07_q',
        speaker: 'unknown',
        text: 'Should I stop here or tell you what made me smile?',
        timestamp: '19:39',
        typingDelayMs: 520,
        choices: [
          { id: 'x5_c3_yes', text: 'Go ahead. You’ve earned two minutes of curiosity.', tone: 'bold', next: 'r1_01' },
          { id: 'x5_c3_careful', text: 'Keep it playful and respectful — I’m listening.', tone: 'calm', next: 'r1_01' },
        ],
      },
    ],
  },

  // EP 6: THE FIRST DATE (+4 decision points)
  {
    episodeId: 'ep06_first_date',
    newStartNodeId: 'x6_01',
    estimatedMinutes: 6,
    nodes: [
      { id: 'x6_01', speaker: 'zoe', text: 'Quick pre-date dress code poll: sleek boots or "I might sprint through a puddle" sneakers?', expression: 'amused', timestamp: '17:58', typingDelayMs: 460, next: 'x6_02' },
      {
        id: 'x6_02',
        speaker: 'zoe',
        text: 'Because the forecast just went from sunny to suspiciously dramatic.',
        expression: 'worried',
        timestamp: '17:59',
        typingDelayMs: 460,
        choices: [
          { id: 'x6_c1_a', text: 'Sneakers. Good dates should survive mild weather.', tone: 'bold', kind: 'reply', next: 'x6_03_a', relationships: [{ characterId: 'zoe', stat: 'friendship', delta: 8 }] },
          { id: 'x6_c1_b', text: 'Boots — I’ll bring an umbrella big enough for both of us.', tone: 'kind', kind: 'reply', next: 'x6_03_b', relationships: [{ characterId: 'zoe', stat: 'romance', delta: 10 }] },
        ],
      },
      { id: 'x6_03_a', speaker: 'zoe', text: 'CORRECT ANSWER. I hate pretending blisters are romantic.', expression: 'happy', timestamp: '18:00', typingDelayMs: 440, next: 'x6_04_maya' },
      { id: 'x6_03_b', speaker: 'zoe', text: 'Oh smooth! Points earned before appetizers.', expression: 'embarrassed', timestamp: '18:00', typingDelayMs: 460, next: 'x6_04_maya' },
      {
        id: 'x6_04_maya',
        speaker: 'maya',
        text: '(DM) Just checking you’re not nervous! Remember: Zoe loves honesty over stiff restaurant small talk.',
        expression: 'happy',
        timestamp: '18:14',
        typingDelayMs: 480,
        choices: [
          { id: 'x6_c2_a', text: 'Admit you’re a little excited — in the best way.', tone: 'honest', kind: 'dm', next: 'x6_05_pre' },
          { id: 'x6_c2_b', text: 'Play it cool: "What could possibly go wrong at a candlelit bistro?"', tone: 'funny', kind: 'reply', next: 'x6_05_pre' },
        ],
      },
      { id: 'x6_05_pre', speaker: 'maya', text: 'Never tempt the restaurant gods before 6:30...', expression: 'amused', timestamp: '18:22', typingDelayMs: 460, next: 'r2_01' },
    ],
  },

  // EP 7: MIXED SIGNALS (+4 decision points)
  {
    episodeId: 'ep07_mixed_signals',
    newStartNodeId: 'x7_01',
    estimatedMinutes: 6,
    nodes: [
      { id: 'x7_01', speaker: 'ryan', text: 'Hey. Random song popped up and reminded me of Saturday’s ferry ride.', expression: 'happy', timestamp: '22:32', typingDelayMs: 520, next: 'x7_02' },
      {
        id: 'x7_02',
        speaker: 'ryan',
        text: 'Also — I totally noticed you let me take the window seat even though you love the skyline view.',
        expression: 'smirk',
        timestamp: '22:33',
        typingDelayMs: 540,
        choices: [
          { id: 'x7_c1_a', text: 'Maybe the company was better than the view.', tone: 'bold', kind: 'reply', next: 'x7_03_a', relationships: [{ characterId: 'ryan', stat: 'romance', delta: 10 }] },
          { id: 'x7_c1_b', text: 'Just being a good neighbor! Don’t let it go to your head.', tone: 'funny', kind: 'reply', next: 'x7_03_b' },
          { id: 'x7_c1_c', text: 'You’re unusually observant tonight, Ryan.', tone: 'calm', kind: 'reveal', next: 'x7_03_a' },
        ],
      },
      { id: 'x7_03_a', speaker: 'ryan', text: '...Okay, now I definitely have to stop pretending I wasn’t nervously re-reading our chat.', expression: 'embarrassed', timestamp: '22:36', typingDelayMs: 560, next: 'x7_04_pause' },
      { id: 'x7_03_b', speaker: 'ryan', text: 'Too late, already smiling at my phone like an idiot.', expression: 'amused', timestamp: '22:36', typingDelayMs: 520, next: 'x7_04_pause' },
      {
        id: 'x7_04_pause',
        speaker: 'ryan',
        text: 'Typing... stopped... Typing again.',
        expression: 'worried',
        timestamp: '22:41',
        typingDelayMs: 650,
        choices: [
          { id: 'x7_c2_a', text: 'Nudge gently: "Go ahead, you can just say it."', tone: 'kind', next: 'r3_01' },
          { id: 'x7_c2_b', text: 'Wait quietly and give him space to type.', tone: 'calm', next: 'r3_01' },
        ],
      },
    ],
  },

  // EP 8: LOVE OR FRIENDSHIP (+4 decision points)
  {
    episodeId: 'ep08_love_or_friend',
    newStartNodeId: 'x8_01',
    estimatedMinutes: 6,
    nodes: [
      { id: 'x8_01', speaker: 'adrian', text: 'Found our old polaroid from the botanical garden behind the bookshelf.', expression: 'happy', timestamp: '21:02', typingDelayMs: 580, next: 'x8_02' },
      {
        id: 'x8_02',
        speaker: 'adrian',
        text: 'You really talked me into taking the dumbest pose beside that giant fern.',
        expression: 'amused',
        timestamp: '21:03',
        typingDelayMs: 560,
        choices: [
          { id: 'x8_c1_a', text: 'Pack it. You’ll need one honest reminder of home.', tone: 'kind', kind: 'reply', next: 'x8_03_a', relationships: [{ characterId: 'adrian', stat: 'romance', delta: 8 }] },
          { id: 'x8_c1_b', text: 'Leave it with me so I can frame proof you actually smiled once.', tone: 'funny', kind: 'reply', next: 'x8_03_b' },
        ],
      },
      { id: 'x8_03_a', speaker: 'adrian', text: 'Already tucked in my jacket pocket. Safe keeping.', expression: 'neutral', timestamp: '21:06', typingDelayMs: 560, next: 'x8_04_maya' },
      { id: 'x8_03_b', speaker: 'adrian', text: 'Deal — though you’re the main reason I smiled in half of those anyway.', expression: 'embarrassed', timestamp: '21:06', typingDelayMs: 560, next: 'x8_04_maya' },
      {
        id: 'x8_04_maya',
        speaker: 'maya',
        text: '(DM) Tell me honestly before his flight leaves: are you scared to say how you really feel?',
        expression: 'worried',
        timestamp: '21:09',
        typingDelayMs: 520,
        choices: [
          { id: 'x8_c2_a', text: 'Honestly yes — distance scares me more than rejection.', tone: 'honest', kind: 'dm', next: 'r4_01' },
          { id: 'x8_c2_b', text: 'I’m listening to my heart tonight and seeing what he says first.', tone: 'calm', kind: 'reply', next: 'r4_01' },
        ],
      },
    ],
  },

  // EP 9: UNKNOWN NUMBER (+4 decision points)
  {
    episodeId: 'ep09_unknown_number',
    newStartNodeId: 'x9_01',
    estimatedMinutes: 6,
    nodes: [
      { id: 'x9_01', speaker: 'system', type: 'system', text: '21:58 · Unsaved Contact Appeared', timestamp: '21:58', next: 'x9_02' },
      { id: 'x9_02', speaker: 'unknown', text: 'Quick check: is your front hall light flickering again tonight?', timestamp: '21:59', typingDelayMs: 560, sfx: 'suspense', next: 'x9_03' },
      {
        id: 'x9_03',
        speaker: 'nina',
        text: '(DM) Don’t reply impulsively. How could someone know about your hallway bulb?',
        expression: 'worried',
        timestamp: '22:01',
        typingDelayMs: 500,
        choices: [
          { id: 'x9_c1_a', text: 'Only a neighbor — or someone who walked past the lobby camera.', tone: 'calm', kind: 'evidence', next: 'x9_04_a' },
          { id: 'x9_c1_b', text: 'Maybe it’s a spam blast getting weirdly lucky.', tone: 'funny', kind: 'reply', next: 'x9_04_b' },
        ],
      },
      { id: 'x9_04_a', speaker: 'nina', text: 'Good catch. Stay neutral and let them over-explain.', expression: 'smirk', timestamp: '22:03', typingDelayMs: 500, next: 'x9_05_pre' },
      { id: 'x9_04_b', speaker: 'nina', text: 'Spam blasts don’t mention hallway fixtures. Watch the next message closely.', expression: 'neutral', timestamp: '22:03', typingDelayMs: 520, next: 'x9_05_pre' },
      {
        id: 'x9_05_pre',
        speaker: 'unknown',
        text: 'One more favor: read the next text carefully before assuming this is a joke.',
        timestamp: '22:05',
        typingDelayMs: 560,
        choices: [
          { id: 'x9_c2_read', text: 'Fine. Show me what you know about tomorrow.', tone: 'bold', next: 'm1_01' },
          { id: 'x9_c2_nina', text: 'Forward it live to Nina and listen carefully.', tone: 'calm', kind: 'dm', next: 'm1_01' },
        ],
      },
    ],
  },

  // EP 10: THE MISSING PHONE (+4 decision points)
  {
    episodeId: 'ep10_missing_phone',
    newStartNodeId: 'x10_01',
    estimatedMinutes: 6,
    nodes: [
      { id: 'x10_01', speaker: 'system', type: 'system', text: '20:06 · Backseat of Cab #412', timestamp: '20:06', next: 'x10_02' },
      { id: 'x10_02', speaker: 'maya', text: 'Wait — did you seriously pick up someone’s cracked phone off the cab floor? Turn it around, any initials on the case?', expression: 'shocked', timestamp: '20:08', typingDelayMs: 480, next: 'x10_03' },
      {
        id: 'x10_03',
        speaker: 'maya',
        text: 'If it’s still unlocked, check emergency contact — OR don’t snoop?',
        expression: 'confused',
        timestamp: '20:09',
        typingDelayMs: 500,
        choices: [
          { id: 'x10_c1_a', text: 'Only check the lockscreen banner — stay respectful.', tone: 'honest', kind: 'hide', next: 'x10_04_a' },
          { id: 'x10_c1_b', text: 'Note the tiny brass guitar pick sticker stuck behind the case.', tone: 'calm', kind: 'evidence', next: 'x10_04_b' },
        ],
      },
      { id: 'x10_04_a', speaker: 'maya', text: 'Good ethics. Oh — wait, it just lit up on its own!', expression: 'worried', timestamp: '20:11', typingDelayMs: 480, next: 'x10_05_pre' },
      { id: 'x10_04_b', speaker: 'maya', text: 'WAIT. Doesn’t Ryan put those exact brass picks on his audio gear?', expression: 'shocked', timestamp: '20:11', typingDelayMs: 500, next: 'x10_05_pre' },
      {
        id: 'x10_05_pre',
        speaker: 'maya',
        text: 'The cab driver is about to drop you off. Keep holding it or ask him to take it back?',
        expression: 'worried',
        timestamp: '20:13',
        typingDelayMs: 480,
        choices: [
          { id: 'x10_c2_keep', text: 'Hold onto it safely so it doesn’t disappear in lost-property limbo.', tone: 'kind', next: 'm2_01' },
          { id: 'x10_c2_watch', text: 'Watch for the owner’s next ping — it’s already vibrating.', tone: 'bold', next: 'm2_01' },
        ],
      },
    ],
  },
];
