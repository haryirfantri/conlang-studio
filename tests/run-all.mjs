import { readdirSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
let failures=0;
for (const name of readdirSync(new URL('.',import.meta.url)).filter(name=>name.endsWith('.cjs')).sort()) {
 const result=spawnSync(process.execPath,[new URL(name,import.meta.url).pathname],{encoding:'utf8',timeout:60000});
 console.log(`${result.status===0?'PASS':'FAIL'} ${name}`);
 if(result.status!==0){failures++;process.stderr.write(result.stderr||result.stdout);}
}
process.exitCode=failures?1:0;
