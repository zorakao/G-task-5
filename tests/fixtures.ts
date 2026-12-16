import type {Page} from '@playwright/test';
const date=new Date(Date.now()-86400000).toISOString();
export async function fixture(page:Page,count=50){
 await page.route('https://api.github.com/**',async route=>{const path=new URL(route.request().url()).pathname,name=path.split('/').slice(2,4).join('/');let body:unknown={id:name==='fixture/lagoon'?456:123,full_name:name,default_branch:'main',private:false,html_url:`https://github.com/${name}`};
 if(path.endsWith('/issues'))body=Array.from({length:count},(_,i)=>({id:i+1,number:i+1,title:i===0?'<img src=x onerror=alert(1)>':'Task '+(i+1),state:'closed',state_reason:'completed',labels:[{name:['bug','test','refactor','ui','feature','docs'][i%6]}],created_at:date,updated_at:date,closed_at:date,html_url:`https://github.com/${name}/issues/${i+1}`}));
 if(path.endsWith('/commits'))body=[{sha:'a'.repeat(40),commit:{committer:{date}},parents:[{sha:'b'.repeat(40)}],author:{type:'User'},html_url:`https://github.com/${name}/commit/`+ 'a'.repeat(40)}];
 if(path.endsWith('/pulls'))body=Array.from({length:5},(_,i)=>({id:100+i,number:100+i,title:'PR',state:'closed',merged_at:date,updated_at:date,html_url:`https://github.com/${name}/pull/${100+i}`}));
 if(path.endsWith('/actions/runs'))body={workflow_runs:[{id:1,workflow_id:2,name:'Fixture Build',head_sha:'a'.repeat(40),head_branch:'main',status:'completed',conclusion:'success',run_attempt:1,updated_at:date,html_url:`https://github.com/${name}/actions/runs/1`}]};
 await route.fulfill({status:200,contentType:'application/json',headers:{'access-control-allow-origin':'*','x-ratelimit-remaining':'50'},body:JSON.stringify(body)});});
}
