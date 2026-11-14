'use strict';

const sectionNames={
 overview:'Overview',syntax:'Syntax',sounds:'Phonology',lab:'Morphology',grammar:'Grammar',
 lexicon:'Lexicon',semantics:'Semantics',orthography:'Orthography',tools:'Linguistic tools',settings:'Language settings'
};

function renderNavigation(){
 window.AtelierControls.releaseFilters();
 $('view').dataset.section=tab;
 $('workspaceNav').querySelectorAll('[data-tab]').forEach(button=>{
  const active=button.dataset.tab===tab;
  button.classList.toggle('active',active);
  if(active)button.setAttribute('aria-current','page');
  else button.removeAttribute('aria-current');
 });
 $('breadcrumb').textContent=sectionNames[tab];
 $('workspaceMenuCurrent').textContent=sectionNames[tab];
}
function focusViewButton(previous,attribute){
 const match=[...$('view').querySelectorAll('button['+attribute+']')].find(button=>button.getAttribute(attribute)===previous.getAttribute(attribute));
 match?.focus();
}
function restoreActionFocus(previous){
 const view=$('view');
 let target=previous?.id?$(previous.id):null;
 if(!target&&previous?.type==='submit'&&previous.form?.id){
  target=[...($(previous.form.id)?.querySelectorAll('button')||[])].find(button=>button.type==='submit');
 }
 if(!target&&previous?.tagName==='BUTTON'){
  const data=Object.entries(previous.dataset);
  if(data.length)target=[...view.querySelectorAll('button')].find(button=>data.every(([key,value])=>button.dataset[key]===value));
 }
 (target&&!target.disabled?target:view.querySelector('h1'))?.focus();
}
function navigateSection(button){
 const {go,section,toolOpen,concept}=button.dataset;
 const destination=button.dataset.tab||go;
 if(!Object.hasOwn(sectionNames,destination))return;
 if(go||destination!==tab){
  if(destination==='semantics')semanticBrowserForLanguage();
  if(destination==='sounds'&&section)soundPage=section;
  if(destination==='lab'&&section)labPage=section;
  if(destination==='lexicon'&&section)lexiconPage=section;
  if(destination==='semantics'&&section){
   semanticsPage=section;
   if(concept)selectedConcept=concept;
  }
  if(destination==='grammar'&&section)grammarPage=section;
  if(destination==='syntax'){if(section)syntaxPage=section;syntaxRecordId=button.dataset.syntaxRecord||'';}
  if(destination==='tools'&&(toolOpen||section))toolPage=toolOpen||section;
  tab=destination;
  render();
 }
 window.AtelierControls.closeMenu();
 window.AtelierControls.closeHelp();
 const heading=$('view').querySelector(concept?'h2':'h1');
 heading?.setAttribute('tabindex','-1');
 heading?.focus({preventScroll:true});
 if(concept)heading?.scrollIntoView({block:'nearest'});
 else window.scrollTo(0,0);
}

function closeWorkspaceMenuOnEscape(event){
 const menu=$('workspaceMenu');
 if(event.key!=='Escape'||menu.getAttribute('aria-expanded')!=='true'||!menu.getClientRects().length)return;
 window.AtelierControls.closeMenu();
 menu.focus();
 event.preventDefault();
}
$('workspaceNav').addEventListener('keydown',closeWorkspaceMenuOnEscape);
$('workspaceMenu').addEventListener('keydown',closeWorkspaceMenuOnEscape);
