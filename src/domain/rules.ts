import {speciesLabels,rewardPolicy,decorationRules} from './gameConfig';
import {type Issue,type Fish,type Aquarium,type Snapshot,type Reward,type Event,type Repo,emptyAquarium} from './types';
export function species(labels:string[]){const groups=speciesLabels;const values=labels.map(l=>l.toLowerCase());const index=groups.findIndex(g=>g.some(l=>values.includes(l)));return index<0?5:index;}
export function stage(i:Issue):Fish['stage']{if(i.state==='open')return i.labels.some(l=>l.toLowerCase()==='in-progress')?'fry':'egg';return i.reason==='completed'?'adult':i.reason==='not_planned'?'archived':'unknown';}
export function reconcile(repo:Repo,snapshot:Snapshot,previous:Aquarium|undefined,ledger:Reward[],now:string,canSettleInitial:boolean,initialSources:{issues:boolean;pulls:boolean;commits:boolean}){
 ledger=ledger.filter(r=>r.repoId===repo.id);
 const a:Aquarium=structuredClone(previous||emptyAquarium(repo.id));const oldFish=new Map(a.fish.map(f=>[f.id,f]));a.fish=snapshot.issues.map(i=>({id:i.id,species:oldFish.get(i.id)?.species??species(i.labels),stage:stage(i),updated:i.updated}));
 const candidates:{kind:Reward['kind'];resource:string;date:string;nominal:number;url:string;initial:boolean}[]=[];
 const oldest=Date.parse(repo.t0)-rewardPolicy.initialDays*86400000;
 const add=(kind:Reward['kind'],resource:string,date:string|null,nominal:number,url:string)=>{if(!date||!Number.isFinite(Date.parse(date))||Date.parse(date)>Date.parse(now)+300000)return;const initial=Date.parse(date)<Date.parse(repo.t0);if(initial&&Date.parse(date)<oldest)return;if(initial&&initialSources[kind==='issue'?'issues':kind==='pr'?'pulls':'commits'])return;if(initial&&!canSettleInitial)return;candidates.push({kind,resource,date,nominal,url,initial});};
 for(const i of snapshot.issues)if(stage(i)==='adult')add('issue',String(i.id),i.closed,rewardPolicy.issue,i.url);
 for(const p of snapshot.pulls)if(p.merged)add('pr',String(p.id),p.merged,rewardPolicy.pr,p.url);
 for(const c of snapshot.commits)if(c.parents<=1&&!c.bot)add('commit',c.sha,c.date,rewardPolicy.commit,c.url);
 const rank={issue:0,pr:1,commit:2};candidates.sort((x,y)=>Date.parse(x.date)-Date.parse(y.date)||rank[x.kind]-rank[y.kind]||x.resource.localeCompare(y.resource));
 const existing=new Set(ledger.map(r=>r.key));const added:Reward[]=[];const events:Event[]=[];
 for(const c of candidates){const key=`${repo.id}:${c.kind}:${c.resource}`;if(existing.has(key))continue;const day=new Date(c.date).toISOString().slice(0,10);const daily=[...ledger,...added].filter(r=>r.kind==='commit'&&r.utcDate===day).length;let awarded=c.nominal,reason='granted';if(c.kind==='commit'&&daily>=rewardPolicy.dailyCommitLimit){awarded=0;reason='daily-cap';}if(c.initial&&awarded>rewardPolicy.initialCap-a.initialSpent){awarded=Math.max(0,rewardPolicy.initialCap-a.initialSpent);reason=awarded?'initial-partial-cap':'initial-cap';}if(c.initial)a.initialSpent+=awarded;
 if(c.initial&&previous?.initialSettled)reason=`late-initial:${reason}`;
 const r:Reward={key,repoId:repo.id,kind:c.kind,resource:c.resource,date:c.date,utcDate:day,nominal:c.nominal,awarded,reason,initial:c.initial,batch:repo.generation};added.push(r);existing.add(key);events.push({id:key,repoId:repo.id,type:'reward',title:`${c.kind} ${c.resource.slice(0,10)} · ${reason}`,occurred:c.date,observed:now,phase:c.initial?'initial':'incremental',xp:awarded,url:c.url});}
 a.xp=ledger.reduce((s,r)=>s+r.awarded,0)+added.reduce((s,r)=>s+r.awarded,0);a.initialSettled ||= canSettleInitial;
 a.commitActivityAt=snapshot.commits.filter(c=>c.parents<=1&&!c.bot).map(c=>c.date).sort().at(-1)||a.commitActivityAt;
 a.mergedIds=[...new Set([...a.mergedIds,...snapshot.pulls.filter(p=>p.merged&&Date.parse(p.merged)>=oldest).map(p=>p.id)])];a.decorations=decorationRules.filter(d=>a.mergedIds.length>=d.merged).map(d=>d.name);
 const runs=snapshot.runs.filter(r=>r.branch===repo.branch&&r.head===repo.head);if(!a.workflow&&runs.length)a.workflow=Math.min(...runs.map(r=>r.workflow));const selected=runs.filter(r=>r.workflow===a.workflow).sort((x,y)=>y.attempt-x.attempt||Date.parse(y.updated)-Date.parse(x.updated))[0];a.workflowName=selected?.name||a.workflowName;
 a.health=!selected?'unknown':selected.status!=='completed'?'running':selected.conclusion==='success'?'success':['failure','timed_out','action_required'].includes(selected.conclusion||'')?'warning':'unknown';
 return {aquarium:a,rewards:added,events};
}
