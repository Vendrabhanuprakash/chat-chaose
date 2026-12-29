import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import fs from 'node:fs';
fs.mkdirSync('screenshots', {recursive:true});
const browser = await chromium.launch({headless:true});
try {
  for (const viewport of [{width:390,height:844},{width:1280,height:800}]) {
    const page = await browser.newPage({viewport});
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.route('https://bridge.playgama.com/**', route=>route.abort());
    await page.goto('http://127.0.0.1:4173/', {waitUntil:'domcontentloaded'});
    await page.getByRole('button',{name:/Surprise me/}).waitFor();
    await page.screenshot({path:`screenshots/inbox-${viewport.width}.png`});
    await page.getByRole('button',{name:/New case: The Midnight Gallery/}).click();
    await page.getByRole('button',{name:'Toggle instant message mode'}).click();
    await page.getByRole('button',{name:/Ask Nina for the inventory/}).click();
    await page.getByRole('button',{name:/G-27 is in the conservation room/}).waitFor();
    await page.getByRole('button',{name:/Case file/}).click();
    const dossier=page.getByRole('region',{name:'Case file'});
    await dossier.getByText('Courier manifest · 18:40',{exact:true}).waitFor();
    await dossier.getByText('Inventory · signed 18:05',{exact:true}).waitFor();
    assert.ok(await page.getByRole('button',{name:/G-27 is in the conservation room/}).isDisabled());
    await page.screenshot({path:`screenshots/case-file-${viewport.width}.png`});
    await page.getByRole('button',{name:'Close case file'}).click();
    await page.getByRole('button',{name:/G-27 is in the conservation room/}).click();
    await page.getByRole('button',{name:/Explain the honest inventory mistake/}).click();
    await page.getByText('Frame by Frame',{exact:true}).first().waitFor();
    await page.screenshot({path:`screenshots/ending-${viewport.width}.png`});
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth <= innerWidth));
    assert.deepEqual(errors,[]);
    await page.reload({waitUntil:'domcontentloaded'});
    // Finish the connected mystery with real puzzle inputs.
    const relay=page.getByRole('button',{name:/Story arc: The Midnight Relay/});
    if(!(await relay.isVisible())) await page.getByRole('button',{name:'Back to inbox'}).first().click();
    await relay.click();
    await page.getByRole('button',{name:/Send the three timestamps/}).click();
    await page.getByRole('button',{name:'Open investigation puzzle'}).click();
    await page.getByRole('button',{name:/Publication queued/}).click();
    await page.getByRole('button',{name:/Draft uploaded/}).click();
    await page.getByRole('button',{name:/Approval signed/}).click();
    await page.getByRole('button',{name:'Check order'}).click();
    await page.getByText(/Not quite/).waitFor();
    await page.getByRole('button',{name:'Reset puzzle order'}).click();
    await page.getByRole('button',{name:/Draft uploaded/}).click();
    await page.getByRole('button',{name:/Approval signed/}).click();
    await page.getByRole('button',{name:/Publication queued/}).click();
    await page.getByRole('button',{name:'Check order'}).click();
    await page.screenshot({path:`screenshots/puzzle-${viewport.width}.png`});
    await page.getByRole('button',{name:/Approval came before publication/}).click();
    await page.getByRole('button',{name:'Open investigation puzzle'}).click();
    await page.getByRole('button',{name:/Queue accepted/}).click();
    await page.getByRole('button',{name:/Preview generated/}).click();
    await page.getByRole('button',{name:/Delivery rejected/}).click();
    await page.getByRole('button',{name:'Check order'}).click();
    await page.getByRole('button',{name:/Correct the recipient group/}).click();
    await page.getByText('The Record Keeper',{exact:true}).first().waitFor();
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth <= innerWidth));
    assert.deepEqual(errors,[]);
    await page.close();
    console.log(`PASS: ${viewport.width} × ${viewport.height} end-to-end case file flow`);
  }
  // New life-story campaign: test a genuine long path on mobile and desktop.
  for(const viewport of [{width:390,height:844},{width:1280,height:800}]){
    const page=await browser.newPage({viewport});
    const errors=[];page.on('pageerror',e=>errors.push(e.message));
    await page.route('https://bridge.playgama.com/**', route=>route.abort());
    await page.goto('http://127.0.0.1:4173/',{waitUntil:'domcontentloaded'});
    await page.getByRole('button',{name:'Begin your life'}).first().waitFor();
    await page.locator('.life-hero-image').first().evaluate(img=>img.decode());
    await page.screenshot({path:`screenshots/life-home-${viewport.width}.png`});
    await page.getByRole('button',{name:'Begin your life'}).first().click();
    await page.getByRole('button',{name:'Toggle instant message mode'}).click();
    const pick=async(name)=>{await page.getByRole('button',{name}).click();};
    await pick(viewport.width===390?/I am Mia/:/I am Leo/);
    if(viewport.width===390){
      await pick(/Help our neighbour Savitri/);
      await pick(/Sit with us/);
      await pick(/Ask Kiran to help us/);
      await pick(/Write a letter/);
      await pick(/Help Mom organize/);
      await page.getByRole('button',{name:/Accept the town offer and ask Yusuf/}).waitFor();
      await page.screenshot({path:`screenshots/life-decision-${viewport.width}.png`});
      await pick(/Accept the town offer and ask Yusuf/);
      await page.getByText('Two Tickets to Tomorrow',{exact:true}).first().waitFor();
    }else{
      await pick(/Keep walking/);
      await pick(/Introduce him to the teacher/);
      await pick(/Use the copied results/);
      await pick(/I copied them/);
      await pick(/Give him a little drawing/);
      await pick(/Stay home and check/);
      await page.getByRole('button',{name:/Study nearby this year/}).waitFor();
      assert.equal(await page.getByRole('button',{name:/Accept the town offer/}).count(),0);
      await page.screenshot({path:`screenshots/life-decision-${viewport.width}.png`});
      await pick(/Study nearby this year/);
      await page.getByText('A Second Chance',{exact:true}).first().waitFor();
    }
    await page.screenshot({path:`screenshots/life-ending-${viewport.width}.png`});
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    assert.deepEqual(errors,[]);
    await page.close();
    console.log(`PASS: ${viewport.width}x${viewport.height} village life route`);
  }
} finally { await browser.close(); }
