const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const W=require('../dist/workspace-core'),A=require('../dist/addition-review'),Sem=require('../dist/semantics');
const M=require('../dist/morphology'),L=require('../dist/linguistics-core'),S=require('../dist/studio-core');
const Descendants=require('../dist/descendants');

async function run(){
 const initial={version:2,selected:'parent',languages:[{id:'parent',name:'Parent',words:[]}]},data=new Map();
 const storage={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)};
 W.write(storage,'workspace',initial);
 let tail=Promise.resolve(),requests=0;
 const locks={request(name,fn){
  assert.equal(name,'workspace.write');requests++;
  const result=tail.then(fn);tail=result.catch(()=>{});return result;
 }};
 const source=fs.readFileSync(__dirname+'/../dist/app.js','utf8');
 const commit=source.slice(source.indexOf('let pendingWorkspaceWrites'),source.indexOf('async function save()'));
 function tab(){
  const status={textContent:''},context=vm.createContext({state:W.load(storage,'workspace').state,savedWorkspaceBytes:storage.getItem('workspace'),
   storageBlocked:false,key:'workspace',workspaceStorage:storage,navigator:{locks},WorkspaceCore:W,clone:structuredClone,$:id=>id==='saveStatus'?status:null});
  vm.runInContext(commit,context);
  return context;
 }
 const first=tab(),second=tab();
 first.state.languages[0].name='Saved first';second.state.languages[0].name='Stale second';
 const results=await Promise.allSettled([vm.runInContext('commitWorkspace(state)',first),vm.runInContext('commitWorkspace(state)',second)]);
 assert.equal(requests,2);assert.equal(results[0].status,'fulfilled');assert.match(results[1].reason.message,/Another tab saved/);
 assert.equal(W.load(storage,'workspace').state.languages[0].name,'Saved first');
 assert.throws(()=>W.write(storage,'workspace',{languages:Array(101).fill(initial.languages[0])}),/100 languages/);
 assert.equal(W.load(storage,'workspace').blocked,false);

 let serial=0;
 const uid=()=>String(++serial),language={id:'parent',name:'Parent',words:[],studio:S.empty(),vocabulary:Sem.starterSettings()};
 const forms=M.generate(M.defaults(),{seed:'meaning draft test',count:101}).results.map(r=>({...r,id:uid()}));
 const plan=A.ingestGenerated(language,forms,{uid,allowDrafts:true});
 assert.equal(plan.lexiconAdded,98);
 assert.equal(plan.drafted,3);
 assert.equal(language.words.length,0);
 const draft=A.drafts(plan.language)[0],complete=A.completeDraft(plan.language,draft.id,{pos:'noun',meaning:'New meaning',notes:''},{uid});
 assert.equal(complete.lexiconAdded,1);assert.equal(A.drafts(complete.language).length,2);
 assert.equal(A.ingestGenerated(complete.language,forms,{uid,allowDrafts:true}).drafted,0);
 assert.deepEqual(A.drafts(W.unpack(JSON.stringify(W.pack({languages:[complete.language]}))).languages[0]),A.drafts(complete.language));

 const original=complete.language.words[0],bank=complete.language.studio.bank.find(m=>m.id===original.morphemeId);
 const pending=A.ingestManual(complete.language,{id:uid(),word:original.word,ipa:original.ipa,meaning:'New sense',pos:'noun',notes:''},{uid,destination:'word'});
 const merged=A.resolve(pending.language,pending.language.additionReview.pending[0].id,'sense',{uid,candidateKey:'bank:'+bank.id});
 const word=merged.language.words.find(w=>w.id===original.id),paired=merged.language.studio.bank.find(m=>m.id===bank.id);
 assert.equal(word.senses[1].id,paired.senses[1].id);
 Sem.planSenseLink(merged.language,{kind:'lexicon',recordId:word.id,senseId:word.senses[1].id,conceptId:'D07-034'});
 paired.senses[1].id='legacy-different-id';
 assert.equal(Sem.planSenseLink(merged.language,{kind:'lexicon',recordId:word.id,senseId:word.senses[1].id,conceptId:'D07-034'}).bank.find(m=>m.id===bank.id).senses[1].conceptId,'D07-034');

 const entry={word:'pona',ipa:'pona',meaning:'plural',pos:'other',notes:'Number',features:{number:'plural'},
  morphology:{definition:{id:'draft-1',name:'Number',rows:[]},rootId:'root'}};
 const inflected=A.ingestParadigm(language,[entry],{uid});
 assert.equal(inflected.lexiconAdded,1);
 assert.equal(A.ingestParadigm(inflected.language,[{...entry,morphology:{...entry.morphology,definition:{...entry.morphology.definition,id:'draft-2'}}}],{uid}).skipped,1);

 const cfg=M.defaults(),phonology=L.ensure(cfg),rules=[{id:'p-to-t',name:'Initial p shifts to t',type:'replace',target:'p',replacement:'t',left:'#',right:'',enabled:true}];
 const sense={id:'custom-sense',conceptId:'custom-one',gloss:'water',definition:'Fresh water',function:'',examples:[{text:'Pa.',translation:'Water.',gloss:''}]};
 language.vocabulary.custom=[{id:'custom-one',label:'Water',gloss:'water',definition:'Fresh water',function:'',pos:'noun',source:'custom',tier:3}];
 const records=[{id:'w1',word:'pa',ipa:'pa',meaning:'water',pos:'mass noun',notes:'Original',senses:[sense]},
  {id:'w2',word:'?',ipa:'',meaning:'question',pos:'particle'}];
 const rows=Descendants.preview(records,rules,phonology);
 assert.equal(rows[0].phonetic,'ta');assert.match(rows[1].issue,/missing/);
 assert.equal(Descendants.preview(records,rules,phonology,{1:'pa'})[1].phonetic,'ta');
 const child=Descendants.create(language,{id:'child',name:'Child',words:[]},{rows,cfg,rules},{uid});
 assert.deepEqual(child.words[0].senses,[sense]);
 assert.equal(child.words[0].pos,'mass noun');
 assert.equal(child.words[0].inheritanceReview.senses,true);
 assert.equal(child.words[1].word,'?');assert.match(child.words[1].inheritanceReview.pronunciation,/missing/);
 assert.equal(records[0].word,'pa');
 console.log('Passed: locked stale-write protection, workspace limit, durable meaning drafts, paired sense identity, paradigm retries, and lossless descendant preview.');
}
run().catch(error=>{console.error(error);process.exitCode=1});
