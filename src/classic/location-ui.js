'use strict';
let syntaxPage='overview',syntaxRecordId='';
const studioPageTitle=document.title;
let locationIndex=0,lastLocation='',restoringLocation=false;
function currentStudioLocation(){return {...(tab==='syntax'&&syntaxRecordId?{record:syntaxRecordId}:{}),language:lang().id,module:tab,view:({syntax:syntaxPage,sounds:soundPage,lab:labPage,lexicon:lexiconPage,semantics:semanticsPage,grammar:grammarPage,orthography:orthographyPage,tools:toolPage})[tab]||'',concept:tab==='semantics'&&semanticsPage==='details'?selectedConcept:''};}
function applyStudioLocation(route){
 if(route.language&&state.languages.some(l=>l.id===route.language))state.selected=route.language;
 tab=route.module;
 if(tab==='sounds')soundPage=route.view;if(tab==='lab')labPage=route.view;if(tab==='lexicon')lexiconPage=route.view;
 if(tab==='semantics'){semanticBrowserForLanguage();semanticsPage=route.view;selectedConcept=route.concept||selectedConcept;if(semanticsPage==='details'&&!Semantics.catalog(lang()).some(c=>c.id===selectedConcept)){semanticsPage='concepts';selectedConcept='';}}
 if(tab==='syntax'){syntaxPage=route.view;syntaxRecordId=route.record||'';}
 if(tab==='grammar')grammarPage=route.view;if(tab==='orthography')orthographyPage=route.view;if(tab==='tools')toolPage=route.view;
}
function rememberStudioLocation(replace=false){
 if(restoringLocation)return;const next=LocationState.encode(currentStudioLocation());if(!next||next===lastLocation)return;
 if(!replace)locationIndex++;history[replace?'replaceState':'pushState']({studioIndex:locationIndex},'',next);lastLocation=next;
 document.title=studioPageTitle+' · '+(sectionNames[tab]||'Workspace');
}
function initializeLocation(){const route=LocationState.parse(location.hash);if(route)applyStudioLocation(route);locationIndex=history.state?.studioIndex||0;rememberStudioLocation(true);}
let locationTimer;
function scheduleLocationUpdate(){clearTimeout(locationTimer);locationTimer=setTimeout(()=>rememberStudioLocation(),0);}
document.addEventListener('click',e=>{if(e.target.closest('[data-tab],[data-go],[data-lab-page],[data-sound-page],[data-grammar],[data-sem-page],[data-sem-concept],[data-sem-return],[data-tool-page],[data-orthography-page]'))scheduleLocationUpdate();});
$('language').addEventListener('change',scheduleLocationUpdate);
window.addEventListener('popstate',event=>{
 const route=LocationState.parse(location.hash);if(!route)return;
 if(restoringLocation){restoringLocation=false;return;}
 if(!canLeaveEditor()){
  const target=event.state?.studioIndex;
  if(Number.isInteger(target)&&target!==locationIndex){restoringLocation=true;history.go(locationIndex-target);}else history.pushState({studioIndex:locationIndex},'',lastLocation);
  return;
 }
 locationIndex=event.state?.studioIndex||0;applyStudioLocation(route);render();lastLocation=LocationState.encode(currentStudioLocation());
 const heading=$('view').querySelector(route.concept?'h2':'h1');heading?.setAttribute('tabindex','-1');heading?.focus();document.title=studioPageTitle+' · '+sectionNames[tab];window.AtelierControls.closeMenu();
});

new MutationObserver(scheduleLocationUpdate).observe($('view'),{childList:true});

async function openSyntaxRecord(view,id){
 const collection={frames:'predicateFrames',examples:'exampleAnalyses'}[view];
 if(!collection||!lang().syntax?.[collection]?.some(r=>r.id===id))return false;
 if(!canLeaveEditor()||!await flushGrammarNotes())return false;
 navigateSection({dataset:{go:'syntax',section:view,syntaxRecord:id}});rememberStudioLocation();return true;
}
document.addEventListener('click',async event=>{const button=event.target.closest('[data-open-syntax]');if(!button)return;if(button.dataset.syntaxLanguage!==lang().id){toast('The language changed. Reopen the Lexicon entry.');return;}const dialog=button.closest('dialog');if(await openSyntaxRecord(button.dataset.openSyntax,button.dataset.syntaxId))dialog?.close();});
