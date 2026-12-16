import {drawBackground} from './background';
// C+ candidate: original Lavender Moon composition, cached lighting only.
export const moonlightParameters={period:16,rayVariation:.06,motes:6,rippleOpacity:.022} as const;
const make=()=>{const c=document.createElement('canvas');c.width=960;c.height=600;return c;};
export function createMoonlight(bg:HTMLImageElement){
 const base=make(),x=base.getContext('2d')!;drawBackground(x,bg);x.globalCompositeOperation='multiply';x.fillStyle='#918cba';x.fillRect(0,0,960,600);x.globalCompositeOperation='source-over';
 const g=x.createLinearGradient(0,0,0,600);g.addColorStop(0,'#443b6334');g.addColorStop(1,'#183c5b48');x.fillStyle=g;x.fillRect(0,0,960,600);
 const light=x.createRadialGradient(800,30,0,650,160,450);light.addColorStop(0,'#c1bdf14a');light.addColorStop(1,'#b6dced00');x.fillStyle=light;x.fillRect(0,0,960,600);
 const ray=make(),r=ray.getContext('2d')!;const m=r.createLinearGradient(0,0,0,600);m.addColorStop(0,'#B8B3E9');m.addColorStop(1,'#B8B3E900');r.fillStyle=m;r.filter='blur(18px)';for(const [left,width,end] of [[650,95,290],[790,65,550],[390,45,120]]){r.beginPath();r.moveTo(left,0);r.lineTo(left+width,0);r.lineTo(end+width*2.3,600);r.lineTo(end,600);r.closePath();r.fill();}r.filter='none';
 const compose=(strength:number)=>{const c=make(),q=c.getContext('2d')!;q.drawImage(base,0,0);q.globalCompositeOperation='screen';q.globalAlpha=strength;q.drawImage(ray,0,0);q.globalAlpha=.18;q.fillStyle='#B8B3E9';for(const [left,top,width] of [[610,8,84],[740,17,55],[385,12,48],[820,30,36],[552,25,27]])q.fillRect(left,top,width,2);return c;};
 const ripple=make(),p=ripple.getContext('2d')!;p.strokeStyle='#a5c9e4';p.lineWidth=2;for(let i=0;i<7;i++){p.beginPath();p.ellipse(180+i*103,500+(i%3)*28,80+i%2*25,8, -.12,0,Math.PI*2);p.stroke();}
 return {original:compose(.13),low:compose(.13*.94),high:compose(.13*1.06),ripple};
}
export function moonlightPulse(seconds:number){return .5+.5*Math.sin(seconds*Math.PI*2/moonlightParameters.period);}
export function paintMoonlight(ctx:CanvasRenderingContext2D,layers:ReturnType<typeof createMoonlight>,phase:number,blend:number,moving:boolean){
 const t=moving?phase:0,pulse=moonlightPulse(t);ctx.save();const high=blend*pulse;ctx.globalAlpha=high<1?blend*(1-pulse)/(1-high):0;ctx.drawImage(layers.low,0,0);ctx.globalAlpha=high;ctx.drawImage(layers.high,0,0);
 ctx.globalCompositeOperation='screen';ctx.globalAlpha=blend*moonlightParameters.rippleOpacity*(.94+.06*Math.sin(t*Math.PI/10));ctx.drawImage(layers.ripple,Math.sin(t/18)*3,Math.cos(t/20)*2);
 for(let i=0;i<moonlightParameters.motes;i++){ctx.globalAlpha=blend*(.07+(i%3)*.025);ctx.fillStyle=i%2?'#c8e3f2':'#d6d0ed';ctx.fillRect(90+i*143+Math.sin(t/14+i)*5,120+(i*83)%360-Math.sin(t/19+i)*9,1+i%2,1+i%2);}ctx.restore();
}
