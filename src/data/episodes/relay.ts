import type { Episode } from '../../engine/types';

export const RELAY_EPISODE: Episode = {
  id:'ep56_midnight_relay', number:56, title:'The Midnight Relay', category:'mystery', mood:'noir',
  tagline:'A missing exhibition announcement sends the gallery team into a race against a very confused schedule.',
  previewText:'Nina: The gallery announcement disappeared from the shared calendar.',
  previewTime:'22:12', unreadCount:3, isGroup:true, participants:['nina','victor','juno','alex'],
  primaryCharacter:'nina', estimatedMinutes:6, collectionId:'vip_secrets', startNodeId:'r00',
  memoryHint:'A follow-up to The Midnight Gallery. The team may remember your previous investigation.',
  endings:[
    {id:'relay_clear',title:'The Full Picture',subtitle:'The sequence explained everything',summary:'You reconstructed the timeline, checked the publishing receipt and helped the gallery recover the announcement. The team fixed their process without publicly blaming anyone.',speaker:'nina',expression:'happy',rarity:'rare',accentColor:'#1D6F63',quote:'The receipts are finally telling the same story.'},
    {id:'relay_backup',title:'A Calm Backup Plan',subtitle:'No need for a dramatic accusation',summary:'You asked the gallery staff to publish a verified replacement and review the scheduling mix-up after opening.',speaker:'victor',expression:'neutral',rarity:'common',accentColor:'#48527A',quote:'A good backup plan can save an evening.'},
    {id:'relay_pigeon',title:'Pigeon Press Conference',subtitle:'The unofficial mascot returns',summary:'Juno turned the gallery’s famous pigeon print into a fictional press conference announcement, with staff approval. Visitors loved the playful reminder and the real schedule stayed accurate.',speaker:'juno',expression:'amused',rarity:'chaos',accentColor:'#E85D2A',quote:'The pigeon would like to thank the academy.'},
    {id:'relay_both',title:'The Record Keeper',subtitle:'Two puzzles. One clean resolution.',summary:'Both records matched perfectly after your reconstruction. The gallery created a better publishing checklist and invited you to help with its next exhibition.',speaker:'nina',expression:'happy',rarity:'secret',accentColor:'#8D4A82',quote:'You remembered the details that nobody else did.',achievementId:'detective'}
  ],
  nodes:[
    {id:'r00',speaker:'system',type:'system',text:'Gallery team · one week later',conditionalNext:[{condition:{globalFlag:'gallery_verified'},next:'r01memory'}],next:'r01'},
    {id:'r01memory',speaker:'nina',text:'After you solved the frame mix-up, I promised to check every label. This time it is an announcement that has gone missing.',memoryTag:'Remembers The Midnight Gallery',next:'r02'},
    {id:'r01',speaker:'nina',text:'We have an opening tomorrow, but the announcement has disappeared from the calendar. Can you help us check the records?',next:'r02'},
    {id:'r02',speaker:'juno',text:'I was told it was published. The pigeon was told nothing. We are both offended.',next:'r03'},
    {id:'r03',speaker:'victor',text:'I have the draft, approval and publication timestamps. They were sent to different channels.',checkpointLabel:'Missing announcement',choices:[
      {id:'r_c1_records',text:'Send the three timestamps. Let us check the sequence.',next:'r04',kind:'evidence',tone:'calm'},
      {id:'r_c1_dm',text:'Ask Alex privately what he remembers from the approval meeting.',next:'r05',kind:'dm',tone:'kind'},
      {id:'r_c1_backup',text:'Ask staff to prepare a verified backup announcement.',next:'r16',tone:'calm'}]},
    {id:'r04',speaker:'victor',text:'Here are the records. The times are from the same day and time zone.',next:'r06'},
    {id:'r05',speaker:'alex',text:'I approved nothing personally. Nina sent me the signed approval and I forwarded it to Victor. Ask for the time stamps.',next:'r06'},
    {id:'r06',speaker:'victor',type:'evidence',text:'Three gallery messages',evidence:{title:'Publishing timeline',source:'Gallery activity log',detail:'17:05 — Draft uploaded. 17:30 — Approval signed. 17:42 — Publication queued.'},next:'r07'},
    {id:'r07',speaker:'nina',text:'Rebuild the sequence from earliest to latest. If you want, inspect the case file first.',checkpointLabel:'Reconstruct the timeline',orderingPuzzle:{title:'Timeline reconstruction',prompt:'Tap all three actions in chronological order.',items:[{id:'publish',label:'Publication queued'},{id:'draft',label:'Draft uploaded'},{id:'approve',label:'Approval signed'}],correctOrder:['draft','approve','publish'],solvedFlag:'relay_ordered',successText:'Timeline verified. You can now challenge the publication claim.'},choices:[
      {id:'r_c2_verified',text:'Approval came before publication. Check the queue receipt.',next:'r08',kind:'contradiction',condition:{flag:'relay_ordered'}},
      {id:'r_c2_ask',text:'Ask Victor to reconcile the timestamps himself.',next:'r09',tone:'honest'},
      {id:'r_c2_backup',text:'Let us prepare the backup instead.',next:'r16',tone:'calm'}]},
    {id:'r08',speaker:'victor',text:'Correct. The publication queue never confirmed delivery! We have a second log from the announcement service.',next:'r10'},
    {id:'r09',speaker:'victor',text:'The sequence checks out. I found another receipt. Let us look at it together.',next:'r10'},
    {id:'r10',speaker:'nina',type:'evidence',text:'Delivery log',evidence:{title:'Delivery receipt',source:'Announcement console',detail:'17:42 — Queue accepted. 17:43 — Preview generated. 17:45 — Delivery rejected: outdated recipient group.'},next:'r11'},
    {id:'r11',speaker:'alex',text:'The announcement was queued, but the old recipient group did not exist anymore. That is a delivery failure, not a missing draft.',next:'r12'},
    {id:'r12',speaker:'nina',text:'Can you put the delivery steps in order too? This proves why the announcement never reached the calendar.',checkpointLabel:'Check the delivery log',orderingPuzzle:{title:'Delivery reconstruction',prompt:'Tap the service events from earliest to latest.',items:[{id:'rejected',label:'Delivery rejected'},{id:'preview',label:'Preview generated'},{id:'queue',label:'Queue accepted'}],correctOrder:['queue','preview','rejected'],solvedFlag:'relay_delivery',successText:'Delivery failure confirmed. You have the complete record.'},choices:[
      {id:'r_c3_confirm',text:'Correct the recipient group and publish the approved draft.',next:'r13',tone:'honest',kind:'evidence',condition:{flag:'relay_delivery'}},
      {id:'r_c3_fun',text:'Ask staff if Juno can make an approved pigeon-themed reminder.',next:'r17',tone:'funny'},
      {id:'r_c3_safe',text:'Use the verified backup and investigate the group later.',next:'r16',tone:'calm'}]},
    {id:'r13',speaker:'victor',text:'The new recipient group is verified. The announcement is published.',conditionalNext:[{condition:{flag:'relay_ordered'},next:'r15'}],next:'r14'},
    {id:'r14',speaker:'nina',text:'We recovered the announcement. Thank you for checking what the receipts actually said.',endingId:'relay_clear',sfx:'achievement'},
    {id:'r15',speaker:'nina',text:'Both reconstructions were exact. I am adding a timeline checklist to the gallery manual. We owe you a thank-you note.',endingId:'relay_both',setGlobalFlags:['relay_completed'],unlockAchievement:'detective',sfx:'achievement'},
    {id:'r16',speaker:'victor',text:'The verified backup is live. We can reconcile the logs with the staff tomorrow without rushing.',endingId:'relay_backup'},
    {id:'r17',speaker:'juno',text:'The staff approved it. Our unofficial pigeon mascot is now reminding everyone that doors open at ten. No fake news, just feathers.',endingId:'relay_pigeon',sfx:'comedy'}
  ]
};
