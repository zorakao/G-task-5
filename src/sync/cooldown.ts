import {APIError} from '../github/client';
export const SYNC_COOLDOWN_MS=60000;
export const cooldownKey=(identity:number|string)=>`cooldown:${typeof identity==='string'?identity.toLowerCase():identity}`;
export function cooldownSeconds(last:number,now=Date.now()){return Math.max(0,Math.ceil((last+SYNC_COOLDOWN_MS-now)/1000));}
export class SyncCooldownError extends APIError {
 constructor(){super('手動／自動同步共用 60 秒冷卻時間。');}
}
