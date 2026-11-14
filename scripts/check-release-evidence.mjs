/* A clean unit run is insufficient: require browser evidence for the exact assets. */
import {readdirSync,readFileSync} from 'node:fs';import {createHash} from 'node:crypto';import {resolve,relative} from 'node:path';
const root=resolve(new URL('../dist',import.meta.url).pathname);
function files(dir){return readdirSync(dir,{withFileTypes:true}).flatMap(e=>e.isDirectory()?files(resolve(dir,e.name)):[resolve(dir,e.name)]).sort();}
const hash=createHash('sha256');for(const file of files(root)){hash.update(relative(root,file));hash.update(readFileSync(file));}const digest=hash.digest('hex');
if(process.argv.includes('--fingerprint')){console.log(digest);process.exit(0);}
const path=process.argv[2];if(!path)throw Error('Provide the browser evidence JSON for these build assets.');
const report=JSON.parse(readFileSync(path));if(report.source_digest!==digest)throw Error('Browser evidence is stale: build assets changed. Re-run affected UI checks.');
const required=['pager_contrast','assignment_discard','bank_scale_selection','grammar_navigation_reload','guarded_undo','unicode_concept_picker','routing','viewport_320','viewport_375','viewport_768','viewport_1024','viewport_1440'];
for(const name of required){const test=report.checks?.[name];if(test?.status!=='PASS'||!test.evidence)throw Error('Missing passing browser evidence: '+name);}
if(report.publication_authorized!==false)throw Error('This task is preview-only.');
console.log('PASS browser release evidence: '+required.length+' checks match the current assets. This is an evidence gate, not a WCAG certification.');
