/* Preserve the established classic-script order in one production asset. */
import {readFileSync,writeFileSync} from 'node:fs';import {resolve} from 'node:path';import {transform} from 'esbuild';
const root=resolve(new URL('..',import.meta.url).pathname),dist=resolve(root,'dist');
let shell=readFileSync(resolve(root,'ui/shell.html'),'utf8'),parts=[];
const scripts=/<script(?: src="([^"]+)")?>([\s\S]*?)<\/script>/g;
shell=shell.replace(scripts,(_,src,inline)=>{parts.push(src?readFileSync(resolve(dist,src),'utf8'):inline);return '';});
const {code}=await transform(parts.join('\n;\n'),{target:'es2022',minify:true,legalComments:'inline'});
writeFileSync(resolve(dist,'application.js'),code);
shell=shell.replace('</body>','<script src="application.js"></script></body>');writeFileSync(resolve(dist,'index.html'),shell);
console.log('Bundled '+parts.length+' ordered scripts into application.js ('+Buffer.byteLength(code)+' bytes)');
