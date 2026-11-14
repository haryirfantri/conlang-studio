/* Incremental migration boundary. This adapter never owns a second workspace or storage writer. */
(function(){
'use strict';
if(new URLSearchParams(location.search).has('legacy'))return;
document.body.classList.add('modern-active');
const subscribers=new Set();let snapshot,scheduled=false,revision=0,syntaxGuard=null,phonologyGuard=null,phonologySaving=false;
const legacyCanLeave=canLeaveEditor;canLeaveEditor=function(){return !phonologySaving&&(!syntaxGuard||syntaxGuard())&&(!phonologyGuard||phonologyGuard())&&legacyCanLeave()};
const originalRender=render,originalSaveFeedback=saveFeedback;
function publish(){
 const l=lang(),summary=SoundSystem.summary(l.lab);
 snapshot={soundContext:typeof soundPage==='undefined'?undefined:{view:soundPage,code:soundPage==='inventory'?soundInventoryCode:chartInventoryCode,mode:soundEditorMode,position:rulePosition,pattern:ruleForm||''},syntaxRecordId:currentStudioLocation().record||'',revision:++revision,languageId:l.id,languages:state.languages.map(({id,name,autonym})=>({id,name,autonym})),language:tab==='sounds'?{...l,lab:PhonologyCommands.read(l.lab)}:l,
  module:tab,view:currentStudioLocation().view||'',status:$('saveStatus').textContent||'',warning:$('storageNotice').hidden?'':$('storageNoticeText').textContent,
  blocked:storageBlocked,wordCount:l.words.length,bankCount:l.studio?.bank?.length||0,soundCount:summary.total||0,
  pendingMatches:AdditionReview.review(l).pending.length+AdditionReview.drafts(l).length,
  languageFingerprint:typeof WorkspaceCore.digest==='function'?WorkspaceCore.digest(l):'',syntaxDiagnostics:typeof SyntaxCore!=='undefined'?SyntaxCore.inspect(l):{valid:true,errors:[],warnings:[]},
  selectedIds:[...selectedFor('dictionary')],catalog:Semantics.catalog(l).map(({id,label})=>({id,label}))};
 for(const fn of subscribers)fn();
}
function schedule(){if(scheduled)return;scheduled=true;queueMicrotask(()=>{scheduled=false;publish()})}
render=function(){
 // React owns the migrated view roots. Classic code owns the remaining specialist island and lexical dialogs.
 if(tab==='overview'||tab==='syntax'||tab==='sounds'||tab==='lexicon'&&lexiconPage==='entries'){languageSelect();renderNavigation();$('view').replaceChildren();}
 else originalRender();
 schedule();
};
saveFeedback=function(...args){originalSaveFeedback(...args);schedule()};
const oldFocusSavedWord=focusSavedWord;
focusSavedWord=function(id){if(tab==='lexicon'&&lexiconPage==='entries')requestAnimationFrame(()=>{document.querySelector(id?'[data-modern-word="'+CSS.escape(id)+'"]':'#modern-add-word')?.focus()});else oldFocusSavedWord(id)};
const nav=async(module,view)=>{
 if(!Object.hasOwn(sectionNames,module))return false;
 if(!canLeaveEditor())return false;
 if(!await flushGrammarNotes())return false;
 navigateSection({dataset:{go:module,...(view?{section:view}:{})}});
 rememberStudioLocation();schedule();return true;
};
window.StudioBridge={
 get phonologyReference(){return {groups:inventoryGroups,roles:inventoryRoles,codes:codeNames,positions:posNames,forms:Morphology.forms,formNames,labels:SoundSystem.labels,consonantPlaces:ipaConsonantPlaces,consonantRows:ipaConsonantRows,extras:ipaExtraConsonants,vowelPlaces:ipaVowelPlaces,vowelRows:ipaVowelRows,suggestions:ipaClassSuggestions};},
 setPhonologyGuard(fn){phonologyGuard=fn;return()=>{if(phonologyGuard===fn)phonologyGuard=null};},
 async navigatePhonology(next){
  if(next.view!==undefined&&!['chart','inventory','patterns','phonology','contexts'].includes(next.view)||next.code!==undefined&&!Morphology.codes.includes(next.code)||next.mode!==undefined&&!['inventory','generation'].includes(next.mode)||next.position!==undefined&&!Object.hasOwn(posNames,next.position)||next.pattern!==undefined&&!Object.hasOwn(Morphology.forms,next.pattern))return false;
  if(!canLeaveEditor()||!await flushGrammarNotes())return false;
  if(next.view!==undefined)soundPage=next.view;
  if(next.code!==undefined){chartInventoryCode=next.code;soundInventoryCode=next.code;}
  if(next.mode!==undefined)soundEditorMode=next.mode;
  if(next.position!==undefined)rulePosition=next.position;
  if(next.pattern!==undefined)ruleForm=next.pattern;
  tab='sounds';render();rememberStudioLocation();return true;
 },
 async savePhonology(ownerId,fingerprint,command){
  if(phonologySaving)throw Error('A sound-system save is already in progress.');
  if(command.kind==='review'&&!canLeaveEditor())return null;
  const assertCurrent=()=>{if(lang().id!==ownerId||WorkspaceCore.digest(lang())!==fingerprint)throw Error('The saved language changed. Discard this draft and reopen the editor before saving.');};
  phonologySaving=true;
  try{
   assertCurrent();const plan=PhonologyCommands.prepare(lang(),command);
   if(plan.checkpoint){if(!confirm('Remove entries from this sound system? A recovery checkpoint will be saved first.'))return null;await checkpointBefore(plan.checkpoint);assertCurrent();}
   await updateLanguage(owner=>{assertCurrent();owner.lab=plan.lab;if(plan.review)owner.soundMigration=plan.review;});
   labResults=[];render();toast('Sound settings saved locally');
   return {config:PhonologyCommands.read(lang().lab),fingerprint:WorkspaceCore.digest(lang())};
  }finally{phonologySaving=false;}
 },
 getSnapshot:()=>snapshot,subscribe(fn){subscribers.add(fn);return()=>subscribers.delete(fn)},
 navigate:nav,
 async selectLanguage(id){if(!state.languages.some(l=>l.id===id)||!canLeaveEditor()||!await flushGrammarNotes())return false;
 state.selected=id;if(typeof syntaxRecordId!=='undefined')syntaxRecordId='';labResults=[];render();rememberStudioLocation();return true;},

 checkSyntax:selection=>SyntaxCore.checkSyntax(lang(),selection),
 featureCoverage:requirements=>SyntaxCore.featureCoverage(lang(),requirements),
 openSyntaxRecord:(view,id)=>openSyntaxRecord(view,id),
 editSharedExample(id){if(!syntaxGuard||syntaxGuard())openGrammarExample(id)},
 removeSharedExample:id=>removeSharedGrammarExample(id),
 syntaxExampleSignature(id){const ex=(lang().grammarExamples||[]).find(e=>e.id===id);return ex?SyntaxCore.sourceDigest(ex):''},
 setSyntaxGuard(fn){syntaxGuard=fn;return ()=>{if(syntaxGuard===fn)syntaxGuard=null}},
 async saveSyntaxRecord(collection,record,ownerId,fingerprint){
  if(lang().id!==ownerId||WorkspaceCore.digest(lang())!==fingerprint)throw Error('The language changed while this editor was open. Close and reopen the record before saving.');
  const next=clone(state),owner=next.languages.find(l=>l.id===ownerId),updated=SyntaxCore.saveRecord(owner,collection,record);
  if(!owner.syntax){await checkpointBefore('Before creating Syntax workspace — '+owner.name);if(lang().id!==ownerId||WorkspaceCore.digest(lang())!==fingerprint)throw Error('The language changed while creating its checkpoint. Review and try again.');}
  next.languages[next.languages.findIndex(l=>l.id===ownerId)]=updated;await commitWorkspace(next);render();toast('Syntax record saved locally');
 },
 syntaxRemovalImpact:(collection,id)=>SyntaxCore.removalImpact(lang(),collection,id),
 async removeSyntaxRecord(collection,id,ownerId,fingerprint,markUnresolved){
  if(lang().id!==ownerId||WorkspaceCore.digest(lang())!==fingerprint)throw Error('The language changed. Close this preview and review the removal again.');
  const next=clone(state),updated=SyntaxCore.removeRecord(lang(),collection,id,{markUnresolved}).language;
  await checkpointBefore('Before removing Syntax record — '+lang().syntax[collection].find(r=>r.id===id).label);
  if(lang().id!==ownerId||WorkspaceCore.digest(lang())!==fingerprint)throw Error('The language changed during checkpoint creation. Review the removal again.');
  next.languages[next.languages.findIndex(l=>l.id===ownerId)]=updated;await commitWorkspace(next);render();toast('Syntax record removed. Recovery checkpoint saved.');
 },
 newLanguage(){ $('newLanguage').click() },
 editWord(id){const word=id?lang().words.find(w=>w.id===id):null;if(id&&!word)return;openWord(word)},
 details(id){const w=lang().words.find(w=>w.id===id);if(w)openLexemeDetails(w)},
 remove(ids){const selected=selectedFor('dictionary');selected.clear();for(const id of ids)if(lang().words.some(w=>w.id===id))selected.add(id);schedule();openListRemoval('dictionary',ids.length===1?'single':'selected',ids.length===1?ids[0]:undefined)},
 setSelection(ids){const selected=selectedFor('dictionary');selected.clear();for(const id of ids)if(lang().words.some(w=>w.id===id))selected.add(id);schedule()},
 exportJSON:exportAll,
 exportCSV(){download(WorkspaceCore.csv(Semantics.csvRows(lang(),'dictionary')),'dictionary.csv','text/csv;charset=utf-8')},
 searchText:word=>Semantics.searchText(word),
 pendingUndo:()=>typeof removalUndo!=='undefined'&&!!removalUndo,
};
const main=$('main');main.id='legacy-main';
// Hidden original hooks retain their identity; the content island moves into the React-owned shell.
main.closest('.layout').classList.add('legacy-scaffold');
document.querySelector('body>.skip-link')?.remove();
new MutationObserver(schedule).observe($('view'),{childList:true});
new MutationObserver(schedule).observe($('storageNotice'),{attributes:true,subtree:true,childList:true,characterData:true});
render();publish();
})();
