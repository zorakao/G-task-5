import fs from 'node:fs';
export default function setup(){for(const folder of ['artifacts','artifacts/fish-guide','artifacts/sync-cooldown'])fs.mkdirSync(folder,{recursive:true});}
