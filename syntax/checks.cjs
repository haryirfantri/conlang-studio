/* Contract v1: saved-record integrity only. Never parse, realize, mutate or infer. */
'use strict';
const C=require('./contract.cjs'),{featureCoverage}=require('./feature-links.cjs');
function checkSyntax(language,selection={}){
 const report={contractVersion:1,status:'not-enough-information',scope:'Saved Syntax data',checked:[],notChecked:['Freeform sentence parsing and universal grammaticality.','Automatic role, category, relation or slot assignment.','Morphological realization, spelling and sound-context compatibility.'],diagnostics:[],coverage:[]};
 const inspection=C.inspect(language);
 if(!inspection.valid){report.status='conflict-with-selected-rule';report.diagnostics=inspection.errors.map(x=>({...x,severity:'conflict'}));report.checked.push('Syntax V1 schema, IDs, local constraints and reference integrity.');return report;}
 if(!language.syntax){report.diagnostics.push({code:'no-syntax',path:'syntax',message:'No structured Syntax data. Nothing has been inferred from Grammar prose or the word-order summary.',severity:'information'});return report;}
 const {collection,id}=selection;
 if(collection!==undefined&&(!C.collections.includes(collection)||typeof id!=='string')){report.diagnostics.push({code:'selection',path:'syntax',message:'Choose an existing saved record in this language.',severity:'information'});return report;}
 const rows=collection?language.syntax[collection].filter(r=>r.id===id):[];
 if(collection&&!rows.length){report.diagnostics.push({code:'missing-record',path:'syntax/'+collection,message:'The selected record is unavailable. No other record was substituted.',severity:'information'});return report;}
 const paths=collection?rows.map(r=>'syntax/'+collection+'/'+language.syntax[collection].indexOf(r)):['syntax'];
 const warnings=inspection.warnings.filter(w=>paths.some(p=>w.path===p||w.path.startsWith(p+'/')));
 report.diagnostics=warnings.map(w=>({...w,severity:'review'}));
 report.checked.push('Syntax V1 schema and identifier limits.','Reference targets in this language; explicit unresolved markers remain review findings.');
 if(!collection){const count=C.collections.reduce((n,k)=>n+language.syntax[k].length,0);report.scope='All saved Syntax records · '+count;report.checked.push('Local before-constraint consistency and cycles; manual constituent graphs and token-span shape. Bounds against shared text are validated only when its stored source signature is current.');report.status=count&&!warnings.length?'consistent-with-selected-rules':'not-enough-information';report.diagnostics.push({code:'structure-summary',path:'syntax',severity:'information',message:count?count+' records inspected. Structural consistency is not a sentence-level judgment.':'The Syntax workspace is empty. No linguistic rules have been checked.'});return report;}
 const r=rows[0],base=paths[0];report.scope=r.label+' · '+collection;report.collection=collection;report.recordId=r.id;
 const add=(code,path,message,severity='information')=>report.diagnostics.push({code,path:base+path,message,severity});
 const features=(requests,path)=>{for(const group of featureCoverage(language,requests||[])){report.coverage.push({path:base+path,...group});if(group.status!=='recorded-match')add('feature-'+group.status,path,group.message,'review');}};
 if(['clausePatterns','phrasePatterns'].includes(collection)){
  report.checked.push('Each typed “before” constraint: existing endpoints, no cycles, and consistency with the saved slot sequence when order is specified.','Slot optionality is explicit; optional slots are never treated as obligatory.');
  for(const [i,s] of r.slots.entries())features(s.featureRequirements,'/slots/'+i+'/featureRequirements');
  add('order-evidence','/constraints',r.constraints.length+' typed before constraints; '+r.slots.length+' saved slots; order mode '+r.orderMode+'.');
  report.notChecked.push('Whether any sentence or manual constituent sequence realizes these slots.');
  if(r.orderMode!=='specified')add('descriptive-order','/orderMode','Flexible, discourse-conditioned and descriptive order is retained as a description. Its linguistic conditions are not executable checks.','review');
  if(collection==='phrasePatterns'&&r.arrangement!=='continuous')add('arrangement','/arrangement','Discontinuous or unspecified arrangements are retained; surface contiguity is not checked.','review');
  report.status=r.slots.length&&r.orderMode==='specified'&&!report.diagnostics.some(d=>d.severity==='review')?'consistent-with-selected-rules':'not-enough-information';
 }else if(collection==='exampleAnalyses'){
  report.checked.push('Explicit token/constituent links, graph acyclicity and depth, and token-span shape.');
  const example=(language.grammarExamples||[]).find(e=>e.id===r.grammarExampleId);
  if(!example||!r.sourceDigest||r.sourceDigest!==C.sourceDigest(example)){add('source-review','/sourceDigest','The current source has not been acknowledged by this analysis. Review anchors against the shared example.','review');report.notChecked.push('Stored token offsets against the current shared source: source identity needs review.');}
  else {report.checked.push('Stored token-span bounds against the acknowledged shared source, measured in Unicode code points.');add('source-current','/sourceDigest','The stored source signature matches the current shared example. This is source identity, not grammaticality.');}
  report.notChecked.push('Constituent-to-slot correspondence, actual word order, valency, semantic-role correctness and construction conditions.');
  add('manual-only','',r.tokens.length+' manual tokens and '+r.constituents.length+' constituents. No automatic parse or mapping to pattern slots exists in Syntax V1.');
 }else if(collection==='constructions'){
  features(r.featureRequirements,'/featureRequirements');report.notChecked.push('Freeform construction type, conditions and usage.');add('descriptive-construction','/conditions','Linked patterns resolve independently. Their conditions and alternatives are not automatically combined.');
 }else if(collection==='predicateFrames'){
  for(const [i,p] of r.participants.entries())features(p.featureRequirements,'/participants/'+i+'/featureRequirements');
  report.checked.push('Frame owner and explicit sense references, participant IDs, role fields, relation links and optionality.');report.notChecked.push('Valency satisfaction and whether a participant’s role or feature request is linguistically appropriate.');add('manual-frame','/participants',r.participants.length+' described participants. Zero-participant frames and alternative frames are allowed.');
 }else{report.status=warnings.length?'not-enough-information':'consistent-with-selected-rules';add('user-taxonomy','','This user-defined label has valid record structure. Its linguistic interpretation is not checked.');}
 if(report.coverage.length)report.checked.push('Exact saved paradigm-row values per feature owner; no form generation and no automatic row selection.');
 return report;
}
module.exports={checkSyntax};
