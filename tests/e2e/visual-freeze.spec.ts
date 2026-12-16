import {test,expect} from '@playwright/test';
import {fixture} from '../fixtures';
test('CR06 approved C2 decodes at native size and preserves960 backing across native fullscreen',async({page})=>{
 await fixture(page,6);let api=0;page.on('request',r=>{if(r.url().startsWith('https://api.github.com/'))api++;});
 await page.goto('/');await page.getByRole('textbox',{name:'Repository URL'}).fill('https://github.com/fixture/reef');await page.getByRole('button',{name:'新增水族箱'}).click();
 const canvas=page.locator('canvas[data-scene]');await expect(canvas).toHaveAttribute('data-scene',/positions/);
 const images=await page.evaluate(()=>Promise.all(performance.getEntriesByType('resource').filter(e=>(e as PerformanceResourceTiming).initiatorType==='img'&&e.name.includes('background')).map(async e=>{const image=new Image();image.src=e.name;await image.decode();return [image.naturalWidth,image.naturalHeight];})));
 expect(images).toContainEqual([1586,992]);expect(await canvas.evaluate(el=>[(el as HTMLCanvasElement).width,(el as HTMLCanvasElement).height])).toEqual([960,600]);
 await canvas.evaluate(el=>el.setAttribute('data-visual-freeze','same'));const before=api;
 await canvas.hover();await page.getByRole('button',{name:'水族箱全螢幕',exact:true}).click();await expect(page.locator('.aquarium-viewport')).toHaveAttribute('data-fullscreen','true');
 await expect(canvas).toHaveAttribute('data-visual-freeze','same');expect(api).toBe(before);
 const box=(await canvas.boundingBox())!;expect(box.width/box.height).toBeCloseTo(1.6,4);
 await page.getByRole('button',{name:'退出全螢幕',exact:true}).press('Space');await expect(canvas).toHaveAttribute('data-visual-freeze','same');expect(api).toBe(before);
});
