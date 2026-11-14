'use strict';

const dialogDrafts=new WeakMap(),dialogSubmissions=new WeakMap();
function dialogValues(dialog){
 return JSON.stringify([...dialog.querySelectorAll('input:not([data-view-only]), textarea, select:not([data-view-only])')].map(field=>{
  if(field.type==='checkbox'||field.type==='radio')return field.checked;
  if(field.multiple)return [...field.selectedOptions].map(option=>option.value);
  return field.value;
 }));
}
function rememberDialog(dialog){
 dialogDrafts.set(dialog,dialogValues(dialog));
 if(dialog.formSuggestionFields)dialog.formSuggestionBaseline=dialog.formSuggestionFields.map(field=>field.value.trim());
 const composition=dialog.querySelector('#wordComposition');
 if(composition)composition.initialForm={text:$('word').value,ipa:$('ipa').value};
}
function dialogHasDraft(dialog){
 return dialogDrafts.has(dialog)&&dialogDrafts.get(dialog)!==dialogValues(dialog);
}
function showEditorError(message,dialog=document.querySelector('dialog[open]')){
 const alert=dialog?.querySelector('[data-editor-error]');
 if(alert){
  alert.textContent=message;alert.hidden=false;
  alert.focus();
 }
 else toast(message);
}
function showProtectedDialog(dialog,cancel){
 const opener=document.activeElement;
 dialog.addEventListener('close',()=>{if(opener?.isConnected&&document.activeElement===document.body)opener.focus();},{once:true});
 const form=dialog.querySelector('form'),original=form.onsubmit;
 if(dialogSubmissions.get(form)!==original){
  form.onsubmit=async event=>{
   event.preventDefault();
   if(dialog.dataset.saving)return;
   dialog.dataset.saving='true';
   const submit=event.submitter||form.querySelector('button:not([type]),button[type="submit"]');
   const alert=form.querySelector('[data-editor-error]');
   if(alert)alert.hidden=true;
   if(submit)submit.disabled=true;
   cancel.disabled=true;
   try{await original.call(form,event);}
   catch(error){showEditorError(error.message,dialog);}
   finally{
    delete dialog.dataset.saving;
    if(submit)submit.disabled=false;
    cancel.disabled=false;
   }
  };
  dialogSubmissions.set(form,form.onsubmit);
 }
 let alert=form.querySelector('[data-editor-error]');
 if(!alert){
  form.insertAdjacentHTML('beforeend','<p class="diagnostic" data-editor-error tabindex="-1" hidden></p>');
  alert=form.querySelector('[data-editor-error]');
 }
 alert.hidden=true;
 const canClose=()=>!dialog.dataset.saving&&(!dialogHasDraft(dialog)||confirm('Discard the unsaved changes in this editor?'));
 cancel.onclick=()=>{if(canClose())dialog.close();};
 dialog.oncancel=event=>{if(!canClose())event.preventDefault();};
 rememberDialog(dialog);
 dialog.showModal();
}
function warnBeforeLeaving(event){
 if(!(typeof grammarNotesPending==='function'&&grammarNotesPending())&&!pendingWorkspaceWrites&&!failedWorkspace&&!editorHasUnsavedChanges()&&![...document.querySelectorAll('dialog[open]')].some(dialogHasDraft))return;
 event.preventDefault();
 event.returnValue='';
}
window.addEventListener?.('beforeunload',warnBeforeLeaving);

document.addEventListener('invalid',event=>{
 const field=event.target;
 if(!field.closest('.lexical-dialog'))return;
 for(let details=field.closest('details');details;details=details.parentElement.closest('details'))details.open=true;
},true);
