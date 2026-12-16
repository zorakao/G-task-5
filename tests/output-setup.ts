import fs from 'node:fs';
export default function setup(){for(const folder of ['artifacts','artifacts/fish-guide','artifacts/sync-cooldown','artifacts/fullscreen','artifacts/post-uat','artifacts/final-v11','artifacts/round2'])fs.mkdirSync(folder,{recursive:true});}
