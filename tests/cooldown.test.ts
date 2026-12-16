import 'fake-indexeddb/auto';
import {it,expect,vi,afterEach} from 'vitest';
import {db} from '../src/db/database';
import {synchronize} from '../src/sync/engine';
import {cooldownKey,cooldownSeconds,SyncCooldownError} from '../src/sync/cooldown';
afterEach(async()=>{vi.unstubAllGlobals();await db.delete();});
it('uses the same 60s boundary, including rounding and normalized name keys',()=>{
 expect(cooldownKey('Fixture/Reef')).toBe('cooldown:fixture/reef');expect(cooldownKey(123)).toBe('cooldown:123');
 expect(cooldownSeconds(100000,100000)).toBe(60);expect(cooldownSeconds(100000,159001)).toBe(1);expect(cooldownSeconds(100000,160000)).toBe(0);expect(cooldownSeconds(100000,170000)).toBe(0);
});
it('manual and background attempts reject with typed cooldown without GET or changing the stored start',async()=>{
 await db.open();const last=Date.now();await db.settings.put({key:cooldownKey(123),value:last});
 const fetch=vi.fn();vi.stubGlobal('fetch',fetch);
 await db.repositories.put({id:123,name:'fixture/reef',branch:'main',url:'https://github.com/fixture/reef',generation:'test',t0:new Date().toISOString(),created:new Date().toISOString()});
 for(const background of [false,true])await expect(synchronize('fixture/reef',123,background)).rejects.toBeInstanceOf(SyncCooldownError);
 expect(fetch).not.toHaveBeenCalled();expect((await db.settings.get(cooldownKey(123)))?.value).toBe(last);
});
it('a failed initial metadata request preserves the existing name cooldown for retry',async()=>{
 await db.open();const fetch=vi.fn().mockResolvedValue(new Response('{}',{status:404}));vi.stubGlobal('fetch',fetch);
 await expect(synchronize('fixture/reef')).rejects.toThrow('404');await expect(synchronize('fixture/reef')).rejects.toBeInstanceOf(SyncCooldownError);expect(fetch).toHaveBeenCalledTimes(1);
});
