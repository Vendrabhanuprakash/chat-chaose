import type { Episode } from '../../engine/types';

/** First season of the life journey. Branches retain flags in the active save.
 * Future seasons should read this episode's completed progress, not assume every
 * ending discovered on replay represents the player's current life. */
export const VILLAGE_EPISODE: Episode = {
 id:'ep57_village_roots', number:57, title:'Where It All Began', category:'relationship_drama', mood:'warm',
 tagline:'Grow up in a little village. Find your people, make difficult choices, and decide where your life goes next.',
 previewText:'Mom: Wake up, school starts today. Your whole life is waiting just outside our door.',
 previewTime:'07:10', unreadCount:1, isGroup:true, participants:['v_meera','v_tara','v_yusuf','v_kiran','v_lakshmi','v_ramesh','v_ammaji','v_savitri'],
 primaryCharacter:'v_tara', estimatedMinutes:15, collectionId:'essentials', startNodeId:'v00',
 endings:[
  {id:'v_town_together',title:'Two Tickets to Tomorrow',subtitle:'An unexpected reunion becomes a new beginning',speaker:'v_yusuf',expression:'happy',rarity:'secret',accentColor:'#AD8548',quote:'I thought I had lost you. Turns out our roads were going to cross again.',summary:'Your honest schoolwork and thoughtful friendship gave you a chance to study in town. Yusuf returned with news of the same school. Your family helped you make a plan together; the village remains home.'},
  {id:'v_town',title:'The Road Beyond the Fields',subtitle:'A new chapter awaits',speaker:'v_meera',expression:'happy',rarity:'rare',accentColor:'#39756C',quote:'Go learn. Come home whenever you need us.',summary:'Your school application succeeded, and your family arranged a safe place to stay. You will leave the village for further study, carrying the memories and friendships you chose to nurture.'},
  {id:'v_local',title:'Roots That Grow',subtitle:'You chose a different path, not a smaller dream',speaker:'v_lakshmi',expression:'happy',rarity:'common',accentColor:'#7A8A51',quote:'Learning does not have a single address.',summary:'You enrolled in the nearby school and kept building your skills. Helping at home need not end your education. Your teacher promised to help with another application when you are ready.'},
  {id:'v_repair',title:'A Second Chance',subtitle:'Owning your mistakes changes the next chapter',speaker:'v_kiran',expression:'neutral',rarity:'rare',accentColor:'#8F7568',quote:'We cannot erase what happened. But we can start again.',summary:'You admitted what happened at the fair and completed a fresh project. Some friendships need time. You chose to rebuild trust and continue studying locally before applying again.'},
  {id:'v_unfinished',title:'The Unfinished Notebook',subtitle:'Some lessons take longer',speaker:'v_tara',expression:'neutral',rarity:'common',accentColor:'#8A806D',quote:'Say what happened when you are ready. I hope we can talk again.',summary:'You continued school locally, but the fair disagreement was never resolved. Tara still cares about you; she has set a boundary. You have an opportunity to rebuild trust in a future chapter.'},
  {id:'v_festival',title:'The Lamps We Carry',subtitle:'Love, loss, and a community that remembers',speaker:'v_ammaji',expression:'happy',rarity:'common',accentColor:'#AF754B',quote:'Every house has a light. Do not forget to leave one for yourself.',summary:'After the village celebration and a farewell to old friends, you chose to spend another year close to your family while continuing your education. Your next chapter is still yours to write.'}
 ],
 nodes:[
  {id:'v00',speaker:'system',type:'system',text:'Chapter 1 · A village childhood · Age 11',next:'v01'},
  {id:'v01',speaker:'v_meera',text:'Wake up, little one. First day of school! The rain stopped, and I packed your lunch. What shall we call you in this story?',checkpointLabel:'Your beginning',choices:[
   {id:'v_identity_mia',text:'I am Mia. I want to see the world.',next:'v02c',setFlags:['v_mia'],tone:'kind'},
   {id:'v_identity_leo',text:'I am Leo. I want to see the world.',next:'v02d',setFlags:['v_leo'],tone:'kind'},
   {id:'v_identity_asha',text:'I am Asha. I want to see the world.',next:'v02a',setFlags:['v_asha'],tone:'kind'},
   {id:'v_identity_arjun',text:'I am Arjun. I want to see the world.',next:'v02b',setFlags:['v_arjun'],tone:'kind'}
  ]},
  {id:'v02a',speaker:'v_meera',text:'Asha, your name means hope. Take that with you, wherever you go.',next:'v03'},
  {id:'v02b',speaker:'v_meera',text:'Arjun, be brave enough to ask questions. That matters more than having all the answers.',next:'v03'},
  {id:'v02c',speaker:'v_meera',text:'Mia, keep that curiosity. There is a whole world beyond our little village.',next:'v03'},
  {id:'v02d',speaker:'v_meera',text:'Leo, you will find your own way. And whenever you need us, we will be here.',next:'v03'},
  {id:'v03',speaker:'v_ramesh',text:'School bag? Lunch box? Good. Be home before dark. I will be working in the fields.',next:'v04'},
  {id:'v04',speaker:'v_savitri',text:'Wait, child! My basket has spilled. I have to carry these vegetables before the sun gets hot.',checkpointLabel:'The neighbour',choices:[
   {id:'v_help',text:'Help our neighbour Savitri gather the vegetables, then hurry to school.',next:'v05',tone:'kind',setFlags:['v_helped'],relationships:[{characterId:'v_savitri',stat:'trust',delta:14}]},
   {id:'v_askhelp',text:'Ask a nearby adult to help her and go to school on time.',next:'v06',tone:'calm',setFlags:['v_found_help'],relationships:[{characterId:'v_savitri',stat:'respect',delta:7}]},
   {id:'v_ignore',text:'Keep walking. I am worried about being late.',next:'v07',tone:'calm',setFlags:['v_walked_on'],relationships:[{characterId:'v_savitri',stat:'friendship',delta:-6}]}
  ]},
  {id:'v05',speaker:'v_savitri',text:'Bless you. Take this guava for the journey. I will tell your mother you helped me.',next:'v08'},
  {id:'v06',speaker:'v_savitri',text:'Thank you for finding someone. Run along; your teacher is expecting you.',next:'v08'},
  {id:'v07',speaker:'v_savitri',text:'Off you go, then. I will manage.',next:'v08'},
  {id:'v08',speaker:'v_tara',text:'Hey! Sit by me! I can draw the best mango in class. It looks like a potato but nobody needs to know.',expression:'amused',next:'v09'},
  {id:'v09',speaker:'v_yusuf',text:'I am new. My father moved here for work. Is this seat free?',checkpointLabel:'A new friend',choices:[
   {id:'v_friend',text:'Yes. Sit with us. I will share my lunch too.',next:'v10',tone:'kind',setFlags:['v_befriended_yusuf'],relationships:[{characterId:'v_yusuf',stat:'friendship',delta:18}]},
   {id:'v_intro',text:'Introduce him to the teacher so he can choose a seat.',next:'v11',tone:'calm',relationships:[{characterId:'v_yusuf',stat:'trust',delta:7}]},
   {id:'v_tara',text:'I promised Tara we would sit together. Ask if there is space behind us.',next:'v12',tone:'honest',relationships:[{characterId:'v_tara',stat:'friendship',delta:5}]}
  ]},
  {id:'v10',speaker:'v_yusuf',text:'Thank you! I have a little wooden whistle from my old village. It is awful. Want to hear it at lunch?',next:'v13'},
  {id:'v11',speaker:'v_lakshmi',text:'Welcome, Yusuf. There is a seat by Kiran. We look after new students here.',next:'v13'},
  {id:'v12',speaker:'v_tara',text:'We can both be friends with him, you know. I will show him the playground later.',next:'v13'},
  {id:'v13',speaker:'v_kiran',text:'I finished the maths worksheet already. Maybe I should teach you all.',expression:'smirk',next:'v14'},
  {id:'v14',speaker:'system',type:'system',text:'Chapter 2 · The science fair · Age 13',next:'v15'},
  {id:'v15',speaker:'v_lakshmi',text:'The regional science fair is coming. A good project can help you qualify for a future school scholarship. Work honestly, and help each other.',next:'v16'},
  {id:'v16',speaker:'v_tara',text:'I have an idea: a rain gauge! Yusuf can measure, I can make the display. We need someone to check the notebook.',next:'v17'},
  {id:'v17',speaker:'v_kiran',text:'I found last year’s winning project. We could copy the results and nobody would know. Otherwise we may not finish.',checkpointLabel:'The fair',choices:[
   {id:'v_honest',text:'Build our own simple project and record the real results.',next:'v18',tone:'honest',setFlags:['v_honest_work'],relationships:[{characterId:'v_lakshmi',stat:'respect',delta:15},{characterId:'v_tara',stat:'trust',delta:10}]},
   {id:'v_team',text:'Ask Kiran to help us finish a smaller original project together.',next:'v19',tone:'kind',setFlags:['v_honest_work','v_kiran_ally'],relationships:[{characterId:'v_kiran',stat:'friendship',delta:18}]},
   {id:'v_copy',text:'Use the copied results. I am afraid of failing.',next:'v20',tone:'bold',setFlags:['v_copied'],relationships:[{characterId:'v_lakshmi',stat:'trust',delta:-10}]}
  ]},
  {id:'v18',speaker:'v_tara',text:'Our cardboard is crooked and our numbers are real. I love it.',expression:'happy',next:'v21'},
  {id:'v19',speaker:'v_kiran',text:'Fine. I can calculate the averages. But you tell everyone we are a team.',next:'v21'},
  {id:'v20',speaker:'v_yusuf',text:'Those measurements are not ours. I cannot put my name on them. Please think about it.',expression:'worried',next:'v21'},
  {id:'v21',speaker:'v_lakshmi',text:'I reviewed the notebooks.',conditionalNext:[{condition:{flag:'v_copied'},next:'v22'}],next:'v23'},
  {id:'v22',speaker:'v_lakshmi',text:'The copied figures do not match our rain. I can let you redo it, but I need an honest account.',checkpointLabel:'Tell the truth',choices:[
   {id:'v_apologize',text:'I copied them. I am sorry. Let me make it right.',next:'v24',tone:'honest',setFlags:['v_repaired'],relationships:[{characterId:'v_lakshmi',stat:'trust',delta:8}]},
   {id:'v_deny',text:'Say it was a misunderstanding and avoid the discussion.',next:'v25',tone:'calm',setFlags:['v_denied'],relationships:[{characterId:'v_lakshmi',stat:'trust',delta:-12}]}
  ]},
  {id:'v23',speaker:'v_lakshmi',text:'Good work. I will keep your name on the regional scholarship recommendation list.',next:'v26'},
  {id:'v24',speaker:'v_kiran',text:'I suggested it. We both need to own it. I will help you redo the project.',next:'v26'},
  {id:'v25',speaker:'v_tara',text:'I do not want to fight, but I cannot pretend it did not happen. I need a little space.',expression:'disappointed',next:'v26'},
  {id:'v26',speaker:'v_yusuf',text:'My father got a new job in another town. We are moving tomorrow. I did not know how to tell you.',expression:'worried',checkpointLabel:'The last day together',choices:[
   {id:'v_letter',text:'Write a letter with our village address. Let us stay in touch.',next:'v27',tone:'kind',setFlags:['v_letter'],relationships:[{characterId:'v_yusuf',stat:'friendship',delta:12}]},
   {id:'v_gift',text:'Give him a little drawing to remember us by, without promises.',next:'v28',tone:'kind',setFlags:['v_gift'],relationships:[{characterId:'v_yusuf',stat:'friendship',delta:7}]},
   {id:'v_goodbye',text:'Say goodbye kindly. Sometimes people go different ways.',next:'v29',tone:'calm'}
  ]},
  {id:'v27',speaker:'v_yusuf',text:'I will keep it in my schoolbag. The paper can get old; the address will still be there.',sfx:'emotional',next:'v30'},
  {id:'v28',speaker:'v_yusuf',text:'Is that a mango or a potato? I am taking it anyway.',expression:'amused',next:'v30'},
  {id:'v29',speaker:'v_yusuf',text:'I understand. Thank you for being here today.',next:'v30'},
  {id:'v30',speaker:'system',type:'system',text:'Chapter 3 · The great storm · Age 15',sfx:'suspense',next:'v31'},
  {id:'v31',speaker:'v_ramesh',text:'The river is high. School is closed today. Stay away from flooded roads and wait in the house with your mother.',next:'v32'},
  {id:'v32',speaker:'v_meera',text:'our neighbour Savitri called. She is worried about her mother, but the village volunteers are already on their way. We will help from here, safely.',checkpointLabel:'When the rain came',choices:[
   {id:'v_safehelp',text:'Help Mom organize food and dry clothes for the volunteer team.',next:'v33',tone:'kind',setFlags:['v_community'],relationships:[{characterId:'v_savitri',stat:'trust',delta:10}]},
   {id:'v_listen',text:'Stay home and check on friends with Mom’s help.',next:'v34',tone:'calm',relationships:[{characterId:'v_tara',stat:'trust',delta:8}]},
   {id:'v_study',text:'Make up missed schoolwork while the adults handle the emergency.',next:'v35',tone:'honest',setFlags:['v_study'],relationships:[{characterId:'v_lakshmi',stat:'respect',delta:5}]}
  ]},
  {id:'v33',speaker:'v_savitri',text:'The emergency team reached us. Thank you for the food and blankets. Tell your parents we are safe.',next:'v36'},
  {id:'v34',speaker:'v_tara',text:'We are all right. My little brother thinks the rain is a giant drum concert. I needed to hear from you.',next:'v36'},
  {id:'v35',speaker:'v_lakshmi',text:'I will send exercises when the power returns. Safety first, learning second.',next:'v36'},
  {id:'v36',speaker:'v_ammaji',text:'Come sit beside me. When I was your age, I wanted to study beyond the village. Life took me in another direction. I am proud that you have choices.',next:'v37'},
  {id:'v37',speaker:'v_ammaji',text:'Whatever happens, remember these lanes, and never measure a person by the size of their house.',sfx:'emotional',next:'v38'},
  {id:'v38',speaker:'system',type:'system',text:'Chapter 4 · The festival of lights · Age 16',next:'v39'},
  {id:'v39',speaker:'v_tara',text:'Look who is back for the festival! Someone just asked for you by name at the school gate.',next:'v40'},
  {id:'v40',speaker:'v_yusuf',text:'I came with my family for a visit.',conditionalNext:[{condition:{flag:'v_letter'},next:'v41'},{condition:{flag:'v_gift'},next:'v42'}],next:'v43'},
  {id:'v41',speaker:'v_yusuf',text:'I found your letter while packing. I wanted to see you before the new school term. Guess what? There is a school in town that we could both apply to.',setFlags:['v_reunion'],memoryTag:'Remembers your letter',conditionalNext:[{condition:{flag:'v_befriended_yusuf'},next:'v41b'}],next:'v44'},
  {id:'v41b',speaker:'v_yusuf',text:'I still remember you sharing lunch when I was new. You made the village feel like home on a day I felt invisible.',memoryTag:'Remembers your first school day',next:'v44'},
  {id:'v42',speaker:'v_yusuf',text:'Look! I still have your drawing. I never decided if it was a mango. I missed that kind of laughter.',memoryTag:'Remembers your gift',next:'v44'},
  {id:'v43',speaker:'v_yusuf',text:'It has been years. We grew in different directions, but it is nice to see you.',next:'v44'},
  {id:'v44',speaker:'v_savitri',text:'The whole lane has made sweets for the festival.',conditionalNext:[{condition:{flag:'v_helped'},next:'v45'},{condition:{flag:'v_community'},next:'v45b'},{condition:{flag:'v_found_help'},next:'v45c'},{condition:{flag:'v_walked_on'},next:'v45d'}],next:'v46'},
  {id:'v45',speaker:'v_savitri',text:'And I remember a little child who once helped with my basket on the way to school. I have not forgotten. Take these sweets home.',memoryTag:'Remembers your kindness',next:'v46'},
  {id:'v45b',speaker:'v_savitri',text:'When the storm came, you helped make sure we had dry clothes. We never forget the people who stand beside us.',memoryTag:'Remembers the storm',next:'v46'},
  {id:'v45c',speaker:'v_savitri',text:'I remember how you found someone to help with my basket. You were small, but you knew how to ask for help. Have a sweet.',memoryTag:'Remembers your first school day',next:'v46'},
  {id:'v45d',speaker:'v_savitri',text:'You have grown! I remember when you rushed past my spilled basket. We all have a lot to learn about looking out for each other.',next:'v46'},
  {id:'v46',speaker:'v_lakshmi',text:'The town school has announced its results. Remember, every education path is valuable.',conditionalNext:[{condition:{flag:'v_honest_work'},next:'v47'},{condition:{flag:'v_repaired'},next:'v48'},{condition:{flag:'v_study'},next:'v49b'}],next:'v49'},
  {id:'v47',speaker:'v_lakshmi',text:'Your original project and school record earned you an admission offer. Your parents and I can help plan the next step.',setFlags:['v_admitted'],conditionalNext:[{condition:{flag:'v_kiran_ally'},next:'v47b'}],next:'v50'},
  {id:'v47b',speaker:'v_kiran',text:'You could have treated me like an enemy at the science fair. Instead, you asked me to help. I earned a place at the nearby school. Let us stay in touch.',memoryTag:'Remembers your teamwork',next:'v50'},
  {id:'v48',speaker:'v_lakshmi',text:'Your fresh project is good. The town deadline has passed, but I can help you apply next year.',next:'v50'},
  {id:'v49',speaker:'v_lakshmi',text:'We can start by building a stronger record at the nearby school. You have time.',next:'v50'},
  {id:'v49b',speaker:'v_lakshmi',text:'You kept learning through the storm. I have noticed that effort. Let us use it to prepare you for next year’s application.',memoryTag:'Remembers your storm studies',next:'v50'},
  {id:'v50',speaker:'v_ramesh',text:'You are growing up. We cannot make this decision for you. We will work out what is possible as a family.',checkpointLabel:'Your next chapter',choices:[
   {id:'v_town_with',text:'Accept the town offer and ask Yusuf about studying together.',next:'v51',tone:'kind',condition:{flag:'v_admitted'}},
   {id:'v_town_alone',text:'Accept the town offer and make my own path.',next:'v52',tone:'bold',condition:{flag:'v_admitted'}},
   {id:'v_local_school',text:'Study nearby this year and keep building my skills.',next:'v53',tone:'honest'},
   {id:'v_stay',text:'Stay close to family this year and continue school here.',next:'v54',tone:'kind'}
  ]},
  {id:'v51',speaker:'v_yusuf',text:'I am glad you asked.',conditionalNext:[{condition:{flag:'v_reunion'},next:'v55'}],next:'v52'},
  {id:'v52',speaker:'v_meera',text:'Your books are packed. The lane will always lead back to us. Call when you reach safely.',endingId:'v_town',sfx:'emotional'},
  {id:'v53',speaker:'v_lakshmi',text:'Then we make the next year count.',conditionalNext:[{condition:{flag:'v_repaired'},next:'v56'},{condition:{flag:'v_denied'},next:'v58'}],next:'v57'},
  {id:'v54',speaker:'v_ammaji',text:'Light one lamp for the people you miss, and one for the life you have yet to live.',endingId:'v_festival',sfx:'emotional'},
  {id:'v55',speaker:'v_yusuf',text:'Two friends, two tickets, one new school. I kept your letter all this time. Shall we go?',endingId:'v_town_together',sfx:'emotional'},
  {id:'v56',speaker:'v_kiran',text:'We can do better next time. I have a fresh notebook. No copying this time.',endingId:'v_repair',sfx:'emotional'},
  {id:'v58',speaker:'v_tara',text:'I hope we can talk about the fair someday. Until then, I need to keep a little distance.',endingId:'v_unfinished',sfx:'emotional'},
  {id:'v57',speaker:'v_lakshmi',text:'You have your own road, and I will help you walk it. The school gates open Monday.',endingId:'v_local',sfx:'emotional'}
 ]
};
