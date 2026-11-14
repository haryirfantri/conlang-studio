/** Exercise the portable static server without opening a browser or reading user data. */
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import {readFile} from 'node:fs/promises';
const child=spawn(process.execPath,['scripts/serve.mjs'],{env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','pipe']});
try{
 const base=await new Promise((resolve,reject)=>{let log='';const timer=setTimeout(()=>reject(Error('Server startup timeout')),10000);child.stdout.on('data',b=>{log+=b;const match=log.match(/http:\/\/(?:localhost|127\.0\.0\.1):(\d+)\//);if(match){clearTimeout(timer);resolve(match[0]);}});child.on('error',e=>{clearTimeout(timer);reject(e)});child.on('exit',code=>{clearTimeout(timer);reject(Error('Server exited before readiness: '+code))});});
 for(const [path,type] of [['','text/html'],['application.js','text/javascript'],['modern/studio-modern.js','text/javascript'],['modern/studio-modern.css','text/css'],['fonts/studio-phonetic.woff','font/woff'],['engines/5.0.0.js','text/javascript']]){
  const res=await fetch(new URL(path,base));assert.equal(res.status,200,path);assert(res.headers.get('content-type').startsWith(type));assert.equal(res.headers.get('x-content-type-options'),'nosniff');const bytes=Buffer.from(await res.arrayBuffer());assert.deepEqual(bytes,await readFile(new URL('../dist/'+(path||'index.html'),import.meta.url)));
 }
 const head=await fetch(base,{method:'HEAD'});assert.equal(head.status,200);assert.equal((await head.text()).length,0);
 assert.equal((await fetch(new URL('application.js',base),{method:'POST'})).status,405);
 assert.equal((await fetch(new URL('.env',base))).status,403);
 assert.notEqual((await fetch(new URL('../package.json',base))).status,200);
 assert.equal((await fetch(new URL('missing-file.js',base))).status,404);
 console.log('PASS portable server: HTML, JS, CSS, font and engine bytes/MIME; HEAD; method restrictions; private/outside-root and missing paths.');
}finally{child.kill('SIGTERM');await once(child,'exit').catch(()=>{});}
