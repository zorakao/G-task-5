import {useEffect,useId,useRef,useState} from 'react';
interface Option{value:string;label:string}
export function Select({label,value,options,onChange}:{label:string;value:string;options:Option[];onChange:(value:string)=>void}){
 const id=useId(),root=useRef<HTMLDivElement>(null),trigger=useRef<HTMLButtonElement>(null),[open,setOpen]=useState(false),[active,setActive]=useState(0),[above,setAbove]=useState(false);const search=useRef({text:'',at:0});
 const current=options.findIndex(o=>o.value===value);
 const reveal=()=>{const rect=trigger.current?.getBoundingClientRect();setAbove(!!rect&&innerHeight-rect.bottom<220&&rect.top>220);setActive(Math.max(0,current));setOpen(true);};
 const choose=(index:number)=>{if(options[index])onChange(options[index].value);setOpen(false);trigger.current?.focus();};
 useEffect(()=>{if(!open)return;const outside=(e:PointerEvent)=>{if(!root.current?.contains(e.target as Node))setOpen(false);};document.addEventListener('pointerdown',outside);return()=>document.removeEventListener('pointerdown',outside);},[open]);
 useEffect(()=>{if(open)document.getElementById(`${id}-${active}`)?.scrollIntoView({block:'nearest'});},[open,active,id]);
 return <div className="select-field" ref={root}><button ref={trigger} type="button" className="select-trigger" role="combobox" aria-label={label} data-value={value} aria-expanded={open} aria-controls={`${id}-list`} aria-haspopup="listbox" aria-activedescendant={open?`${id}-${active}`:undefined} onBlur={e=>{if(!root.current?.contains(e.relatedTarget as Node))setOpen(false);}} onClick={()=>open?setOpen(false):reveal()} onKeyDown={e=>{
 if(e.key==='Escape'){e.preventDefault();setOpen(false);return;}if(e.key==='Tab'){setOpen(false);return;}
 if(['ArrowDown','ArrowUp','Home','End'].includes(e.key)){e.preventDefault();if(!open){reveal();if(e.key==='Home')setActive(0);if(e.key==='End')setActive(options.length-1);}else setActive(i=>e.key==='Home'?0:e.key==='End'?options.length-1:(i+(e.key==='ArrowDown'?1:-1)+options.length)%options.length);return;}
 if(e.key==='Enter'||e.key===' '){e.preventDefault();if(open)choose(active);else reveal();return;}
 if(e.key.length===1&&!e.ctrlKey&&!e.metaKey&&!e.altKey){const now=Date.now();search.current={text:(now-search.current.at<700?search.current.text:'')+e.key.toLowerCase(),at:now};const match=options.findIndex(o=>o.label.toLowerCase().startsWith(search.current.text));if(!open)reveal();if(match>=0)setActive(match);}
 }}><span>{options[current]?.label||'請選擇'}</span><svg aria-hidden="true" viewBox="0 0 24 24"><path d="m7 10 5 5 5-5"/></svg></button>{open&&<div id={`${id}-list`} role="listbox" aria-label={label} className={`select-menu${above?' above':''}`}>{options.map((o,i)=><div id={`${id}-${i}`} role="option" data-value={o.value} aria-selected={o.value===value} key={o.value} className={active===i?'highlighted':''} onPointerDown={e=>e.preventDefault()} onPointerMove={()=>setActive(i)} onClick={e=>{e.preventDefault();e.stopPropagation();choose(i);}}><span>{o.label}</span><span aria-hidden="true">{o.value===value?'✓':''}</span></div>)}</div>}</div>;
}
