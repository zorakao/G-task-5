export type Source='repo'|'issues'|'commits'|'pulls'|'runs';
export type Stage='egg'|'fry'|'adult'|'archived'|'unknown';
export interface Issue {id:number;number:number;title:string;state:string;reason:string|null;labels:string[];created:string;updated:string;closed:string|null;url:string}
export interface Commit {sha:string;date:string;parents:number;bot:boolean;url:string}
export interface Pull {id:number;number:number;title:string;state:string;merged:string|null;updated:string;url:string}
export interface Run {id:number;workflow:number;name:string;head:string;branch:string;status:string;conclusion:string|null;attempt:number;updated:string;url:string}
export interface Repo {id:number;name:string;branch:string;url:string;head?:string;generation:string;t0:string;created:string;followup?:boolean}
export interface Fish {id:number;species:number;stage:Stage;updated:string}
export interface Reward {key:string;repoId:number;kind:'issue'|'pr'|'commit';resource:string;date:string;utcDate:string;nominal:number;awarded:number;reason:string;initial:boolean;batch:string}
export interface Event {id:string;repoId:number;type:string;title:string;occurred:string|null;observed:string;phase:string;xp:number;url?:string}
export interface SourceState {status:'pending'|'success'|'partial'|'blocked'|'error';lastAttempt?:string;lastSuccess?:string;cursor?:string;error?:string;gap:boolean;initialComplete:boolean}
export interface Snapshot {issues:Issue[];commits:Commit[];pulls:Pull[];runs:Run[]}
export interface Aquarium {repoId:number;xp:number;fish:Fish[];mergedIds:number[];decorations:string[];workflow?:number;workflowName?:string;health:string;initialSpent:number;initialSettled:boolean;commitActivityAt?:string}
export interface Settings {theme:'dark'|'light';lighting:'daylight'|'moonlight';mode:'hybrid'|'developer'|'aquarium';interval:number;motion:boolean}
export const defaults:Settings={theme:'dark',lighting:'moonlight',mode:'hybrid',interval:10,motion:true};
export const sources:Source[]=['repo','issues','commits','pulls','runs'];
export const emptySnapshot=():Snapshot=>({issues:[],commits:[],pulls:[],runs:[]});
export const emptyAquarium=(repoId:number):Aquarium=>({repoId,xp:0,fish:[],mergedIds:[],decorations:[],health:'unknown',initialSpent:0,initialSettled:false});
export const emptyStates=():Record<Source,SourceState>=>Object.fromEntries(sources.map(s=>[s,{status:'pending',gap:false,initialComplete:false}])) as Record<Source,SourceState>;
export const speciesNames=['河豚','神仙魚','藍倒吊','鬥魚','小丑魚','金魚'];
export const levelTitles=['First Drop','Tiny Reef','Aqua Builder','Coral Keeper','Ocean Explorer','Reef Architect','Marine Guardian','Deep Sea Master','Ocean Creator','Aquarium Legend'];
export const levels=[0,100,250,500,1000,1750,2750,4000,6000,10000];
export function level(xp:number){return levels.filter(n=>xp>=n).length;}
