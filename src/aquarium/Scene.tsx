import {useEffect,useRef} from 'react';
import type {Aquarium,Fish,Settings} from '../domain/types';
import backgroundURL from '../assets/background.jpg';
import {fishRows as rows,loadSprites} from './sprites';
function image(url:string){return new Promise<HTMLImageElement>((resolve,reject)=>{const i=new Image();i.onload=()=>resolve(i);i.onerror=reject;i.src=url;});}
export function Scene({aquarium,settings,onFish}:{aquarium:Aquarium;settings:Settings;onFish:(id:number)=>void}){
 const ref=useRef<HTMLCanvasElement>(null),latest=useRef({aquarium,settings,onFish});latest.current={aquarium,settings,onFish};
 const wake=useRef<()=>void>(()=>{});
 useEffect(()=>{wake.current();},[aquarium,settings]);
 const positions=useRef<{id:number;x:number;y:number}[]>([]);
 useEffect(()=>{let frame=0,disposed=false,last=0,time=0,blend=latest.current.settings.lighting==='moonlight'?1:0,target=blend,from=blend,transitionStart=0;const reduced=matchMedia('(prefers-reduced-motion: reduce)');const samples:number[]=[],intervals:number[]=[];
 Promise.all([image(backgroundURL),loadSprites()]).then(([bg,{sprites,objects}])=>{if(disposed)return;const layers=[false,true].map(night=>{const c=document.createElement('canvas');c.width=960;c.height=600;const x=c.getContext('2d')!;x.drawImage(bg,0,0,960,600);x.globalCompositeOperation='multiply';x.fillStyle=night?'#446779':'#c9d9d3';x.fillRect(0,0,960,600);x.globalCompositeOperation='source-over';if(night){const g=x.createLinearGradient(0,0,0,600);g.addColorStop(0,'#142c4b44');g.addColorStop(1,'#082f4366');x.fillStyle=g;x.fillRect(0,0,960,600);const light=x.createRadialGradient(800,30,0,650,160,450);light.addColorStop(0,'#b6dced26');light.addColorStop(1,'#b6dced00');x.fillStyle=light;x.fillRect(0,0,960,600);}return c;});
 const draw=(stamp:number)=>{if(disposed)return;const canvas=ref.current;if(!canvas)return;const ctx=canvas.getContext('2d')!;const started=performance.now(),{aquarium:a,settings:s}=latest.current;const moving=s.motion&&!reduced.matches&&!document.hidden;if(moving&&last){const delta=Math.min(.05,(stamp-last)/1000);time+=delta;intervals.push(stamp-last);if(intervals.length>600)intervals.shift();}last=stamp;
 const wanted=s.lighting==='moonlight'?1:0;if(wanted!==target){from=blend;target=wanted;transitionStart=stamp;}const p=reduced.matches?1:Math.min(1,(stamp-transitionStart)/850);blend=from+(target-from)*p*p*(3-2*p);
 ctx.imageSmoothingEnabled=false;ctx.drawImage(layers[0],0,0);if(blend){ctx.globalAlpha=blend;ctx.drawImage(layers[1],0,0);ctx.globalAlpha=1;}
 for(let i=0;i<a.decorations.length;i++){const col=i%3,row=Math.floor(i/3);ctx.drawImage(objects,col*512,row*512,512,512,70+i*160,438,120,120);}
 positions.current=[];const visible=a.fish.filter(f=>['egg','fry','adult'].includes(f.stage)).sort((x,y)=>y.updated.localeCompare(x.updated)||x.id-y.id).slice(0,50);
 visible.forEach((f:Fish,index)=>{const egg=f.stage==='egg',seed=(f.id*0.61803398875)%1;const x=egg?120+(index*37)%720:100+((seed*700+Math.sin(time*.16+seed*6)*65+960)%720),y=egg?530:85+((f.id*47)%350)+Math.sin(time*.7+f.id)*12;positions.current.push({id:f.id,x,y});
 if(egg){ctx.drawImage(objects,1024,512,512,512,x-22,y-22,44,44);return;}
 const [top,bottom]=rows[f.species];const col=f.stage==='fry'?512:0,sw=512,sh=bottom-top,width=(f.stage==='fry'?80:130)*Math.min(1,Math.sqrt(20/visible.length)),height=width*sh/sw;
 ctx.save();ctx.translate(Math.round(x),Math.round(y));ctx.scale(Math.cos(time*.16+seed*6)<0?-1:1,1);for(let sx=0;sx<sw;sx+=8){const dw=Math.min(8,sw-sx),weight=Math.max(0,1-sx/200),dy=Math.sin(time*4+f.id)*5*weight;ctx.drawImage(sprites,col+sx,top,dw,sh,-width/2+sx/sw*width,-height/2+dy,dw/sw*width+.2,height);}ctx.restore();});
 if(moving)for(let i=0;i<(a.commitActivityAt?16:3);i++){const x=40+(i*83)%880,y=570-((time*15+i*43)%530);ctx.strokeStyle='#dbfbeb70';ctx.strokeRect(x,y,2+i%3,2+i%3);}
 if(a.health==='warning'){ctx.fillStyle='#9b8d4222';ctx.fillRect(0,0,960,600);}
 samples.push(performance.now()-started);if(samples.length>600)samples.shift();if(samples.length%60===0){const ordered=[...samples].sort((a,b)=>a-b);canvas.dataset.metrics=JSON.stringify({frames:samples.length,fps:1000/(intervals.reduce((a,b)=>a+b,0)/intervals.length),drawMean:samples.reduce((a,b)=>a+b,0)/samples.length,drawP95:ordered[Math.floor(ordered.length*.95)],fish:visible.length});}
 canvas.dataset.scene=JSON.stringify({repo:a.repoId,phase:time,blend,positions:positions.current});if(moving||p<1)frame=requestAnimationFrame(draw);};wake.current=()=>{cancelAnimationFrame(frame);frame=requestAnimationFrame(draw);};reduced.addEventListener('change',wake.current);document.addEventListener('visibilitychange',wake.current);frame=requestAnimationFrame(draw);
 }).catch(()=>{if(ref.current)ref.current.dataset.error='素材讀取失敗';});return()=>{disposed=true;cancelAnimationFrame(frame);reduced.removeEventListener('change',wake.current);document.removeEventListener('visibilitychange',wake.current);wake.current=()=>{};};},[aquarium.repoId]);
 return <canvas ref={ref} width={960} height={600} aria-label={`水族箱，${aquarium.fish.filter(f=>['egg','fry','adult'].includes(f.stage)).length}個已觀測生命，下方提供等價清單`} onClick={e=>{const r=e.currentTarget.getBoundingClientRect(),x=(e.clientX-r.left)*960/r.width,y=(e.clientY-r.top)*600/r.height;const nearest=positions.current.map(p=>({...p,d:Math.hypot(p.x-x,p.y-y)})).sort((a,b)=>a.d-b.d)[0];if(nearest?.d<60)latest.current.onFish(nearest.id);}}/>;
}
