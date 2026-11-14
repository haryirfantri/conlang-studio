'use strict';

function backupId(value){
 return typeof value==='string'&&!!value.trim();
}
function uniqueBackupId(ids,id,message){
 if(ids.has(id))throw Error(message);
 ids.add(id);
}
function readWorkspaceBackup(text){
 let raw;
 try{raw=JSON.parse(text);}catch{throw Error('This file is not valid JSON. Choose a workspace or language JSON exported by Conlang Studio.');}
 const single=raw?.format==='conlang-studio-language';
 const data=WorkspaceCore.unpack(single?{version:raw.version,languages:[raw.language]}:raw);
 const languageIds=new Set();
 const languages=data.languages.map(source=>{
  if(!source||typeof source.name!=='string'||!source.name.trim()||!Array.isArray(source.words)){
   throw Error('Each language must have a name and a lexicon list.');
  }
  try{
   const fresh=makeLanguage(source.name),wordIds=new Set();
   const language={...fresh,...source,id:backupId(source.id)?source.id:fresh.id};
   uniqueBackupId(languageIds,language.id,'Duplicate language identifiers.');
   if(!source.lab)delete language.lab;
   if(!source.soundMigration)delete language.soundMigration;
   if(source.vocabulary===undefined)delete language.vocabulary;
   for(const field of ['culture','description','order','stress']){
    if(typeof language[field]!=='string')throw Error('Invalid language settings.');
   }
   if(source.grammar!==undefined&&(!source.grammar||typeof source.grammar!=='object'||Array.isArray(source.grammar)
    ||Object.values(source.grammar).some(value=>typeof value!=='string')))throw Error('Grammar notes must be text.');
   language.grammar={...fresh.grammar,...source.grammar};
   language.words=source.words.map(word=>{
    if(!word||typeof word.word!=='string'||typeof word.meaning!=='string')throw Error('A lexicon entry needs a written form and a meaning.');
    const id=backupId(word.id)?word.id:uid();
    uniqueBackupId(wordIds,id,'Duplicate lexicon entry identifiers.');
    return {...word,id,ipa:typeof word.ipa==='string'?word.ipa:'',pos:typeof word.pos==='string'?word.pos:'other',notes:typeof word.notes==='string'?word.notes:''};
   });
   return upgradeWorkspace({languages:[language]}).languages[0];
  }catch(error){
   const reason=error instanceof TypeError?'A saved record has a missing or invalid field.':error.message;
   throw Error(source.name+' — '+reason);
  }
 });
 return {single,languages,selected:languages.some(l=>l.id===data.selected)?data.selected:languages[0].id};
}

function planWorkspaceImport(backup,current,mode){
 if(mode==='replace'){
  if(backup.single)throw Error('Choose a full workspace backup to replace the workspace.');
  return {version:WorkspaceCore.SCHEMA_VERSION,languages:clone(backup.languages),selected:backup.selected};
 }
 if(mode!=='merge')throw Error('Choose how to import the backup.');
 WorkspaceCore.checkLanguageCount(current.languages.length+backup.languages.length);
 const copies=clone(backup.languages);
 const languageIds=new Map(copies.map(language=>[language.id,uid()]));
 const wordIds=new Map(copies.map(language=>[language.id,new Map(language.words.map(word=>[word.id,uid()]))]));
 for(const language of copies){
  const ids=wordIds.get(language.id),parentId=language.ancestry?.parentId;
  const syntaxImport=typeof SyntaxCore!=='undefined'?SyntaxCore.prepareImport(language,ids,uid):null;
  language.id=languageIds.get(language.id);
  language.name+=' (imported)';
  for(const word of language.words){
   word.id=ids.get(word.id);
   const parentWords=wordIds.get(parentId);
   if(parentWords?.has(word.etymology?.sourceEntryId))word.etymology.sourceEntryId=parentWords.get(word.etymology.sourceEntryId);
  }
  if(languageIds.has(parentId))language.ancestry.parentId=languageIds.get(parentId);
  MorphemeLinks.remapImportedLinks(language,ids);
  for(const example of language.grammarExamples||[])example.wordIds=example.wordIds.map(id=>ids.get(id));
  AdditionReview.remapImported(language,ids);
  validateGrammarExamples(language);
  if(typeof SyntaxCore!=='undefined')SyntaxCore.finishImport(language,syntaxImport);
 }
 return {...current,languages:[...current.languages,...copies]};
}

function openWorkspaceImport(){
 if(!canLeaveEditor())return;
 $('importFile').click();
}
function backupDialog(){
 let dialog=$('workspaceBackupDialog');
 if(!dialog){
  document.body.insertAdjacentHTML('beforeend','<dialog id="workspaceBackupDialog" aria-labelledby="workspaceBackupTitle"></dialog>');
  dialog=$('workspaceBackupDialog');
 }
 return dialog;
}
async function previewWorkspaceImport(event){
 const file=event.target.files[0];
 event.target.value='';
 if(!file)return;
 const trigger=document.activeElement,dialog=backupDialog();
 try{
  // Byte size leaves room for UTF-8 and older pretty-printed exports of localStorage data.
  if(file.size>25000000)throw Error('This file exceeds 25 MB. Export or import individual languages instead.');
  const backup=readWorkspaceBackup(await file.text()),before=WorkspaceCore.digest(state);
  const mayMerge=!storageBlocked&&state.languages.length+backup.languages.length<=WorkspaceCore.MAX_LANGUAGES;
  const mayReplace=!backup.single&&!loadedWorkspace.unavailable;
  const count=backup.languages.length;
  dialog.innerHTML=`<h2 id="workspaceBackupTitle">Preview workspace backup</h2>
   <p class="muted">${esc(file.name||'Workspace JSON')} · ${count} ${count===1?'language':'languages'}</p>
   <div class="backup-language-list"><ul>${backup.languages.map(l=>`<li><strong>${esc(l.name)}</strong> · ${l.words.length} lexicon entries · ${l.studio?.bank?.length||0} morphemes</li>`).join('')}</ul></div>
   <p><strong>Add as copies</strong> keeps the current workspace and creates separate language records.</p>
   ${mayMerge?'':`<p class="hint">${storageBlocked?'Resolve local storage recovery before adding copies.':'Adding these copies would exceed the 100-language limit.'}</p>`}
   ${mayReplace?`<fieldset class="word-status"><legend>Replace workspace</legend><p>This replaces all ${state.languages.length} current language(s). The studio saves a named recovery checkpoint first.</p>
    <label class="row"><input id="approveBackupReplace" type="checkbox" class="list-check"> I want to replace my current workspace</label></fieldset>`:''}
   <p id="workspaceBackupError" class="diagnostic" role="alert" hidden></p>
   <div class="actions"><button id="cancelWorkspaceBackup">Cancel</button>
    ${mayMerge?'<button id="mergeWorkspaceBackup" class="primary">Add as copies</button>':''}
    ${mayReplace?'<button id="replaceWorkspaceBackup" class="danger" disabled>Replace workspace</button>':''}</div>`;
  $('cancelWorkspaceBackup').onclick=()=>dialog.close();
  dialog.oncancel=e=>{if($('cancelWorkspaceBackup').disabled)e.preventDefault();};
  const approve=$('approveBackupReplace');
  if(approve)approve.onchange=()=>{$('replaceWorkspaceBackup').disabled=!approve.checked;};
  const apply=mode=>async ()=>{
   const cancel=$('cancelWorkspaceBackup'),merge=$('mergeWorkspaceBackup'),replace=$('replaceWorkspaceBackup');
   const buttons=[cancel,merge,replace,approve].filter(Boolean);
   for(const button of buttons)button.disabled=true;
   try{
    if(mode==='replace'&&!approve.checked)throw Error('Confirm the replacement first.');
    if(WorkspaceCore.digest(state)!==before)throw Error('The workspace changed. Close this preview and choose the file again.');
    const next=planWorkspaceImport(backup,state,mode);
    await checkpointBefore(mode==='replace'?'Before restoring workspace JSON':'Before importing workspace JSON');
    await commitWorkspace(next,{resume:mode==='replace'&&storageBlocked});
    if(mode==='replace')resetRestoredWorkspaceView();
    dialog.close();render();
    restoreActionFocus(mode==='replace'?null:trigger);
    toast(mode==='replace'?'Workspace restored locally. Recovery checkpoint saved.':'Imported '+count+' language(s) as copies. Recovery checkpoint saved.');
   }catch(error){
    $('workspaceBackupError').textContent=error.message;
    $('workspaceBackupError').hidden=false;
    for(const button of buttons)button.disabled=false;
    if(replace)replace.disabled=!approve.checked;
   }
  };
  if(mayMerge)$('mergeWorkspaceBackup').onclick=apply('merge');
  if(mayReplace)$('replaceWorkspaceBackup').onclick=apply('replace');
 }catch(error){
  dialog.innerHTML=`<h2 id="workspaceBackupTitle">Backup could not be opened</h2><p role="alert">${esc(error.message)}</p>
   <p>Your current workspace is unchanged.</p><div class="actions"><button id="cancelWorkspaceBackup">Close</button></div>`;
  $('cancelWorkspaceBackup').onclick=()=>dialog.close();
  dialog.oncancel=null;
 }
 if(!dialog.open)dialog.showModal();
}

function resetRestoredWorkspaceView(){
 labResults=[];activeBatch=null;studioOwner='';lexiconViews.clear();tab='overview';
 generatedSelection.clear();
 for(const selection of Object.values(removalSelection))selection.clear();
}
