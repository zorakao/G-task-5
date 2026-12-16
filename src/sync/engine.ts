import {SyncCancelledError,throwIfCancelled} from './cancellation';
import {cooldownKey,cooldownSeconds,SyncCooldownError} from './cooldown';
import {db} from '../db/database';
import {get,APIError,type RequestContext} from '../github/client';
import * as schemas from '../github/schema';
import {reconcile} from '../domain/rules';
import {emptyStates,emptySnapshot,speciesNames,level,type Source,type Repo,type Snapshot} from '../domain/types';
const active=new Map<number,AbortController>();
export function cancelSync(id:number,reason:'workspace-left'|'removed'|'cleared'='workspace-left'){const controller=active.get(id);controller?.abort(new SyncCancelledError(reason));if(active.get(id)===controller)active.delete(id);}
function merge<T>(previous:T[],incoming:T[],key:(i:T)=>string|number){const m=new Map(previous.map(i=>[key(i),i]));for(const i of incoming)m.set(key(i),i);return [...m.values()];}
export async function synchronize(name:string,id?:number,background=false){
 const controller=new AbortController();if(id){if(active.has(id))throw new APIError('同步已在執行');active.set(id,controller);}const ctx:RequestContext={count:0,background,signal:controller.signal};
 const work=async()=>{
  const existing=id?await db.repositories.get(id):await db.repositories.filter(r=>r.name.toLowerCase()===name.toLowerCase()).first();
  const coolKey=cooldownKey(existing?.id||name);
  await db.transaction('rw',db.settings,async()=>{const last=(await db.settings.get(coolKey))?.value||0;if(cooldownSeconds(last)>0)throw new SyncCooldownError();await db.settings.put({key:coolKey,value:Date.now()});});
  const now=new Date().toISOString(),base=`/repos/${name.split('/').map(encodeURIComponent).join('/')}`;
  const meta=schemas.repoSchema.parse((await get(base,ctx)).data);if(existing&&existing.id!==meta.id)throw new APIError('Repository ID 改變，拒絕混用資料。');
  const repo:Repo=existing?{...existing,name:meta.full_name,branch:meta.default_branch,url:meta.html_url}:{id:meta.id,name:meta.full_name,branch:meta.default_branch,url:meta.html_url,generation:crypto.randomUUID(),t0:now,created:now};
  repo.followup=!existing;
  if(!id)active.set(repo.id,controller);if(!existing)await db.settings.put({key:cooldownKey(repo.id),value:Date.now()});
  const oldState=(await db.syncStates.get(repo.id))?.states||emptyStates();const next=structuredClone(oldState);const old=(await db.snapshots.get(repo.id))?.data||emptySnapshot();const fetched=structuredClone(old);const success=new Set<Source>();
  const since=new Date(Math.max(Date.parse(repo.t0)-30*86400000,oldState.commits.cursor?Date.parse(oldState.commits.cursor)-300000:Date.parse(repo.t0)-30*86400000)).toISOString();
  const queries:{s:Source;path:string;normalize:(x:any)=>any}[]=[{s:'issues',path:`${base}/issues?state=all&sort=updated&direction=desc&per_page=100${oldState.issues.cursor?`&since=${encodeURIComponent(new Date(Date.parse(oldState.issues.cursor)-300000).toISOString())}`:''}`,normalize:schemas.issues},{s:'commits',path:`${base}/commits?sha=${encodeURIComponent(repo.branch)}&since=${encodeURIComponent(since)}&per_page=100`,normalize:schemas.commits},{s:'pulls',path:`${base}/pulls?state=all&sort=updated&direction=desc&per_page=100`,normalize:schemas.pulls},{s:'runs',path:`${base}/actions/runs?branch=${encodeURIComponent(repo.branch)}&event=push&per_page=20`,normalize:schemas.runs}];
  next.repo={status:'success',lastAttempt:now,lastSuccess:now,cursor:now,gap:false,initialComplete:true};success.add('repo');
  for(const q of queries){try{const result=await get(q.path,ctx);const normalized=q.normalize(result.data);const partial=result.partial;
    if(q.s==='issues')fetched.issues=merge(old.issues,normalized,i=>i.id);if(q.s==='commits'){fetched.commits=merge(old.commits,normalized,i=>i.sha);if(normalized[0])repo.head=normalized[0].sha;}if(q.s==='pulls')fetched.pulls=merge(old.pulls,normalized,i=>i.id);if(q.s==='runs')fetched.runs=normalized;
    next[q.s]={...oldState[q.s],status:partial?'partial':'success',lastAttempt:now,lastSuccess:now,cursor:partial?oldState[q.s].cursor:now,gap:partial,initialComplete:true,error:partial?'API 有下一頁；此快照僅包含核准的有限範圍。':undefined};success.add(q.s);
   }catch(e){if(controller.signal.aborted)throw e;next[q.s]={...oldState[q.s],status:e instanceof APIError&&[403,404,429].includes(e.status)?'blocked':'error',lastAttempt:now,error:e instanceof APIError?e.message:'來源格式、連線或逾時錯誤；保留快取。'};}}
  if(!existing&&!success.has('issues'))throw new APIError('必要 Issues 來源未完成，未建立半成品水族箱。');
  throwIfCancelled(controller.signal);
  await db.transaction('rw',[db.repositories,db.snapshots,db.syncStates,db.aquariums,db.rewardLedger,db.events,db.fish],async()=>{
   const current=await db.repositories.get(repo.id);if(existing&&(!current||current.generation!==existing.generation))throw new APIError('專案已移除或替換，拒絕過時同步。');
   // Re-read authoritative rows within the transaction for cross-tab idempotence.
   if(!existing&&current){repo.generation=current.generation;repo.t0=current.t0;repo.created=current.created;}
   const prior=(await db.snapshots.get(repo.id))?.data||emptySnapshot();const combined:Snapshot={issues:merge(prior.issues,fetched.issues,i=>i.id),commits:merge(prior.commits,fetched.commits,i=>i.sha),pulls:merge(prior.pulls,fetched.pulls,i=>i.id),runs:success.has('runs')?fetched.runs:prior.runs};
   const previous=await db.aquariums.get(repo.id),ledger=await db.rewardLedger.where('repoId').equals(repo.id).toArray();
   const ready=['issues','commits','pulls'].every(s=>next[s as Source].initialComplete);
   const settled=Object.fromEntries(['issues','commits','pulls'].map(s=>[s,!!previous?.initialSettled&&!oldState[s as Source].gap&&oldState[s as Source].initialComplete])) as {issues:boolean;commits:boolean;pulls:boolean};
   const result=reconcile(repo,combined,previous,ledger,now,ready,settled);
   for(const i of combined.issues){const oldIssue=prior.issues.find(p=>p.id===i.id);if(!oldIssue||oldIssue.state!==i.state||oldIssue.reason!==i.reason||JSON.stringify(oldIssue.labels)!==JSON.stringify(i.labels)){await db.events.put({id:`${repo.id}:issue:${i.id}:${i.updated}:${i.state}:${i.reason}`,repoId:repo.id,type:'development',title:`Issue #${i.number} ${oldIssue?'狀態更新':'首次觀測'} · ${i.state}`,occurred:i.closed||(oldIssue?null:i.created),observed:now,phase:oldIssue||Date.parse(i.created)>=Date.parse(repo.t0)?'incremental':'initial',xp:0,url:i.url});}}
   for(const p of combined.pulls){const oldPR=prior.pulls.find(x=>x.id===p.id);if(!oldPR||oldPR.state!==p.state||oldPR.merged!==p.merged)await db.events.put({id:`${repo.id}:pr:${p.id}:${p.updated}`,repoId:repo.id,type:'development',title:`PR #${p.number} ${p.merged?'Merged':p.state}`,occurred:p.merged,observed:now,phase:oldPR||Date.parse(p.updated)>=Date.parse(repo.t0)?'incremental':'initial',xp:0,url:p.url});}
   for(const c of combined.commits)if(!prior.commits.some(x=>x.sha===c.sha))await db.events.put({id:`${repo.id}:commit-observed:${c.sha}`,repoId:repo.id,type:'development',title:`Commit ${c.sha.slice(0,8)} 首次觀測`,occurred:c.date,observed:now,phase:Date.parse(c.date)>=Date.parse(repo.t0)?'incremental':'initial',xp:0,url:c.url});
   for(const r of combined.runs){const before=prior.runs.find(x=>x.id===r.id);if(!before||before.attempt!==r.attempt||before.status!==r.status||before.conclusion!==r.conclusion)await db.events.put({id:`${repo.id}:run:${r.id}:${r.attempt}:${r.status}:${r.conclusion}`,repoId:repo.id,type:'development',title:`CI ${r.name} · ${r.status} / ${r.conclusion||'未知'}`,occurred:r.updated,observed:now,phase:Date.parse(r.updated)>=Date.parse(repo.t0)?'incremental':'initial',xp:0,url:r.url});}
   for(const f of result.aquarium.fish){const before=previous?.fish.find(x=>x.id===f.id);if(!before||before.stage!==f.stage){const i=combined.issues.find(x=>x.id===f.id)!;await db.events.put({id:`${repo.id}:fish:${f.id}:${f.stage}:${i.updated}`,repoId:repo.id,type:'aquarium',title:`${speciesNames[f.species]} #${i.number} ${before?'生命階段變更':'初次觀測'} · ${f.stage}`,occurred:i.closed,observed:now,phase:before?'incremental':'initial',xp:0,url:i.url});}}
   for(const name of result.aquarium.decorations)if(!previous?.decorations.includes(name))await db.events.put({id:`${repo.id}:decoration:${name}`,repoId:repo.id,type:'aquarium',title:`已觀測並保存的合併PR解鎖：${name}`,occurred:null,observed:now,phase:previous?'incremental':'initial',xp:0});
   if(previous&&level(result.aquarium.xp)>level(previous.xp))await db.events.put({id:`${repo.id}:level:${level(result.aquarium.xp)}`,repoId:repo.id,type:'aquarium',title:`等級提升 Lv.${level(result.aquarium.xp)}`,occurred:null,observed:now,phase:previous.initialSettled?'incremental':'initial',xp:0});
   await db.repositories.put(repo);await db.snapshots.put({repoId:repo.id,data:combined});await db.syncStates.put({repoId:repo.id,states:next});await db.aquariums.put(result.aquarium);await db.rewardLedger.bulkPut(result.rewards);await db.events.bulkPut(result.events);await db.fish.bulkPut(result.aquarium.fish.map(f=>({...f,key:`${repo.id}:${f.id}`,repoId:repo.id})));
   if(!existing)await db.events.put({id:`${repo.id}:initial`,repoId:repo.id,type:'snapshot',title:'初始快照 · 非剛發生事件',occurred:null,observed:now,phase:'initial',xp:0});
  });return repo.id;
 };
 try{return navigator.locks?await navigator.locks.request(`code-aquarium-sync:${id||name}`,{ifAvailable:true},async lock=>{if(!lock)throw new APIError('另一分頁正在同步此專案。');return work();}):await work();}catch(e){throwIfCancelled(controller.signal);if(id&&ctx.count>0&&!controller.signal.aborted){const previous=await db.syncStates.get(id);if(previous)await db.syncStates.put({repoId:id,states:{...previous.states,repo:{...previous.states.repo,status:e instanceof APIError&&[403,404,429].includes(e.status)?'blocked':'error',lastAttempt:new Date().toISOString(),error:e instanceof APIError?e.message:'讀取失敗；保留原快照。'}}});}throw e;}finally{if(id&&active.get(id)===controller)active.delete(id);for(const [key,value]of active)if(value===controller)active.delete(key);}
}
