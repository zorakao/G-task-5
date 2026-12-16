import Dexie,{type Table} from 'dexie';
import {defaults,type Settings,type Repo,type Snapshot,type Aquarium,type Reward,type Event,type Source,type SourceState} from '../domain/types';
export class AquariumDB extends Dexie{
 repositories!:Table<Repo,number>;snapshots!:Table<{repoId:number;data:Snapshot},number>;aquariums!:Table<Aquarium,number>;rewardLedger!:Table<Reward,string>;events!:Table<Event,string>;syncStates!:Table<{repoId:number;states:Record<Source,SourceState>},number>;settings!:Table<{key:string;value:any},string>;fish!:Table<{key:string;repoId:number;id:number;species:number;stage:string;updated:string},string>;
 constructor(name='code-aquarium-v1'){super(name);this.version(1).stores({repositories:'id',snapshots:'repoId',aquariums:'repoId',rewardLedger:'key,repoId,[repoId+utcDate]',events:'id,repoId,[repoId+observed]',syncStates:'repoId',settings:'key',fish:'key,repoId'});}
}
export const db=new AquariumDB();
export function validateSettings(v:any):Settings{return {...defaults,theme:['light','dark'].includes(v?.theme)?v.theme:defaults.theme,lighting:['daylight','moonlight'].includes(v?.lighting)?v.lighting:defaults.lighting,mode:['hybrid','developer','aquarium'].includes(v?.mode)?v.mode:defaults.mode,interval:[0,10,15,30].includes(v?.interval)?v.interval:defaults.interval,motion:typeof v?.motion==='boolean'?v.motion:defaults.motion};}
export async function readSettings(){return validateSettings((await db.settings.get('appearance'))?.value);}
export async function deleteRepository(id:number){await db.transaction('rw',[db.repositories,db.snapshots,db.aquariums,db.rewardLedger,db.events,db.syncStates,db.fish],async()=>{await db.repositories.delete(id);await db.snapshots.delete(id);await db.aquariums.delete(id);await db.syncStates.delete(id);await db.rewardLedger.where('repoId').equals(id).delete();await db.events.where('repoId').equals(id).delete();await db.fish.where('repoId').equals(id).delete();});}
