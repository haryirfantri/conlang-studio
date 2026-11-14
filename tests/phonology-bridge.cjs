const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const M=require('../dist/morphology.js'),L=require('../dist/linguistics-core.js'),SS=require('../dist/sound-system.js'),Commands=require('../dist/phonology-commands.js'),WC=require('../dist/workspace-core.js');
const copy=value=>JSON.parse(JSON.stringify(value));
function harness(){
 const owner={id:'owner',name:'Test',words:[],studio:{bank:[]},lab:M.defaults({consonants:'p t',vowels:'a',patterns:'CV CVC',min:1,max:2})};L.ensure(owner.lab);
 const node=id=>({id,textContent:'Saved locally',hidden:true,replaceChildren(){},closest(){return {classList:{add(){}}}}});
 let writes=0,checkpoints=0,confirm=true,failure=null,checkpoint=null;
 const ctx={window:{},location:{search:''},URLSearchParams,MutationObserver:class{observe(){}},document:{body:{classList:{add(){}}},querySelector(){return null}},queueMicrotask:fn=>fn(),requestAnimationFrame(){},CSS:{escape:x=>x},$:node,
 state:{selected:'owner',languages:[owner]},lang:()=>ctx.state.languages[0],Morphology:M,posNames:Object.fromEntries(M.positions.map(key=>[key,key])),PhonologyCommands:Commands,SoundSystem:SS,WorkspaceCore:WC,AdditionReview:{review:()=>({pending:[]}),drafts:()=>[]},Semantics:{catalog:()=>[]},storageBlocked:false,tab:'sounds',soundPage:'chart',soundInventoryCode:'1C',chartInventoryCode:'1C',soundEditorMode:'generation',rulePosition:'mono',ruleForm:'MI',labResults:['transient'],lexiconPage:'entries',sectionNames:{sounds:'Phonology',overview:'Overview'},render(){},saveFeedback(){},focusSavedWord(){},currentStudioLocation:()=>({view:ctx.soundPage}),selectedFor:()=>new Set(),languageSelect(){},renderNavigation(){},flushGrammarNotes:async()=>true,canLeaveEditor:()=>true,navigateSection(){},rememberStudioLocation(){},exportAll(){},download(){},toast(){},confirm:()=>confirm,
 async checkpointBefore(){checkpoints++;if(checkpoint)await checkpoint;},
 async updateLanguage(change){const next=copy(ctx.state);change(next.languages[0]);if(failure)throw failure;ctx.state=next;writes++;}
 };
 vm.createContext(ctx);vm.runInContext(fs.readFileSync('ui/legacy-bridge.js','utf8'),ctx);
 return {ctx,api:ctx.window.StudioBridge,fingerprint:()=>WC.digest(ctx.lang()),stats:()=>({writes,checkpoints}),setConfirm:v=>confirm=v,setFailure:v=>failure=v,setCheckpoint:v=>checkpoint=v};
}
(async()=>{
 const h=harness(),command={kind:'frequencies',code:'1C',pattern:'MI',position:'mono',changes:[{key:'1C|MI|mono',value:'p',weight:4}]},fingerprint=h.fingerprint();
 await assert.rejects(h.api.savePhonology('wrong',fingerprint,command),/changed/);assert.equal(h.stats().writes,0);
 h.setFailure(Error('Storage unavailable'));await assert.rejects(h.api.savePhonology('owner',fingerprint,command),/Storage/);assert.equal(h.ctx.lang().lab.rules['1C|MI|mono'][0].weight,10);assert.deepEqual(h.ctx.labResults,['transient']);
 h.setFailure(null);const result=await h.api.savePhonology('owner',fingerprint,command);assert.equal(h.stats().writes,1);assert.equal(result.config.rules['1C|MI|mono'][0].weight,4);assert.equal(result.fingerprint,h.fingerprint());assert.deepEqual(Array.from(h.ctx.labResults),[]);
 await assert.rejects(h.api.savePhonology('owner',fingerprint,command),/changed/);assert.equal(h.stats().writes,1,'stale baseline must not overwrite the current language');
 h.api.setPhonologyGuard(()=>false);assert.equal(await h.api.navigatePhonology({position:'iS'}),false);assert.equal(h.ctx.rulePosition,'mono');h.api.setPhonologyGuard(()=>true);assert.equal(await h.api.navigatePhonology({position:'iS'}),true);assert.equal(h.ctx.rulePosition,'iS');assert.equal(await h.api.navigatePhonology({code:'__proto__'}),false);
 const removal={kind:'inventory',code:'1C',entries:[{sound:'p'}]};h.setConfirm(false);assert.equal(await h.api.savePhonology('owner',h.fingerprint(),removal),null);assert.equal(h.stats().checkpoints,0);
 h.setConfirm(true);let release;h.setCheckpoint(new Promise(resolve=>release=resolve));const save=h.api.savePhonology('owner',h.fingerprint(),removal);await Promise.resolve();assert.equal(h.stats().checkpoints,1);assert.equal(h.ctx.canLeaveEditor(),false,'navigation must remain blocked while checkpoint/save is pending');await assert.rejects(h.api.savePhonology('owner',h.fingerprint(),command),/progress/);
 h.ctx.lang().name='Changed during checkpoint';release();await assert.rejects(save,/changed/);assert.equal(h.stats().writes,1);assert.equal(h.ctx.lang().lab.inventory['1C'].length,2);assert.equal(h.ctx.canLeaveEditor(),true,'failed saves release the pending guard');
 h.setCheckpoint(null);await h.api.savePhonology('owner',h.fingerprint(),removal);assert.equal(h.stats().writes,2);assert.equal(h.stats().checkpoints,2);assert.equal(h.ctx.lang().lab.inventory['1C'].length,1);
 console.log('PASS command ownership, failed-write isolation, stale baselines, context guard, canceled removals, checkpoint ordering, in-flight navigation and duplicate-save protection');
})().catch(error=>{console.error(error);process.exitCode=1});
