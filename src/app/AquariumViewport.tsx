import {useEffect,useId,useRef,useState,type ReactNode} from 'react';
import {createControlVisibility,fullscreenSupported} from './fullscreenControls';

export function AquariumViewport({scene,status,details,lighting}:{scene:ReactNode;status:ReactNode;details:ReactNode;lighting:'daylight'|'moonlight'}){
 const root=useRef<HTMLDivElement>(null),stage=useRef<HTMLDivElement>(null),button=useRef<HTMLButtonElement>(null);
 const controls=useRef<ReturnType<typeof createControlVisibility>|null>(null),mounted=useRef(false),pending=useRef(false),wasFullscreen=useRef(false),restoreFocus=useRef(false),keyboard=useRef(false);
 const [fullscreen,setFullscreen]=useState(false),[visible,setVisible]=useState(false),[busy,setBusy]=useState(false),[notice,setNotice]=useState('');
 const tooltip=useId();
 useEffect(()=>{
  mounted.current=true;
  const current=root.current!,controller=createControlVisibility(setVisible);controls.current=controller;
  const touch=matchMedia('(any-pointer: coarse), (hover: none)');const updateTouch=()=>controller.setTouch(touch.matches);updateTouch();touch.addEventListener('change',updateTouch);
  const changed=()=>{
   if(!mounted.current)return;
   const active=document.fullscreenElement===current;
   restoreFocus.current=active||wasFullscreen.current;
   setFullscreen(active);controller.setFullscreen(active);
   if(wasFullscreen.current&&!active)setNotice('');
   wasFullscreen.current=active;
  };
  const failed=()=>{if(mounted.current)setNotice('無法開啟全螢幕，請確認瀏覽器允許此操作後再試。');};
  const detailsClosed=()=>{const active=document.activeElement;if(document.fullscreenElement===current||!active||active===document.body||current.querySelector('dialog')?.contains(active))button.current?.focus();};
  current.addEventListener('close',detailsClosed,true);
  document.addEventListener('fullscreenchange',changed);current.addEventListener('fullscreenerror',failed);
  const observer=new ResizeObserver(entries=>{const height=entries[0]?.contentRect.height;if(height)stage.current?.style.setProperty('--aquarium-stage-height',`${height}px`);});
  if(stage.current)observer.observe(stage.current);
  return()=>{
   mounted.current=false;controller.dispose();controls.current=null;observer.disconnect();touch.removeEventListener('change',updateTouch);document.removeEventListener('fullscreenchange',changed);current.removeEventListener('fullscreenerror',failed);current.removeEventListener('close',detailsClosed,true);
   if(document.fullscreenElement===current)void document.exitFullscreen().catch(()=>{});
  };
 },[]);
 useEffect(()=>{if(!busy&&restoreFocus.current){restoreFocus.current=false;button.current?.focus();}},[busy,fullscreen]);
 const toggle=async()=>{
  if(pending.current||!root.current)return;
  const current=root.current,exit=document.fullscreenElement===current;
  setNotice('');
  if(!exit&&!fullscreenSupported(current,document)){setNotice('此瀏覽器或頁面不支援水族箱全螢幕，仍可繼續觀賞。');return;}
  pending.current=true;setBusy(true);
  try{
   // Call immediately within user activation; do not await other work first.
   if(exit)await document.exitFullscreen();else await current.requestFullscreen();
   if(!mounted.current&&document.fullscreenElement===current)await document.exitFullscreen();
  }catch{if(mounted.current)setNotice(exit?'無法退出全螢幕，請使用瀏覽器的 Esc 或返回操作。':'無法開啟全螢幕，請確認瀏覽器允許此操作後再試。');}
  finally{pending.current=false;if(mounted.current)setBusy(false);}
 };
 const label=fullscreen?'退出全螢幕':'水族箱全螢幕';
 return <div ref={root} className="aquarium-viewport" data-lighting={lighting} data-fullscreen={fullscreen} data-controls-visible={visible} onPointerDownCapture={()=>{keyboard.current=false;controls.current?.setFocus(false);}} onKeyDownCapture={()=>{keyboard.current=true;if(button.current===document.activeElement)controls.current?.setFocus(true);}} onKeyDown={e=>{if(fullscreen&&e.key==='Tab'&&!root.current?.querySelector('dialog[open]')){e.preventDefault();button.current?.focus();}}} onPointerEnter={()=>controls.current?.enter()} onPointerMove={()=>controls.current?.move()} onPointerLeave={()=>controls.current?.leave()}>
  <div ref={stage} className="aquarium-stage">{scene}</div>
  <div className="aquarium-status">{status}</div>
  <div className="aquarium-controls" onPointerEnter={()=>controls.current?.setHover(true)} onPointerLeave={()=>controls.current?.setHover(false)} onFocusCapture={e=>controls.current?.setFocus(keyboard.current||(e.target as HTMLElement).matches(':focus-visible'))} onBlurCapture={e=>{if(!e.currentTarget.contains(e.relatedTarget as Node|null))controls.current?.setFocus(false);}}>
   <button ref={button} className="fullscreen-toggle" type="button" aria-label={label} aria-describedby={tooltip} disabled={busy} onClick={()=>void toggle()}>
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">{fullscreen?<path d="M3 9h6V3m6 0v6h6M3 15h6v6m6 0v-6h6"/>:<path d="M9 3H3v6m12-6h6v6M3 15v6h6m6 0h6v-6"/>}</svg>
   </button>
   <span className="fullscreen-tooltip" id={tooltip} role="tooltip">{label}{fullscreen?'（Esc）':''}</span>
  </div>
  {notice&&<p className="fullscreen-notice" role="status">{notice}</p>}
  {details}
 </div>;
}
