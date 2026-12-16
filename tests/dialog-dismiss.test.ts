import {expect,it} from 'vitest';
import {outsideDialog} from '../src/app/dialogDismiss';
it('only backdrop coordinates on the actual dialog can dismiss; interior and child links cannot',()=>{
 const d={getBoundingClientRect:()=>({left:100,right:300,top:80,bottom:240})} as HTMLDialogElement;
 expect(outsideDialog(d,d,99,120)).toBe(true);expect(outsideDialog(d,d,301,120)).toBe(true);expect(outsideDialog(d,d,150,79)).toBe(true);expect(outsideDialog(d,d,150,241)).toBe(true);
 expect(outsideDialog(d,d,120,130)).toBe(false);expect(outsideDialog(d,d,100,80)).toBe(false);expect(outsideDialog(d,{} as EventTarget,20,20)).toBe(false);
});
