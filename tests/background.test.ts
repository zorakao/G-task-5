import {describe,it,expect} from 'vitest';
import {backgroundRect} from '../src/aquarium/background';
describe('approved background aspect preservation',()=>{
 it('contains native C2 without stretching, cropping or changing logical size',()=>{
  const r=backgroundRect(1586,992);
  expect(r.height).toBe(600);expect(r.width/r.height).toBeCloseTo(1586/992,12);
  expect(r.x).toBeGreaterThan(0);expect(r.x).toBeLessThan(.4);
  expect(r.x*2+r.width).toBe(960);expect(r.y).toBe(0);
 });
 it('leaves an exact16:10 image unchanged',()=>{
  expect(backgroundRect(1920,1200)).toEqual({x:0,y:0,width:960,height:600});
 });
});
