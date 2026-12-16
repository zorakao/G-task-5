// Test-only harness: never imported by product. All GitHub responses are intercepted.
import {chromium} from '@playwright/test';
import {fixture} from '../tests/fixtures.ts';
import {selectOption} from '../tests/select.ts';
import {createInterface} from 'node:readline/promises';
import fs from 'node:fs';
fs.mkdirSync('artifacts',{recursive:true});
const auto=process.argv.includes('--capture'),dir='artifacts/uat-supplement';fs.mkdirSync(dir,{recursive:true});
const browser=await chromium.launch({headless:auto}),url=process.env.UAT_URL||'http://127.0.0.1:5173';
let context,page,scenario,phase=0,prCount=0,commitCount=0,mode='normal';
const names=['河豚','神仙魚','藍倒吊','鬥魚','小丑魚','金魚'],labels=['bug','test','refactor','ui','feature','docs'];
let scenarioStarted=Date.now();
const results=[],ago=h=>new Date(scenarioStarted-h*3600000).toISOString();
function issue(id,index,stage,date=ago(24)){return {id,number:id,title:`[模擬資料] ${names[index]} · ${stage}`,state:stage==='adult'?'closed':'open',state_reason:stage==='adult'?'completed':null,labels:[{name:labels[index]},...(stage==='fry'?[{name:'in-progress'}]:[])],created_at:ago(48),updated_at:date,closed_at:stage==='adult'?date:null,html_url:`https://github.com/fixture/reef/issues/${id}`};}
async function rows(store){return page.evaluate(store=>new Promise((resolve,reject)=>{const r=indexedDB.open('code-aquarium-v1');r.onerror=()=>reject(r.error);r.onsuccess=()=>{const db=r.result,q=db.transaction(store).objectStore(store).getAll();q.onsuccess=()=>{resolve(q.result);db.close();};q.onerror=()=>reject(q.error);};}),store);}
async function saved(){for(let i=0;i<100;i++){if(!await page.getByRole('button',{name:'重新同步',exact:true}).isDisabled())return;await page.waitForTimeout(50);}throw Error('sync did not finish');}
async function evidence(name){await saved();await page.waitForTimeout(150);const ledger=await rows('rewardLedger'),aquarium=await rows('aquariums'),states=await rows('syncStates');const data={kind:'SIMULATED API in isolated Playwright context; actual product DB readback',scenario,phase,mode,ledger,aquarium,states};fs.writeFileSync(`${dir}/${name}.json`,JSON.stringify(data,null,2)+'\n');fs.writeFileSync(`${dir}/${name}-ledger.tsv`,['key\tnominal\tawarded\treason\tUTC date',...ledger.map(r=>`${r.key}\t${r.nominal}\t${r.awarded}\t${r.reason}\t${r.utcDate}`)].join('\n')+'\n');await page.screenshot({path:`${dir}/${name}.png`,fullPage:true});console.log(`${name}: ${aquarium[0]?.xp} XP, ledger ${ledger.length}; evidence ${dir}/${name}.json`);return data;}
async function start(which){if(context)await context.close();scenario=which;scenarioStarted=Date.now();phase=0;prCount=which==='gallery'?5:which==='caps'?2:0;commitCount=which==='gallery'?1:which==='caps'?12:0;mode='normal';context=await browser.newContext({viewport:{width:1440,height:1000}});page=await context.newPage();await page.clock.install();await fixture(page,18);
 await page.route('https://api.github.com/**',async route=>{const path=new URL(route.request().url()).pathname;
 if(mode==='404'&&!path.endsWith('/issues')&&!path.endsWith('/commits')&&!path.endsWith('/pulls')&&!path.endsWith('/runs'))return route.fulfill({status:404,body:'{}'});
 if(mode==='429')return route.fulfill({status:429,headers:{'Retry-After':'120','x-ratelimit-remaining':'0'},body:'{}'});
 if(mode==='offline')return route.abort('internetdisconnected');
 if(mode==='timeout'){await new Promise(r=>setTimeout(r,16000));return route.abort('timedout').catch(()=>{});}
 if(mode==='partial'&&path.endsWith('/pulls'))return route.fulfill({status:200,body:'{invalid json'});
 let data;
 if(path.endsWith('/issues')){if(which==='gallery')data=['adult','fry','egg'].flatMap((s,k)=>names.map((_,i)=>issue(k*100+i+1,i,s)));else if(which==='caps')data=Array.from({length:20},(_,i)=>issue(i+1,i%6,'adult',ago(i===19?12:48)));else data=[issue(1,0,['egg','fry','adult'][Math.min(phase,2)],phase?new Date(scenarioStarted+phase*1000).toISOString():ago(24))];}
 if(path.endsWith('/pulls'))data=Array.from({length:prCount},(_,i)=>({id:1000+i,number:1000+i,title:'[模擬資料] merged PR',state:'closed',merged_at:which==='caps'?ago(i===0?24:4):which==='growth'?new Date(scenarioStarted+4000+i).toISOString():ago(1),updated_at:ago(1),html_url:`https://github.com/fixture/reef/pull/${1000+i}`}));
 if(path.endsWith('/commits'))data=Array.from({length:commitCount},(_,i)=>({sha:(i+1).toString(16).padStart(40,'0'),commit:{committer:{date:which==='caps'?ago(1):new Date(scenarioStarted+3000+i).toISOString()}},parents:[{sha:'b'.repeat(40)}],author:{type:'User'},html_url:'https://github.com/fixture/reef/commit/'+(i+1).toString(16).padStart(40,'0')}));
 if(path.endsWith('/runs'))data={workflow_runs:[]};
 if(data!==undefined)return route.fulfill({status:200,contentType:'application/json',body:JSON.stringify(data)});return route.fallback();});
 // Prevent following fixture source links or any unexpected external navigation.
 await context.route('**/*',r=>{const u=new URL(r.request().url());return u.origin===new URL(url).origin||u.hostname==='api.github.com'?r.fallback():r.abort();});
 await page.goto(url);await page.getByRole('textbox',{name:'Repository URL'}).fill('https://github.com/fixture/reef');await page.getByRole('button',{name:'新增水族箱'}).click();await page.locator('canvas[data-scene]').waitFor();await page.getByRole('button',{name:'Aquarium',exact:true}).click();await selectOption(page.getByRole('combobox',{name:'Aquarium Lighting',exact:true}),'daylight');await page.waitForTimeout(1000);
 return evidence(`${which}-start`);
}
async function sync(name){await page.clock.fastForward(61000);await page.getByRole('button',{name:'重新同步',exact:true}).click();return evidence(name);}
async function next(){if(scenario!=='growth')throw Error('先選 g 成長場景');if(phase<2){phase++;return sync(`growth-${phase}`);}if(!commitCount){commitCount=12;return sync('commits-daily-cap');}prCount=[1,3,5,10,20].find(n=>n>prCount)??20;return sync(`decor-${prCount}`);}
async function repeat(){const before={ledger:await rows('rewardLedger'),aquarium:await rows('aquariums')};const after=await sync('repeat');fs.writeFileSync(`${dir}/repeat-before.json`,JSON.stringify(before,null,2)+'\n');const equal=JSON.stringify(before.ledger)===JSON.stringify(after.ledger)&&JSON.stringify(before.aquarium)===JSON.stringify(after.aquarium);results.push({check:'repeat ledger and aquarium full-field equality',automated:equal?'PASS':'FAIL',human:'NOT TESTED'});if(!equal)throw Error('repeat changed ledger/aquarium');}
try{
 if(auto){await start('gallery');const cap=await start('caps');if(cap.aquarium[0].xp!==1000||!cap.ledger.some(r=>r.nominal===50&&r.awarded===20))throw Error('cap mismatch');await start('growth');await next();await next();await next();for(let i=0;i<5;i++)await next();await repeat();const final=await rows('aquariums');if(final[0].xp!==700||final[0].decorations.length!==5)throw Error('growth XP/decor mismatch');
 for(const error of ['partial','404','429','offline']){await start('growth');mode=error;await sync(`error-${error}`);}results.push({check:'gallery/cap/growth/decor/error captures',automated:'PASS',human:'NOT TESTED'});
 }else{console.log('隔離模擬驗收；不操作一般瀏覽器資料；關閉即結束。先自行 npm run dev。\na=六魚種成幼魚卵 g=成長起點 c=初始cap n=下一階段/Commit/PR門檻 r=重複同步 l=匯出帳本 p=PR來源部分失敗 e=404 b=429 o=離線 t=timeout q=結束\n每次同步將測試分頁時鐘快轉61秒，仍經正式cooldown檢查；不是現實等待時間。');await start('gallery');const input=createInterface({input:process.stdin,output:process.stdout});for(;;){const cmd=(await input.question('uat> ')).trim();if(cmd==='q')break;try{if(cmd==='a')await start('gallery');else if(cmd==='g')await start('growth');else if(cmd==='c')await start('caps');else if(cmd==='n')await next();else if(cmd==='r')await repeat();else if(cmd==='l')await evidence('manual-ledger');else if({p:'partial',e:'404',b:'429',o:'offline',t:'timeout'}[cmd]){mode={p:'partial',e:'404',b:'429',o:'offline',t:'timeout'}[cmd];await sync(`manual-error-${mode}`);}console.log('可在隔離瀏覽器切換外觀、打開文字魚群清單或活動紀錄。若不在工作區，請先返回再輸入同步命令。錯誤後以g/a/c開全新隔離情境。');}catch(e){console.log(e.message);}}input.close();}
}finally{fs.writeFileSync(`${dir}/${auto?'harness-results':'interactive-session'}.json`,JSON.stringify({at:new Date().toISOString(),kind:'SIMULATED supplemental harness; not human acceptance',mode:auto?'automated-capture':'interactive',results},null,2)+'\n');await browser.close();}
