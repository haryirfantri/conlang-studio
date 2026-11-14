'use strict';
const $=id=>document.getElementById(id), esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid=()=>typeof crypto.randomUUID==='function'?crypto.randomUUID():Array.from(crypto.getRandomValues(new Uint8Array(16)),n=>n.toString(16).padStart(2,'0')).join(''), key='conlang-studio-canonical-v1';
const makeLanguage=name=>({id:uid(),name,culture:'',description:'',lab:SoundSystem.create(),soundMigration:{version:1,archive:null,pending:false,reasons:[]},order:'SOV',stress:'Penultimate syllable',grammar:{overview:'',nouns:'',verbs:'',syntax:'',examples:''},words:[],vocabulary:Semantics.catalogStarterSettings()});
const newBlankLanguage=name=>({...makeLanguage(name),order:'Undecided'});
function upgradeWorkspace(data){for(const language of data.languages){if(!language||typeof language.name!=='string'||!Array.isArray(language.words)||!language.grammar)throw Error('Invalid language record.');if(language.autonym!==undefined&&(typeof language.autonym!=='string'||language.autonym.length>100))throw Error('Invalid native language name.');SoundSystem.upgrade(language);Morphology.validate(language.lab);if(language.orthographyRules!==undefined)OrthographyCore.compile(language.orthographyRules,OrthographyCore.phonologyFor(language.lab));if(language.studio)language.studio=StudioData.read(language.studio,Morphology);if(language.development||language.studio?.bank.some(m=>m.allomorphs))LinguisticsCore.validateDevelopment(language.development||{version:1,paradigms:[],historyRules:[]},LinguisticsCore.ensure(language.lab),language.studio?.bank||[]);Semantics.validateLanguage(language);GenerationReview.validateLanguage(language);AdditionReview.validateLanguage(language);validateGrammarExamples(language);Composition.validateLanguage(language);if(typeof SyntaxCore!=='undefined')SyntaxCore.validate(language);}return data;}
const workspaceStorage={
 getItem(key){return localStorage.getItem(key);},
 setItem(key,value){localStorage.setItem(key,value);}
};
const loadedWorkspace=WorkspaceCore.load(workspaceStorage,key,upgradeWorkspace);
let savedWorkspaceBytes=loadedWorkspace.raw;
let state=loadedWorkspace.state||{version:2,languages:[newBlankLanguage('Untitled language')]};state.selected=state.languages.some(l=>l.id===state.selected)?state.selected:state.languages[0].id;
let storageBlocked=loadedWorkspace.blocked,recoveryNotice=loadedWorkspace.notice;
let tab='overview',editId=null,wordSourceResultId=null,grammarPage='overview';
function lang(){return state.languages.find(l=>l.id===state.selected)||state.languages[0]}
function toast(message){
 const notice=$('toast'),status=$('toastStatus');
 notice.textContent=message;notice.hidden=false;
 status.textContent='';
 clearTimeout(window.toastAnnouncement);
 window.toastAnnouncement=setTimeout(()=>{status.textContent=message;},50);
 clearTimeout(window.toastTimer);
 window.toastTimer=setTimeout(()=>{notice.hidden=true;},3500);
}
let pendingWorkspaceWrites=0,failedWorkspace=null;
function saveFeedback(label,message=''){
 const status=$('saveStatus');
 status.textContent=label;
 const stateClass=message?'status-warning':label==='Saved locally'?'status-saved':label==='Saving…'?'status-pending':'';
 status.className=['status',stateClass].filter(Boolean).join(' ');
 if($('storageNotice')){
  $('storageNotice').hidden=!message;
  $('storageNoticeText').textContent=message;
  $('exportUnsaved').hidden=!failedWorkspace;
 }
}
function initializeWorkspaceStatus(){
 if(loadedWorkspace.unavailable)saveFeedback('Storage unavailable',recoveryNotice);
 else if(storageBlocked)saveFeedback('Recovery needed',recoveryNotice);
 else saveFeedback(savedWorkspaceBytes?'Saved locally':'Ready to save locally');
}
function storageError(error){
 if(error.name==='QuotaExceededError')return Error('Browser storage is full. Download a workspace backup before making more changes.');
 if(error.name==='SecurityError'||error.name==='InvalidStateError')return Error('Browser storage is unavailable. Download your changes and check this site’s storage permissions.');
 return error;
}
async function commitWorkspace(next,{resume=false}={}){
 const base=state,replacement=next!==base,fingerprint=replacement?WorkspaceCore.digest(base):null;
 let failure='';
 pendingWorkspaceWrites++;
 saveFeedback('Saving…');
 const write=()=>{
  if(storageBlocked&&!resume)throw Error(recoveryNotice||'Resolve workspace recovery before saving.');
  if((workspaceStorage.getItem(key)??null)!==savedWorkspaceBytes){
   failure='Newer workspace in another tab';
   throw Error('Another tab saved newer work. Download your changes, then reload before saving.');
  }
  if(state!==base||replacement&&WorkspaceCore.digest(state)!==fingerprint){
   failure='Edit needs review';
   throw Error('The workspace changed while this edit was open. Review your changes and try again.');
  }
  WorkspaceCore.checkLanguageCount(next.languages.length);
  if(typeof SyntaxCore!=='undefined')SyntaxCore.validateWorkspace(next);
  if(resume)WorkspaceCore.resume(workspaceStorage,key,next);else WorkspaceCore.write(workspaceStorage,key,next);
  savedWorkspaceBytes=workspaceStorage.getItem(key);
  state=next;
  if(typeof grammarNotesCommitted==='function')grammarNotesCommitted(next);
  if(typeof refreshRemovalUndo==='function')refreshRemovalUndo();
  failedWorkspace=null;
  if(resume){storageBlocked=false;recoveryNotice='';}
  if(typeof scheduleCheckpoint==='function')scheduleCheckpoint();
 };
 try{
  const locks=typeof navigator==='undefined'?null:navigator.locks;
  if(locks)await locks.request(key+'.write',write);else write();
  saveFeedback(pendingWorkspaceWrites>1?'Saving…':'Saved locally');
 }catch(error){
  if(!failure||failure==='Newer workspace in another tab')failedWorkspace=clone(next);
  const friendly=storageError(error);
  saveFeedback(failure||(storageBlocked?'Saving paused':'Changes not saved'),friendly.message);
  throw friendly;
 }finally{pendingWorkspaceWrites--;}
}
async function updateLanguage(change){
 const next=clone(state),owner=next.languages.find(l=>l.id===lang().id);
 change(owner);
 if(owner.orthographyRules?.length){
  try{OrthographyCore.compile(owner.orthographyRules,OrthographyCore.phonologyFor(owner.lab));}
  catch(error){throw Error('Review the contextual spelling rules before changing the sound system. '+error.message);}
 }
 await commitWorkspace(next);
}
async function save(){try{await commitWorkspace(state);return true;}catch(error){toast(error.message);return false;}}
window.addEventListener?.('storage',event=>{
 if(event.key!==key&&event.key!==null)return;
 try{
  if((workspaceStorage.getItem(key)??null)!==savedWorkspaceBytes)saveFeedback('Newer workspace in another tab','Another tab saved changes. Reload this tab before continuing. Export any unsaved work first.');
 }catch(error){saveFeedback('Storage unavailable',storageError(error).message);}
});
async function checkpointBefore(label){
 const before=WorkspaceCore.digest(state);
 try{await RecoveryVault.checkpoint(state,label,true);}
 catch{throw Error('The recovery checkpoint could not be saved. Your workspace was left unchanged. Download a backup and check that this browser allows local checkpoints.');}
 if(WorkspaceCore.digest(state)!==before)throw Error('The workspace changed while creating the checkpoint. Review the action again.');
}

function languageSelect(){$('language').innerHTML=state.languages.map(l=>`<option value="${esc(l.id)}" ${l.id===lang().id?'selected':''}>${esc(l.autonym?l.name+' · '+l.autonym:l.name)}</option>`).join('')}
const folios={overview:'01',sounds:'02',lab:'03',lexicon:'04',semantics:'05',grammar:'06',tools:'07',settings:'08',orthography:'09',syntax:'10'};
function heading(eyebrow,title,desc,action=''){
 return `<header class="hero"><div class="hero-copy"><div class="eyebrow"><span class="folio" aria-hidden="true">${folios[tab]}</span>${eyebrow}</div><h1 tabindex="-1">${esc(title)}</h1><p>${desc}</p></div>${action}</header>`;
}
function render(){const l=lang();languageSelect();renderNavigation();if(tab==='lab'){drawLab();return}if(tab==='sounds'){drawSounds();return}if(tab==='tools'){drawLanguageTools();return}if(tab==='semantics'){drawSemantics();return}if(tab==='orthography'){drawOrthography();return}let html='';
if(tab==='syntax')html=heading('LANGUAGE STRUCTURE','Syntax','Use the modern interface for structured Syntax editing. Your existing Grammar notes are unchanged.')+'<section class="card"><h2>Structured Syntax workspace</h2><p>The modern interface provides categories, relations and clause patterns.</p><p><a href="'+location.pathname+location.hash+'">Open modern Syntax interface</a></p></section>';
if(tab==='overview')html=overviewPanel(l);
if(tab==='lexicon')html=heading('DICTIONARY','Lexicon','Browse and edit the words and senses of your language.','<button class="primary" id="addWord">＋ Add a word</button>')+
 `<div class="toolbar lab-tabs" role="group" aria-label="Lexicon views"><button type="button" data-lexicon-page="entries" aria-pressed="${lexiconPage==='entries'}" class="${lexiconPage==='entries'?'primary':'ghost'}">Entries</button><button type="button" data-lexicon-page="matches" aria-pressed="${lexiconPage==='matches'}" class="${lexiconPage==='matches'?'primary':'ghost'}">Match review (${AdditionReview.review(l).pending.length+AdditionReview.drafts(l).length})</button></div>`+
 (lexiconPage==='matches'?additionReviewPage():lexiconPanel(l));
if(tab==='grammar')html=heading('LANGUAGE STRUCTURE','Grammar','Describe how words and sentences work. Notes save as you type.')+`<div class="card grammar-notebook"><div class="toolbar lab-tabs" id="grammarTabs" role="group" aria-label="Grammar views">${Object.entries({overview:'Foundations',nouns:'Nouns & pronouns',verbs:'Verbs',syntax:'Sentence structure',examples:'Example sentences'}).map(([id,title])=>`<button data-grammar="${id}" aria-pressed="${id===grammarPage}" class="${id===grammarPage?'primary':'ghost'}">${title}</button>`).join('')}</div>${grammarPage==='examples'?grammarExamplesPanel(l):'<p class="muted grammar-example-hint">Use Example sentences to illustrate a rule with a gloss, translation, and linked words.</p>'}<label for="grammarNote">${({overview:'Core ideas, word order, alignment, and the feel of the language',nouns:'Number, gender or classes, cases, articles, and pronouns',verbs:'Tense, aspect, mood, agreement, and negation',syntax:'Questions, modifiers, relative clauses, and sentence patterns',examples:'Example sentence · word-by-word gloss · translation'})[grammarPage]}</label><textarea id="grammarNote" style="min-height:350px" placeholder="Write your rules and examples here…">${esc(l.grammar[grammarPage])}</textarea><div class="hint">Freeform notes save separately from linked examples.</div><div class="grammar-save-row"><span id="grammarSaveState" class="hint" role="status"></span><button type="button" id="saveGrammarNow">Save notes now</button></div></div>`;
if(tab==='settings')html=heading('WORKSPACE MANAGEMENT','Language settings','Manage the language’s name, speakers, and settings. Back up or restore your workspace here.')+`<div class="grid"><form id="settingsForm" class="card"><div class="panel-kicker">Active language</div><h2>Language identity</h2><div class="fields"><div><label for="name">Language name</label><input id="name" required maxlength="100" value="${esc(l.name)}"></div><div><label for="autonym">Native name / autonym</label><input id="autonym" maxlength="100" value="${esc(l.autonym)}"></div><div><label for="culture">Culture / speakers</label><input id="culture" value="${esc(l.culture)}"></div><div><label for="order">Default word order</label><input id="order" list="wordOrderSuggestions" value="${esc(l.order)}" maxlength="100"><datalist id="wordOrderSuggestions">${['Undecided','SOV','SVO','VSO','VOS','OVS','OSV','Free'].map(x=>`<option value="${x}"></option>`).join('')}</datalist><p class="hint">Choose a suggestion or use your own description, such as V2 or context-dependent.</p></div><div><label for="stress">Stress rule</label><input id="stress" value="${esc(l.stress)}"></div><div class="full"><label for="description">Description / history</label><textarea id="description">${esc(l.description)}</textarea></div></div><div class="actions"><button class="primary">Save settings</button></div></form><section class="card settings-recovery"><div class="panel-kicker">Workspace files</div><h2>Backup & restore</h2><p class="hint">${backupDownloadSummary()}</p><p class="muted">Your workspace lives in this browser profile on this device. There are no accounts or cloud sync. Clearing site data can remove your languages. Download JSON before major edits or when moving to another device.</p><div class="row section-gap"><button id="export" class="primary">↓ Download workspace backup</button><button id="import">↑ Import or restore JSON</button></div><p class="hint">Preview a file, then add copies or replace the workspace. Checkpoints are also stored in this browser.</p><button data-go="tools" data-tool-open="recovery">Open recovery checkpoints <svg class="ui-arrow" viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M4 12 12 4M4 4h8v8" fill="none" stroke="currentColor" stroke-width="1.5"/></svg></button></section><section class="card settings-delete"><h3>Delete this language</h3><p class="muted" style="margin:10px 0 16px">A recovery checkpoint is saved before deletion. Find it in Linguistic tools → Recovery & export.</p><button id="deleteLanguage" class="danger">Delete language…</button></section></div>`;
if(tab==='overview'&&l.ancestry)html=`<div class="diagnostic"><strong>Descendant of ${esc(l.ancestry.parentName)}</strong><p>Created from an ordered sound-change preview. ${l.ancestry.inventoryNeedsReview?'Review the inherited inventory and phonotactics in Phonology.':''} ${l.words.filter(w=>w.inheritanceReview?.senses||w.inheritanceReview?.pronunciation).length} lexicon entries have inherited information to review.</p></div>`+html;
$('view').innerHTML=(recoveryNotice?`<div class="diagnostic"><p>${esc(recoveryNotice)}</p><button data-go="tools" data-tool-open="recovery">Open Recovery & export</button></div>`:'')+html;bindView();}
function openWord(w=null,form='',composition=null,conceptId){wordSourceResultId=w?.sourceResultId||null;const linked=w?.morphemeId&&lang().studio?.bank.find(m=>m.id===w.morphemeId&&m.dictionaryEntryId===w.id);$('wordLinkStatus').textContent=linked?'Linked morpheme '+linked.text+' · saving also updates its form, pronunciation, senses, and notes.':'';if($('wordSuggestionStatus'))$('wordSuggestionStatus').textContent='';editId=w?.id||null;$('wordTitle').textContent=w?'Edit word':'Add a word';$('word').value=w?.word||form;$('meaning').value=w?.meaning||'';$('ipa').value=w?.ipa||'';$('pos').value=w?.pos||'noun';$('wordNotes').value=w?.notes||'';mountSemanticEditor('dictionary',w||{meaning:''},conceptId);mountComposition(composition||w?.composition,w);
 $('wordInheritanceReview')?.remove();
 if(w?.inheritanceReview?.senses||w?.inheritanceReview?.pronunciation)$('wordLinkStatus').insertAdjacentHTML('afterend',`<div id="wordInheritanceReview" class="diagnostic">
  <strong>Inherited entry</strong><p>${esc(w.inheritanceReview.pronunciation||'Review the inherited meanings, concept links and examples for this language.')}</p>
  <label class="row"><input id="markInheritedReviewed" type="checkbox" class="list-check"> Mark inherited information as reviewed when saving</label>
 </div>`);
 $('wordNotesSection').open=false;$('wordNotesSection').querySelector('summary').textContent=w?.notes?'Notes / etymology · saved':'Notes / etymology';$('wordDialog').querySelectorAll('details[data-lexical-disclosure]').forEach(section=>section.open=false);bindWordSpelling();mountFormSuggestions($('wordDialog'),'word','ipa','wordSuggestionStatus');mountAssignmentShape($('wordDialog'),'dictionary',w);showProtectedDialog($('wordDialog'),$('cancelWord'));}
function download(data,name,type){const url=URL.createObjectURL(new Blob([data],{type}));const a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}
function backupDownloadSummary(){try{const when=localStorage.getItem(key+'.backup-download-started');return when?'Last workspace backup download started: '+esc(new Date(when).toLocaleString())+'.':'No workspace backup download has been recorded in this browser.';}catch{return 'Backup download history is unavailable in this browser.';}}
function exportAll(){
 download(JSON.stringify(WorkspaceCore.pack(state)),'conlang-studio-workspace-'+new Date().toISOString().slice(0,10)+'.json','application/json');
 try{localStorage.setItem(key+'.backup-download-started',new Date().toISOString());}catch{}
 toast('Workspace backup download started');
}
if($('exportUnsaved'))$('exportUnsaved').onclick=()=>{
 if(!failedWorkspace)return;
 download(JSON.stringify(WorkspaceCore.pack(failedWorkspace)),'conlang-unsaved-workspace.json','application/json');
 toast('Unsaved workspace download started');
};

function focusSavedWord(id){
 const entry=id&&[...$('view').querySelectorAll('[data-edit]')].find(button=>button.dataset.edit===id);
 (entry||$('addWord')||$('view').querySelector('h1'))?.focus();
}
function bindView(){if($('addWord'))$('addWord').onclick=()=>openWord();bindLexicon();if($('saveGrammarNow'))$('saveGrammarNow').onclick=()=>flushGrammarNotes();if($('grammarSaveState'))updateGrammarSaveState();if($('grammarNote'))$('grammarNote').oninput=e=>{queueGrammarNote(lang().id,grammarPage,e.target.value)};if($('settingsForm'))$('settingsForm').onsubmit=async e=>{e.preventDefault();if(!$('name').value.trim()){toast('Enter a language name.');$('name').focus();return;}const next=clone(state),owner=next.languages.find(l=>l.id===lang().id);for(const id of ['name','culture','order','stress','description'])owner[id]=$(id).value.trim();const autonym=$('autonym').value.trim();if(autonym)owner.autonym=autonym;else delete owner.autonym;try{await commitWorkspace(next);render();$('settingsForm').querySelector('button[type=submit],button:not([type])').focus();toast('Language settings saved')}catch(error){toast(error.message)}};if($('export'))$('export').onclick=exportAll;if($('import'))$('import').onclick=openWorkspaceImport;if($('csv'))$('csv').onclick=()=>download(WorkspaceCore.csv(Semantics.csvRows(lang(),'dictionary')),'dictionary.csv','text/csv;charset=utf-8');if($('deleteLanguage'))$('deleteLanguage').onclick=async()=>{
 const owner=lang();
 if(!confirm(`Delete “${owner.name}” and all of its words? A recovery checkpoint will be saved first.`))return;
 try{
  if(storageBlocked)throw Error('Resolve workspace recovery before deleting a language.');
  await checkpointBefore('Before deleting '+owner.name);
  const next=clone(state);
  next.languages=next.languages.filter(l=>l.id!==owner.id);
  if(!next.languages.length)next.languages=[newBlankLanguage('Untitled language')];
  next.selected=next.languages[0].id;
  await commitWorkspace(next);
  labResults=[];
  render();
  toast('Language deleted. Recovery checkpoint saved.');
 }catch(error){toast(error.message);}
};}

function editorHasUnsavedChanges(){if(tab==='sounds'&&document.querySelector('[data-react-phonology]'))return false;if(typeof assignmentWeightsDirty==='function'&&assignmentWeightsDirty())return true;
 const fields=document.querySelectorAll('#sharedInventoryText,#sharedPatternsForm input[type=checkbox],#weightsForm [data-weight],#constraintForm textarea,#unitsForm textarea,#settingsForm input,#settingsForm textarea,#settingsForm select,#baseMappingsForm [data-spelling-index]');
 const fieldChanged=[...fields].some(input=>input.type==='checkbox'?input.checked!==input.defaultChecked:input.tagName==='SELECT'
  ?[...input.options].some(option=>option.selected!==option.defaultSelected)
  :input.value!==input.defaultValue);
 const ordered=[...document.querySelectorAll('.ordered-editor[data-baseline]')].some(editor=>editorChanged(editor.id));
 const paradigm=$('paradigmChoice')&&development().paradigms.find(d=>d.id===$('paradigmChoice').value);
 const paradigmChanged=$('paradigmName')&&($('paradigmName').value!==(paradigm?.name||'')||$('paradigmKind').value!==(paradigm?.kind||'inflection'));
 return fieldChanged||ordered||paradigmChanged||$('inventoryChartForm')?.dataset?.dirty==='true'||!!($('chartSound')?.value||$('chartUnits')?.value);
}
function canLeaveEditor(){
 if(!editorHasUnsavedChanges())return true;
 if(!confirm('Leave this editor and discard its unsaved changes?'))return false;
 if(typeof discardAssignmentWeights==='function')discardAssignmentWeights();
 return true;
}
document.addEventListener('click',e=>{
 const target=e.target.closest('button[data-tab],button[data-go],button[data-lab-page],button[data-sound-page],button[data-sound-open-lab],button[data-tool-page],button[data-grammar]');
 if(target&&(target.dataset.tab!==tab)&&!canLeaveEditor()){e.preventDefault();e.stopImmediatePropagation();}
},true);
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.tab||b.dataset.go)navigateSection(b);if(b.dataset.edit)openWord(lang().words.find(w=>w.id===b.dataset.edit));if(b.dataset.grammar){grammarPage=b.dataset.grammar;render();$('grammarTabs').querySelector('[aria-pressed="true"]').focus();}},true);
$('language').onchange=e=>{if(!canLeaveEditor()){e.target.value=lang().id;return;}state.selected=e.target.value;labResults=[];render();$('language').focus()};
$('newLanguage').onclick=()=>{$('newName').value='';showProtectedDialog($('languageDialog'),$('cancelLanguage'));};
$('languageForm').onsubmit=async e=>{
 e.preventDefault();
 const name=$('newName').value.trim();
 if(!name){showEditorError('Enter a language name.',$('languageDialog'));return;}
 if(!canLeaveEditor())return;
 try{
  WorkspaceCore.checkLanguageCount(state.languages.length+1);
  const l=newBlankLanguage(name),next={...state,languages:[...state.languages,l],selected:l.id};
  await commitWorkspace(next);
  labResults=[];tab='overview';$('languageDialog').close();render();
 }catch(error){showEditorError(error.message,$('languageDialog'));}
};
$('wordForm').onsubmit=async e=>{e.preventDefault();try{const word=$('word').value.trim(),meaning=$('meaning').value.trim();if(!word||!meaning){showEditorError(word?'Enter a primary meaning.':'Enter a written form.',$('wordDialog'));return;}const w={...(lang().words.find(w=>w.id===editId)||{}),...(wordSourceResultId?{sourceResultId:wordSourceResultId}:{}),id:editId||uid(),word,meaning,ipa:$('ipa').value.trim(),pos:$('pos').value.trim(),notes:$('wordNotes').value.trim(),...semanticFormFields('dictionary'),...assignmentShapeFields('dictionary')};Object.assign(w,editorFormProvenance($('wordDialog'),w,w.word,w.ipa,!!editId));const composition=readComposition(w);if(composition)w.composition=composition;else delete w.composition;
 if($('markInheritedReviewed')?.checked)delete w.inheritanceReview;
 if(!Semantics.validPos(w.pos))throw Error('Enter a part of speech or word class.');if(!editId){const plan=AdditionReview.ingestManual(lang(),w,{destination:wordSourceResultId?'dictionary':'word',uid});await persistAdditionPlan(plan);$('wordDialog').close();render();focusSavedWord();toast(additionMessage(plan));return;}const words=clone(lang().words),i=words.findIndex(word=>word.id===editId);if(i>=0)words[i]=w;else words.push(w);const bank=w.morphemeId&&lang().studio?MorphemeLinks.syncFromWord(lang(),w):null;await commitLexicalChange({words,...(bank?{bank}:{})});$('wordDialog').close();render();focusSavedWord(w.id);toast('Word saved to lexicon')}catch(error){showEditorError(error.message,$('wordDialog'));}};$('exportSide').onclick=exportAll;
$('importFile').onchange=previewWorkspaceImport;
