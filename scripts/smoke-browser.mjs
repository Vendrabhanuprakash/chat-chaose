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
    await page.close();
    console.log(`PASS: ${viewport.width} × ${viewport.height} end-to-end case file flow`);
  }
} finally { await browser.close(); }
