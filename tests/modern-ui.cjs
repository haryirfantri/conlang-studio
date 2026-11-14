const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const {searchableWord,normalize,pageNumber,validSelection}=require('../frontend/lexicon-model.ts');
const word={id:'entry-ŋ',word:'e\u0301ŋ̊',ipa:'t͡ɕəː',meaning:'Night <literal>',pos:'random',notes:'ceremonial',senses:[{id:'sense-1',gloss:'after sunset',conceptId:'C-night',definition:'period of darkness',examples:[{text:'our language',gloss:'during night',translation:'at dusk'}]}]};
const search=searchableWord(word,new Map([['C-night','Night']]),'custom semantic index');
for(const q of ['éŋ̊','t͡ɕəː','<literal>','random','ceremonial','darkness','c-night','at dusk','custom semantic'])assert(search.includes(normalize(q)),q);
assert.deepEqual(validSelection(['entry-ŋ','missing'],[word]),['entry-ŋ']);
assert.equal(pageNumber(40,40),40);assert.equal(pageNumber(999,40),40);assert.equal(pageNumber(-3,40),1);assert.equal(pageNumber(NaN,40),1);
const untouched=structuredClone(word);searchableWord(word,new Map(),'');assert.deepEqual(word,untouched,'search must not normalize or mutate saved IPA/forms');
function bridgeHarness(){
 const nodes=new Map(),node=id=>{if(!nodes.has(id))nodes.set(id,{id,textContent:'Saved locally',hidden:true,dataset:{},replaceChildren(){},closest(){return {classList:{add(){}}}},click(){this.clicked=true}});return nodes.get(id)};
 let snapshots=0,guards=0,navigations=0,flushes=0,rendered=0,canLeave=true,flush=true;
 const owner={id:'one',name:'Test',words:[structuredClone(word)],studio:{bank:[]}};
 const ctx={window:{},location:{search:''},document:{body:{classList:{add(){}}},querySelector(){return null}},URLSearchParams,MutationObserver:class{observe(){}},queueMicrotask(fn){fn()},requestAnimationFrame(){},CSS:{escape:x=>x},$:node,
 storageBlocked:false,state:{selected:'one',languages:[owner]},lang(){return owner},SoundSystem:{summary:()=>({total:21})},AdditionReview:{review:()=>({pending:[]}),drafts:()=>[]},Semantics:{catalog:()=>[],searchText:w=>w.meaning,csvRows:()=>[]},WorkspaceCore:{csv:()=>''},tab:'overview',lexiconPage:'entries',sectionNames:{overview:'Overview',lexicon:'Lexicon'},render(){rendered++},saveFeedback(){},focusSavedWord(){},currentStudioLocation:()=>({view:'entries'}),selectedFor(){return this.selection??=new Set()},languageSelect(){},renderNavigation(){},async flushGrammarNotes(){flushes++;return flush},canLeaveEditor(){guards++;return canLeave},navigateSection(){navigations++},rememberStudioLocation(){},exportAll(){},openWord(w){ctx.edited=w},openLexemeDetails(){},openListRemoval(){ctx.removed=true},download(){}};
 vm.createContext(ctx);vm.runInContext(fs.readFileSync('ui/legacy-bridge.js','utf8'),ctx);
 return {ctx,api:ctx.window.StudioBridge,setGuard(v){canLeave=v},setFlush(v){flush=v},stats:()=>({guards,navigations,flushes,rendered})};
}
(async()=>{
 const h=bridgeHarness();h.setGuard(false);assert.equal(await h.api.navigate('lexicon'),false);assert.deepEqual(h.stats(),{guards:1,navigations:0,flushes:0,rendered:0});
 h.setGuard(true);h.setFlush(false);assert.equal(await h.api.navigate('lexicon'),false);assert.equal(h.stats().navigations,0,'failed Grammar flush prevents departure');
 h.setFlush(true);assert.equal(await h.api.navigate('lexicon'),true);assert.equal(h.stats().guards,3,'one guard per requested transition');assert.equal(h.stats().navigations,1);
 assert.equal(await h.api.navigate('__proto__'),false);assert.equal(h.stats().guards,3,'invalid routes do not reach mutation commands');
 h.api.editWord(word.id);assert.equal(h.ctx.edited.id,word.id);h.api.editWord('missing');assert.equal(h.ctx.edited.id,word.id,'missing IDs do not create accidental empty edits');
 console.log('Modern UI: Unicode/semantic full-text search, immutable forms, stable selection, bounded page jumps, single departure guard and failed-flush protection passed.');
})().catch(e=>{console.error(e);process.exitCode=1});
