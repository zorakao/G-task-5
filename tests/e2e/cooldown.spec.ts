import {test,expect,type Page} from '@playwright/test';
import {fixture} from '../fixtures';
import {selectOption} from '../select';
async function open(page:Page,name='reef'){
 await page.goto('/');await page.getByRole('textbox',{name:'Repository URL'}).fill(`https://github.com/fixture/${name}`);await page.getByRole('button',{name:'新增水族箱'}).click();await expect(page).toHaveURL(new RegExp(`/projects/${name==='lagoon'?456:123}$`));await expect(page.locator('canvas[data-scene]')).toBeVisible();
}
async function saved(page:Page){return page.evaluate(()=>new Promise<Record<string,unknown>>(resolve=>{const r=indexedDB.open('code-aquarium-v1');r.onsuccess=async()=>{const db=r.result,out:Record<string,unknown>={};for(const n of ['repositories','snapshots','aquariums','rewardLedger','events','syncStates','fish'])out[n]=await new Promise(res=>{const q=db.transaction(n).objectStore(n).getAll();q.onsuccess=()=>res(q.result);});db.close();resolve(out);};}));}
async function stamp(page:Page,id:number,secondsAgo:number){if(process.env.AQUARIUM_PRODUCTION_PREVIEW){await page.evaluate(({id,secondsAgo})=>new Promise<void>(resolve=>{const r=indexedDB.open('code-aquarium-v1');r.onsuccess=()=>{const d=r.result,t=d.transaction('settings','readwrite');t.objectStore('settings').put({key:`cooldown:${id}`,value:Date.now()-secondsAgo*1000});t.oncomplete=()=>{d.close();resolve();};};}),{id,secondsAgo});await page.reload();return;}await page.evaluate(async({id,secondsAgo})=>{const path='/src/db/database.ts',{db}=await import(/* @vite-ignore */ path);await db.settings.put({key:`cooldown:${id}`,value:Date.now()-secondsAgo*1000});},{id,secondsAgo});}

test('countdown expiry is passive, preserves scene and data; Light/Dark and keyboard at320px',async({page},info)=>{
 await page.clock.install();await page.emulateMedia({reducedMotion:'no-preference'});let requests=0;page.on('request',r=>{if(r.url().startsWith('https://api.github.com/'))requests++;});await fixture(page,6);await open(page);
 const button=page.getByRole('button',{name:/重新同步/});await expect(button).toBeDisabled();await expect(button).toContainText(/\(\d+s\)/);await expect(page.getByRole('alert')).toHaveCount(0);
 const before=await saved(page),network=requests;await page.locator('canvas[data-scene]').evaluate(el=>{(window as any).__cooldownCanvas=el;});
 const phase=()=>page.locator('canvas[data-scene]').evaluate(el=>JSON.parse((el as HTMLElement).dataset.scene!).phase);
 const first=await phase();await page.clock.runFor(2000);expect(await phase()).toBeGreaterThan(first);expect(await page.locator('canvas').evaluate(el=>el===(window as any).__cooldownCanvas)).toBe(true);
 await page.screenshot({path:`artifacts/sync-cooldown/after-${info.project.name}-dark.png`});
 await selectOption(page.getByRole('combobox',{name:'Dashboard Theme',exact:true}),'light');await page.setViewportSize({width:320,height:800});await expect(button).toBeDisabled();expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);await page.screenshot({path:`artifacts/sync-cooldown/after-${info.project.name}-light-mobile.png`});
 await page.clock.fastForward(61000);await expect(button).toBeEnabled();expect(requests).toBe(network);expect(await saved(page)).toEqual(before);
 await page.route('https://api.github.com/**',r=>r.fulfill({status:404,body:'{}'}));await button.focus();await button.press('Enter');await expect(page.getByRole('alert')).toContainText('404');await expect(button).toBeDisabled();
});
test('reload, per-project state and another tab observe stored Dexie cooldown without GET',async({page,context})=>{
 await fixture(page,6);await open(page);await page.reload();const button=page.getByRole('button',{name:/重新同步/});await expect(button).toBeDisabled();
 await page.getByRole('link',{name:'水族箱總覽',exact:true}).click();await open(page,'lagoon');await stamp(page,456,61);await expect(button).toBeEnabled();
 await selectOption(page.getByRole('combobox',{name:'切換專案'}),'123');await expect(button).toBeDisabled();await selectOption(page.getByRole('combobox',{name:'切換專案'}),'456');await expect(button).toBeEnabled();
 const other=await context.newPage();await fixture(other);let network=0;for(const p of [page,other])p.on('request',r=>{if(r.url().startsWith('https://api.github.com/'))network++;});await other.goto('/#/projects/456');await expect(other.getByRole('button',{name:/重新同步/})).toBeEnabled();
 if(process.env.AQUARIUM_PRODUCTION_PREVIEW)await other.getByRole('button',{name:'重新同步',exact:true}).click();else await stamp(other,456,0);await expect(button).toBeDisabled();await expect(other.getByRole('button',{name:/重新同步/})).toBeDisabled();if(process.env.AQUARIUM_PRODUCTION_PREVIEW)await expect.poll(()=>network).toBe(5);else expect(network).toBe(0);await expect(page.getByRole('alert')).toHaveCount(0);await other.close();
});
test('quota failure remains an error, with cooldown still visible',async({page})=>{
 await fixture(page,6);await open(page);await stamp(page,123,61);const button=page.getByRole('button',{name:/重新同步/});await expect(button).toBeEnabled();await page.route('https://api.github.com/**',r=>r.fulfill({status:429,body:'{}'}));await button.click();await expect(page.getByRole('alert')).toContainText('429');await expect(button).toBeDisabled();
});
