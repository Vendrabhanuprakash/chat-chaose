const {chromium}=require('playwright');
const fs=require('fs');fs.mkdirSync('screenshots/release-audit',{recursive:true});const assert=require('node:assert/strict');
const views=[[320,568],[360,640],[390,844],[414,896],[768,1024],[844,390],[1024,600],[1280,800],[1440,900],[1920,1080]];
const routes=[
 ['Mia',0,0,0,null,0,0,'town_with','v_town_together'],
 ['Leo',1,1,1,null,1,1,'town_alone','v_town'],
 ['Asha',2,2,2,0,2,2,'local','v_repair'],
 ['Arjun',0,1,2,1,1,0,'local','v_unfinished'],
 ['Mia',1,2,0,null,1,2,'local','v_local'],
 ['Leo',2,0,1,null,2,1,'stay','v_festival'],
 ['Asha',0,0,1,null,0,2,'town_with','v_town_together'],
 ['Arjun',1,1,0,null,2,0,'town_with','v_town'],
 ['Mia',2,2,2,0,0,1,'stay','v_festival'],
 ['Leo',0,0,2,1,2,2,'stay','v_festival']
];
const labels={neighbour:[/Help our neighbour Savitri/,/Ask a nearby adult/,/Keep walking/],friend:[/Sit with us/,/Introduce him to the teacher/,/I promised Tara/],fair:[/Build our own simple project/,/Ask Kiran to help us/,/Use the copied results/],repair:[/I copied them/,/Say it was a misunderstanding/],memory:[/Write a letter/,/Give him a little drawing/,/Say goodbye kindly/],storm:[/Help Mom organize/,/Stay home and check/,/Make up missed schoolwork/],finish:{town_with:/Accept the town offer and ask Yusuf/,town_alone:/Accept the town offer and make my own path/,local:/Study nearby this year/,stay:/Stay close to family/}};
const tasks=views.flatMap(([w,h],i)=>routes.map((r,j)=>({i,j,w,h,r})));const results=[];
async function main(){const browser=await chromium.launch({headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});let cursor=0;async function worker(){while(cursor<tasks.length){const t=tasks[cursor++];const page=await browser.newPage({viewport:{width:t.w,height:t.h},reducedMotion:'reduce'});const errors=[];const blocked=new Set();const local404=[];page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(r.url().startsWith('http://127.0.0.1:4173')&&r.status()>=400)local404.push(r.url()+' '+r.status());});await page.route('**/*',route=>{const u=route.request().url();if(u.startsWith('http://127.0.0.1:4173'))return route.continue();blocked.add(u);return route.abort();});let step='load';try{
 await page.goto('http://127.0.0.1:4173/',{waitUntil:'domcontentloaded',timeout:20000});await page.getByRole('button',{name:'Begin your life'}).first().waitFor({timeout:15000});await page.locator('.life-hero-image').first().evaluate(img=>img.decode());assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'home overflow');if(t.j===0)await page.screenshot({path:`screenshots/release-audit/home-${t.w}x${t.h}.png`});
 await page.getByRole('button',{name:'Begin your life'}).first().click();await page.getByRole('button',{name:'Toggle instant message mode'}).click();const pick=async(regex)=>{step=String(regex);await page.getByRole('button',{name:regex}).click({timeout:15000});};
 const [name,n,f,q,a,m,s,e,expected]=t.r;await pick(new RegExp('I am '+name));await pick(labels.neighbour[n]);await pick(labels.friend[f]);await pick(labels.fair[q]);if(a!==null)await pick(labels.repair[a]);await pick(labels.memory[m]);await pick(labels.storm[s]);await pick(labels.finish[e]);step='finish';await page.waitForFunction(x=>{const data=JSON.parse(localStorage.getItem('inbox_chaos_save_v1')||'{}');return data.episodes?.ep57_village_roots?.lastEndingId===x;},expected,{timeout:15000});
 assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'ending overflow');assert.deepEqual(errors,[]);assert.deepEqual(local404,[]);if(t.j===0)await page.screenshot({path:`screenshots/release-audit/ending-${t.w}x${t.h}.png`});
 step='reload';await page.reload({waitUntil:'domcontentloaded'});await page.getByRole('button',{name:'Revisit your village life'}).first().waitFor({timeout:12000});const saved=await page.evaluate(()=>JSON.parse(localStorage.getItem('inbox_chaos_save_v1')).episodes.ep57_village_roots.lastEndingId);assert.equal(saved,expected);
 results.push({viewport:[t.w,t.h],route:t.j,ending:expected,pass:true,blocked:[...blocked].map(u=>new URL(u).hostname)});
 }catch(err){results.push({viewport:[t.w,t.h],route:t.j,step,pass:false,error:String(err).slice(0,650),errors,local404});if(t.j===0)await page.screenshot({path:`screenshots/release-audit/failed-${t.w}x${t.h}.png`}).catch(()=>{});}finally{await page.close();fs.writeFileSync('screenshots/release-audit/results.json',JSON.stringify(results,null,2));if(results.length%10===0)console.log('Completed',results.length,'pass',results.filter(x=>x.pass).length);}}}
 await Promise.all(Array.from({length:5},worker));await browser.close();console.log('FINAL',results.length,results.filter(x=>x.pass).length,JSON.stringify(results.filter(x=>!x.pass).slice(0,8))); if(results.some(x=>!x.pass))process.exitCode=1;}main().catch(e=>{console.error(e);process.exit(1)});
