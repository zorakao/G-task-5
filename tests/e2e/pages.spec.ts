import {test,expect} from '@playwright/test';
import {fixture} from '../fixtures';
import {selectOption} from '../select';

test.skip(process.env.AQUARIUM_PAGES_PREVIEW !== '1', 'Only run against a Pages-path production build');

test('Pages base path serves app, assets, favicon, CSP and hash routes',async({page})=>{
 const failed:string[]=[];page.on('response',r=>{if(r.status()>=400&&r.url().startsWith('http://127.0.0.1:4196/'))failed.push(`${r.status()} ${r.url()}`);});
 await page.goto('/G-task-5/');
 await expect(page.getByRole('heading',{name:'每個專案，都有自己的海。'})).toBeVisible();
 const csp=await page.locator('meta[http-equiv="Content-Security-Policy"]').getAttribute('content');
 expect(csp).toContain('https://api.github.com');expect(csp).not.toMatch(/ws:\/\/|localhost|127\.0\.0\.1/);
 const favicon=await page.locator('link[rel="icon"]').getAttribute('href');expect(favicon).toBe('/G-task-5/favicon.svg');
 expect(await page.evaluate(async()=>{const r=await fetch('/G-task-5/favicon.svg');return r.ok&&r.headers.get('content-type')?.includes('image/svg+xml');})).toBe(true);
 await page.getByRole('link',{name:'設定與資料'}).click();await expect(page).toHaveURL(/\/G-task-5\/#\/settings$/);
 await page.reload();await expect(page.getByRole('heading',{name:'照你的節奏，慢慢來。'})).toBeVisible();
 await page.goto('/G-task-5/#/settings');await expect(page.getByRole('heading',{name:'照你的節奏，慢慢來。'})).toBeVisible();
 expect(failed).toEqual([]);
});

test('Pages build renders aquarium assets, modes and persisted settings',async({page})=>{
 const failed:string[]=[];page.on('response',r=>{if(r.status()>=400&&r.url().startsWith('http://127.0.0.1:4196/'))failed.push(`${r.status()} ${r.url()}`);});
 await fixture(page,6);await page.goto('/G-task-5/');
 await page.getByRole('textbox',{name:'Repository URL'}).fill('https://github.com/fixture/reef');
 await page.getByRole('button',{name:'新增水族箱'}).click();
 await expect(page.locator('canvas[data-scene]')).toBeVisible();
 await expect.poll(()=>page.locator('canvas[data-scene]').getAttribute('data-scene')).toMatch(/phase/);
 const stage=page.locator('.aquarium-viewport');
 for(const mode of ['Developer','Hybrid','Aquarium']){await page.getByRole('button',{name:mode,exact:true}).click();await expect(stage).toBeVisible();}
 await selectOption(page.getByRole('combobox',{name:'Aquarium Lighting'}),'daylight');
 await selectOption(page.getByRole('combobox',{name:'Dashboard Theme'}),'light');
 await expect.poll(()=>page.evaluate(()=>new Promise<string|undefined>(resolve=>{const r=indexedDB.open('code-aquarium-v1');r.onsuccess=()=>{const db=r.result,q=db.transaction('settings').objectStore('settings').get('appearance');q.onsuccess=()=>{resolve(q.result?.value?.theme);db.close();};};}))).toBe('light');
 await page.reload();await expect(page.locator('.app')).toHaveAttribute('data-theme','light');
 await expect(page.getByRole('combobox',{name:'Aquarium Lighting'})).toHaveAttribute('data-value','daylight');
 await expect(page.locator('canvas[data-scene]')).toBeVisible();
 expect(failed).toEqual([]);
});
