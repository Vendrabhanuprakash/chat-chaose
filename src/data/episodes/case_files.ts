import type { Episode } from '../../engine/types';

// Original case files: the answer is derived from received artifacts,
// not from a highlighted correct-looking response.
export const CASE_FILE_EPISODES: Episode[] = [
  {
    id: 'ep54_gallery_switch', number: 54, title: 'The Midnight Gallery', category: 'mystery',
    tagline: 'The gallery’s prize painting vanished. Three receipts tell three different stories.',
    previewText: 'Nina: Someone replaced the painting with a picture of a pigeon.',
    previewTime: '21:43', unreadCount: 2, isGroup: true, participants: ['nina','alex','victor','juno'],
    primaryCharacter: 'nina', estimatedMinutes: 6, mood: 'noir', collectionId: 'vip_secrets',
    startNodeId: 'g01',
    endings: [
      { id:'gallery_solved', title:'Frame by Frame', subtitle:'The timestamp gave it away', summary:'You matched the gallery inventory with the courier manifest and followed the duplicate label to the conservation room. The original painting returned safely, without blaming an innocent friend.', speaker:'nina', expression:'happy', rarity:'rare', accentColor:'#1D6F63', quote:'Three receipts. One boring explanation. Excellent detective work.', achievementId:'detective' },
      { id:'gallery_pigeon', title:'The Pigeon Era', subtitle:'A very unexpected exhibit', summary:'You suggested leaving the pigeon print up until the curator returned. Visitors loved it, and the gallery sold a limited run of prints before the original painting was recovered.', speaker:'juno', expression:'amused', rarity:'chaos', accentColor:'#E85D2A', quote:'Art is subjective. The pigeon has an agent now.' },
      { id:'gallery_patient', title:'The Quiet Resolution', subtitle:'No rush to accuse anyone', summary:'You let the gallery’s staff reconcile the inventory. The painting was safe and the exhibition reopened the following day.', speaker:'victor', expression:'happy', rarity:'common', accentColor:'#48527A', quote:'A delayed opening is better than a false accusation.' },
      { id:'gallery_false_alarm', title:'The Wrong Frame', subtitle:'A lesson in checking sources', summary:'You followed the wrong clue. Nina spotted the mistake before anyone was blamed publicly, and the staff eventually solved the mix-up.', speaker:'nina', expression:'confused', rarity:'common', accentColor:'#9A6330', quote:'A theory is not evidence. We can do better next time.' }
    ],
    nodes: [
      { id:'g01', speaker:'nina', text:'Emergency. The feature painting is gone. There is a framed pigeon where it used to be.', next:'g02', sfx:'suspense' },
      { id:'g02', speaker:'alex', text:'In my defense, the pigeon is wearing a tiny velvet hat. But I did not put it there.', next:'g03' },
      { id:'g03', speaker:'victor', text:'Everyone pause. No accusations in this group. The courier and conservation staff were both here tonight.', checkpointLabel:'First report', choices:[
        {id:'g_c1_records', text:'Ask Nina for the inventory and courier records.', next:'g04', kind:'evidence', tone:'calm'},
        {id:'g_c1_fun', text:'Ask Juno whether the pigeon is part of a performance.', next:'g05', tone:'funny'},
        {id:'g_c1_safe', text:'Wait for the official staff investigation.', next:'g15', tone:'calm'}]},
      {id:'g04', speaker:'nina', text:'Sending both records. Read the object IDs and the times, not just the names.', next:'g06'},
      {id:'g05', speaker:'juno', text:'Not my performance! But the replacement is from the gift shop. Look at the inventory label.', next:'g06'},
      {id:'g06', speaker:'nina', type:'evidence', text:'Gallery opening inventory', evidence:{title:'Inventory · signed 18:05', source:'Gallery register', detail:'Painting: Blue Orchard / object G-27 / destination: main wall. Pigeon print: shop stock / object S-27 / destination: gift shop.'}, next:'g07'},
      {id:'g07', speaker:'victor', type:'evidence', text:'Courier manifest', evidence:{title:'Courier manifest · 18:40', source:'Delivery record', detail:'S-27 was delivered to the main wall by mistake. G-27 was taken to the conservation room for a scheduled frame inspection. Both labels ended in 27.'}, next:'g08'},
      {id:'g08', speaker:'alex', type:'voice', text:'A voice note from Alex', voice:{durationSec:5, transcript:'I left before the courier arrived. The gallery clock above the desk was running ten minutes fast.', mood:'frantic'}, next:'g09'},
      {id:'g09', speaker:'nina', text:'What does the evidence actually say? You can review the case file before answering.', checkpointLabel:'Compare the records', hintText:'Compare the full object IDs in the inventory and manifest.', choices:[
        {id:'g_c2_correct', text:'G-27 is in the conservation room. S-27 was placed on the main wall.', next:'g10', kind:'contradiction', tone:'calm', setFlags:['gallery_correct']},
        {id:'g_c2_wrong', text:'Alex moved the painting because the clock was fast.', next:'g11', kind:'evidence', tone:'bold'},
        {id:'g_c2_fun', text:'The pigeon has clearly staged a solo exhibition.', next:'g12', tone:'funny'}]},
      {id:'g10', speaker:'victor', text:'Confirmed. The conservation room has the painting. The shared label suffix misled a new staff member.', next:'g13'},
      {id:'g11', speaker:'nina', text:'The clock note does not connect Alex to G-27. The manifest records the room directly.', next:'g14'},
      {id:'g12', speaker:'juno', text:'A visitor just asked if the pigeon print is available. We can sell it without pretending it is the original.', next:'g13'},
      {id:'g13', speaker:'victor', text:'The staff want to know how to announce the change. What would you do?', checkpointLabel:'The gallery announcement', choices:[
        {id:'g_c3_truth', text:'Explain the honest inventory mistake and restore the painting.', next:'g16', tone:'honest', condition:{flag:'gallery_correct'}},
        {id:'g_c3_print', text:'Make the pigeon an optional gift-shop print and restore the original.', next:'g17', tone:'funny'},
        {id:'g_c3_wait', text:'Let staff handle the reopening privately.', next:'g15', tone:'calm'}]},
      {id:'g14', speaker:'alex', text:'Thank you for checking before announcing anything. Let the curator verify the register.', endingId:'gallery_false_alarm'},
      {id:'g15', speaker:'victor', text:'The painting is safe. We will reopen after the inventory check. Thanks for keeping this calm.', endingId:'gallery_patient'},
      {id:'g16', speaker:'nina', text:'Case closed. The gallery credit goes to the whole staff, and your detective notebook is officially terrifying.', endingId:'gallery_solved', setGlobalFlags:['gallery_verified'], unlockAchievement:'detective', sfx:'achievement'},
      {id:'g17', speaker:'juno', text:'Someone bought three pigeon prints. One for their office, one for their mother, one for their enemy. Incredible.', endingId:'gallery_pigeon', sfx:'comedy'}
    ]
  },
  {
    id:'ep55_cake_calendar', number:55, title:'Cake Council', category:'group_chaos',
    tagline:'Three birthday cakes, two dates, one office fridge. Can you stop the party disaster?',
    previewText:'Ryan: Why are there THREE cakes in the fridge?!', previewTime:'13:02', unreadCount:3, isGroup:true,
    participants:['ryan','maya','cam','elena'], primaryCharacter:'ryan', estimatedMinutes:4, mood:'bright', collectionId:'social_chaos',
    startNodeId:'k01',
    endings:[
      {id:'cake_solved', title:'Calendar Conqueror', subtitle:'Every cake found a home', summary:'You matched the order slips to the dates, sorted the cakes in time and saved both celebrations.', speaker:'maya', expression:'happy', rarity:'rare', accentColor:'#1D6F63', quote:'The spreadsheet has done something good for society.'},
      {id:'cake_party', title:'The Three-Cake Festival', subtitle:'The office had a very good afternoon', summary:'The team confirmed the orders with the bakery, then shared the spare cake rather than letting it go to waste.', speaker:'ryan', expression:'amused', rarity:'chaos', accentColor:'#E85D2A', quote:'I did not plan this festival. I will absolutely attend it again.'},
      {id:'cake_quiet', title:'Bakery Support Hero', subtitle:'Asked the right people', summary:'You called the bakery support desk and let the team sort the deliveries with the order numbers.', speaker:'elena', expression:'happy', rarity:'common', accentColor:'#48527A', quote:'Sometimes the smartest reply is asking for help.'}
    ],
    nodes:[
      {id:'k01', speaker:'ryan', text:'There are THREE cakes in the fridge. One says HAPPY BIRTHDAY BOB. We do not have a Bob.', next:'k02', sfx:'comedy'},
      {id:'k02', speaker:'maya', text:'Do not eat the evidence. Elena’s party is today. Cam’s team event is tomorrow.', next:'k03'},
      {id:'k03', speaker:'cam', text:'I have a calendar invite and the order slips. Someone has mixed up our dates.', checkpointLabel:'Cake emergency', choices:[
        {id:'k_c1_help', text:'Send the order slips. We can figure this out.', next:'k04', kind:'evidence', tone:'honest'},
        {id:'k_c1_joke', text:'I volunteer as chief cake inspector.', next:'k05', tone:'funny'},
        {id:'k_c1_call', text:'Let’s ask the bakery to check the deliveries.', next:'k12', tone:'calm'}]},
      {id:'k04', speaker:'cam', text:'Good. The labels are all different, even though the boxes look the same.', next:'k06'},
      {id:'k05', speaker:'maya', text:'Your inspection license is suspended until you read these receipts.', next:'k06'},
      {id:'k06', speaker:'cam', type:'evidence', text:'Two confirmed orders', evidence:{title:'Calendar and paid orders', source:'Cam’s calendar', detail:'Today, Elena’s birthday: lemon cake #184. Tomorrow, team celebration: chocolate cake #190.'}, next:'k07'},
      {id:'k07', speaker:'ryan', type:'evidence', text:'Fridge labels', evidence:{title:'Three boxes', source:'Ryan’s label check', detail:'Lemon #184 / chocolate #190 / vanilla #181 marked “Bob — reception desk”.'}, next:'k08'},
      {id:'k08', speaker:'elena', text:'Which box should we bring to the meeting room right now? You can check the case file.', checkpointLabel:'Read the labels', hintText:'The calendar says Elena’s birthday is today, and her cake order number is #184.', choices:[
        {id:'k_c2_lemon', text:'Lemon #184 — Elena’s cake.', next:'k09', kind:'evidence', tone:'calm', setFlags:['cake_matched']},
        {id:'k_c2_choc', text:'Chocolate #190 — everyone loves chocolate.', next:'k10', tone:'funny'},
        {id:'k_c2_bob', text:'Vanilla #181 — Bob is now our honorary coworker.', next:'k10', tone:'funny'}]},
      {id:'k09', speaker:'maya', text:'Correct. The chocolate can stay chilled until tomorrow, and reception gets Bob’s cake.', next:'k11'},
      {id:'k10', speaker:'ryan', text:'Wrong event! No worries, nothing has been cut yet. Reception says Bob actually works downstairs.', next:'k11'},
      {id:'k11', speaker:'cam', text:'The bakery confirmed that the handwritten labels were mixed up. What now?', checkpointLabel:'Party plan', choices:[
        {id:'k_c3_sort', text:'Deliver the correct boxes to the right teams.', next:'k13', tone:'honest', condition:{flag:'cake_matched'}},
        {id:'k_c3_share', text:'Ask if the bakery has a spare cake to share after the deliveries.', next:'k14', tone:'kind'},
        {id:'k_c3_call', text:'Have the bakery and reception coordinate everything.', next:'k12', tone:'calm'}]},
      {id:'k12', speaker:'elena', text:'Sorted! The bakery checked the order IDs. You have officially prevented a dessert-related incident.', endingId:'cake_quiet'},
      {id:'k13', speaker:'maya', text:'Elena has lemon, tomorrow has chocolate, Bob has vanilla. I am framing this calendar.', endingId:'cake_solved', setGlobalFlags:['cake_calendar_solved'], sfx:'achievement'},
      {id:'k14', speaker:'ryan', text:'The bakery sent a spare mini cake as an apology. Everyone shared it after lunch. Bob sent a thank-you note.', endingId:'cake_party', sfx:'comedy'}
    ]
  }
];