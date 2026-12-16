import {useEffect,useState} from 'react';
import {liveQuery} from 'dexie';
import {db} from '../db/database';
import {cooldownKey,cooldownSeconds} from '../sync/cooldown';

// Only this control ticks; the aquarium and workspace do not rerender each second.
export function SyncButton({repoId,busy,onSync}:{repoId:number;busy:boolean;onSync:()=>void}){
 const [state,setState]=useState<{repoId:number;last:number}>(),[now,setNow]=useState(Date.now),[failed,setFailed]=useState(false);
 useEffect(()=>{
  setFailed(false);
  const subscription=liveQuery(async()=>({repoId,last:Number((await db.settings.get(cooldownKey(repoId)))?.value)||0})).subscribe({next:value=>{setState(value);setNow(Date.now());setFailed(false);},error:()=>setFailed(true)});
  const refresh=()=>setNow(Date.now());
  const timer=setInterval(refresh,1000);
  window.addEventListener('focus',refresh);document.addEventListener('visibilitychange',refresh);
  return()=>{subscription.unsubscribe();clearInterval(timer);window.removeEventListener('focus',refresh);document.removeEventListener('visibilitychange',refresh);};
 },[repoId]);
 const loading=state?.repoId!==repoId,seconds=loading?0:cooldownSeconds(state.last,now);
 const hint=failed?'冷卻狀態讀取失敗，請重新整理；既有資料未清除。':seconds?'剛剛已嘗試同步，稍候即可再次更新。':'';
 return <div className="sync-control"><button disabled={busy||loading||failed||seconds>0} aria-describedby={hint?'sync-wait-hint':undefined} onClick={onSync}>{busy?'同步中…':loading?'讀取同步狀態…':`重新同步${seconds?` (${seconds}s)`:''}`}</button>{hint&&<small id="sync-wait-hint" className={failed?'sync-read-error':'sync-wait'}>{hint}</small>}</div>;
}
