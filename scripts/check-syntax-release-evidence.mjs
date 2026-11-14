/* A separate Syntax gate preserves the existing migration-release evidence contract. */
import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
const report=JSON.parse(readFileSync(process.argv[2]||'docs/syntax/STAGE-F-BROWSER-QA.json','utf8'));
const digest=execFileSync(process.execPath,['scripts/check-release-evidence.mjs','--fingerprint'],{encoding:'utf8'}).trim();
if(report.source_digest!==digest)throw Error('Syntax evidence does not match the built assets. Recheck affected views.');
if(report.publication_authorized!==false||report.stage!=='F')throw Error('Expected an unpublished Stage F review record.');
for(let i=1;i<=16;i++){const id='S-'+String(i).padStart(2,'0'),item=report.checks?.[id];if(item?.status!=='PASS'||typeof item.evidence!=='string'||!item.evidence.trim())throw Error('Missing verified Syntax acceptance evidence: '+id);}
if(report.automated_suites<36)throw Error('Record the full regression suite result.');
console.log('PASS Syntax S-01–S-16 evidence matches this build. Publication remains unauthorized; this evidence is not accessibility certification.');
