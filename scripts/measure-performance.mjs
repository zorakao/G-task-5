import {chromium} from '@playwright/test';
import {fixture} from '../tests/fixtures.ts';
import fs from 'node:fs';
import {createHash} from 'node:crypto';
fs.mkdirSync('artifacts',{recursive:true});
fs.writeFileSync('artifacts/performance-build-manifest.json',JSON.stringify({rendererSourceSHA256:createHash('sha256').update(fs.readFileSync('src/aquarium/Scene.tsx')).digest('hex')},null,2)+'\n');
const seconds=Number(process.env.PERF_SECONDS||1800),file=process.env.PERF_OUTPUT||'artifacts/performance.json';
const browser=await chromium.launch({headless:true});const page=await browser.newPage({viewport:{width:1440,height:1000}});await fixture(page,50);
await page.goto(process.env.PERF_URL||'http://127.0.0.1:4173');await page.getByRole('textbox',{name:'Repository URL'}).fill('https://github.com/fixture/reef');await page.getByRole('button',{name:'新增水族箱'}).click();await page.locator('canvas').waitFor();await page.getByRole('button',{name:'Aquarium',exact:true}).click();
const started=Date.now(),samples=[],errors=[];page.on('pageerror',e=>errors.push(e.message));const result={kind:'50 generated refined fish; fixture API; headless Chromium; CPU draw vs rAF only',browser:browser.version(),startedAt:new Date(started).toISOString(),plannedSeconds:seconds,status:'RUNNING',samples,errors};
while(Date.now()-started<seconds*1000){await page.waitForTimeout(Math.min(10000,seconds*1000-(Date.now()-started)));const record=await page.locator('canvas').evaluate(el=>({at:new Date().toISOString(),metrics:JSON.parse(el.dataset.metrics||'{}'),heap:performance.memory?.usedJSHeapSize||null,scene:JSON.parse(el.dataset.scene||'{}')}));record.elapsedSeconds=Math.round((Date.now()-started)/1000);delete record.scene.positions;samples.push(record);fs.writeFileSync(file,JSON.stringify(result,null,2)+'\n');if(samples.length%6===0)console.log(JSON.stringify({elapsed:record.elapsedSeconds,metrics:record.metrics,heap:record.heap}));}
result.status='COMPLETED';result.finishedAt=new Date().toISOString();result.elapsedSeconds=(Date.now()-started)/1000;await page.screenshot({path:process.env.PERF_SCREENSHOT||'artifacts/performance-50-fish.png',fullPage:true});fs.writeFileSync(file,JSON.stringify(result,null,2)+'\n');await browser.close();console.log('PERFORMANCE COMPLETED',result.elapsedSeconds);
