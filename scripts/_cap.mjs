import { chromium } from '@playwright/test';

// usage: node scripts/_cap.mjs <outDir>
const out = process.argv[2];
const b = await chromium.launch({ channel: 'msedge' });
const c = await b.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 4 });
const p = await c.newPage();
await p.goto('http://localhost:3000/dev/kit', { waitUntil: 'load', timeout: 180000 });
await p.waitForTimeout(6000);
const sel = ['0 0 160 172', '0 -14 160 186', '0 0 172 172', '0 0 166 172']
  .map((v) => `svg[viewBox="${v}"]`)
  .join(',');
const els = await p.$$(sel);
console.log('found', els.length);
let i = 0;
for (const e of els.slice(0, 6)) {
  try {
    await e.screenshot({ path: `${out}/aloom${i++}.png` });
  } catch (x) {
    console.log(String(x).slice(0, 80));
  }
}
await p.goto('http://localhost:3000/', { waitUntil: 'load', timeout: 180000 });
await p.waitForTimeout(5000);
await p.screenshot({ path: `${out}/home_now.png` });
await b.close();
