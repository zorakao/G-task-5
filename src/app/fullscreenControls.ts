export const CONTROL_IDLE_MS=3000;
export interface IdleClock {set:(callback:()=>void,ms:number)=>unknown;clear:(handle:unknown)=>void}
const browserClock:IdleClock={set:(fn,ms)=>setTimeout(fn,ms),clear:id=>clearTimeout(id as ReturnType<typeof setTimeout>)};
// Local presentation state only; never touches aquarium/game data.
export function createControlVisibility(show:(visible:boolean)=>void,clock:IdleClock=browserClock){
 let timer:unknown,inside=false,fullscreen=false,touch=false,focus=false,hover=false,disposed=false;
 const clear=()=>{if(timer!==undefined)clock.clear(timer);timer=undefined;};
 const pinned=()=>touch||focus||hover;
 const activity=()=>{if(disposed)return;clear();if(pinned()||inside||fullscreen){show(true);if(!pinned())timer=clock.set(()=>{timer=undefined;if(!disposed&&!pinned())show(false);},CONTROL_IDLE_MS);}else show(false);};
 return {
  enter(){inside=true;activity();},move(){inside=true;activity();},leave(){inside=false;activity();},
  setFullscreen(value:boolean){fullscreen=value;activity();},setTouch(value:boolean){touch=value;activity();},
  setFocus(value:boolean){focus=value;activity();},setHover(value:boolean){hover=value;activity();},
  dispose(){disposed=true;clear();}
 };
}
export function fullscreenSupported(element:HTMLElement,document:Document){return typeof element.requestFullscreen==='function'&&document.fullscreenEnabled!==false;}
