'use strict';

let openEntryPicker;
const entryPickerParts=new WeakMap();

function entryPicker({id,label,empty,clear,choices,value,field}){
 const selected=choices.find(choice=>choice.id===value);
 return `<div class="entry-picker" data-entry-picker data-empty="${esc(empty)}">
  <label for="${id}-query">${esc(label)}</label>
  <input type="hidden" data-entry-value ${field} value="${esc(selected?.id||'')}">
  <div class="entry-picker-selection">
   <span id="${id}-selection" data-entry-selection>${esc(selected?selected.label+' · '+selected.detail:empty)}</span>
   <button type="button" data-entry-clear ${selected?'':'hidden'}>${esc(clear)}</button>
  </div>
  <input type="text" id="${id}-query" data-entry-query data-view-only role="combobox"
   aria-autocomplete="list" aria-expanded="false" aria-controls="${id}-options"
   aria-describedby="${id}-selection" autocomplete="off" spellcheck="false" placeholder="Type to search">
  <div data-entry-popup hidden>
   <div id="${id}-options" class="entry-picker-options" role="listbox" aria-label="${esc(label)}"></div>
   <p class="hint" data-entry-results role="status"></p>
  </div>
  <span class="visually-hidden" data-entry-announcement role="status"></span>
  <template>${choices.map((choice,index)=>`<div role="option" id="${id}-option-${index}" data-entry-option="${esc(choice.id)}"
   aria-selected="false"><strong>${esc(choice.label)}</strong><span>${esc(choice.detail)}</span></div>`).join('')}</template>
 </div>`;
}

function pickerParts(picker){
 if(!entryPickerParts.has(picker)){
  const list=picker.querySelector('[role="listbox"]'),template=picker.querySelector('template');
  entryPickerParts.set(picker,{
   field:picker.querySelector('[data-entry-value]'),query:picker.querySelector('[data-entry-query]'),
   popup:picker.querySelector('[data-entry-popup]'),results:picker.querySelector('[data-entry-results]'),
   list,template,options:[],visible:[],active:null
  });
 }
 return entryPickerParts.get(picker);
}

function setEntryPicker(field,value){
 const picker=field.closest('[data-entry-picker]'),parts=pickerParts(picker);
 const option=[...parts.template.content.children].find(item=>item.dataset.entryOption===value);
 const next=option?.dataset.entryOption||'',changed=field.value!==next;
 field.value=next;
 const summary=option
  ? [...option.children].map(child=>child.textContent).join(' · ')
  : picker.dataset.empty;
 picker.querySelector('[data-entry-selection]').textContent=summary;
 picker.querySelector('[data-entry-clear]').hidden=!next;
 if(changed){
  picker.querySelector('[data-entry-announcement]').textContent=summary;
  field.dispatchEvent(new Event('change',{bubbles:true}));
 }
}

function activateEntryOption(parts,option){
 parts.active?.classList.remove('is-active');
 parts.active=option;
 if(option){
  option.classList.add('is-active');
  parts.query.setAttribute('aria-activedescendant',option.id);
  option.scrollIntoView({block:'nearest'});
 }else parts.query.removeAttribute('aria-activedescendant');
}

function filterEntryPicker(parts){
 const term=workflowText(parts.query.value);activateEntryOption(parts,null);
 const matches=parts.options.filter(({text})=>text.includes(term));
 parts.visible=matches.slice(0,50).map(({option})=>{const node=option.cloneNode(true);node.setAttribute('aria-selected',String(node.dataset.entryOption===parts.field.value));return node;});
 parts.list.replaceChildren(...parts.visible);
 parts.results.textContent=matches.length>50?'Showing 50 of '+matches.length+' results. Refine your search; concept IDs are searchable.':matches.length?matches.length+(matches.length===1?' result':' results'):'No matching results';
}

function closeEntryPicker(picker){
 if(!picker)return;
 const parts=pickerParts(picker);
 parts.popup.hidden=true;
 parts.query.value='';
 parts.query.setAttribute('aria-expanded','false');
 activateEntryOption(parts,null);
 if(openEntryPicker===picker)openEntryPicker=null;
}
function showEntryPicker(picker){
 if(openEntryPicker!==picker)closeEntryPicker(openEntryPicker);
 openEntryPicker=picker;
 const parts=pickerParts(picker);
 if(!parts.options.length&&parts.template.content.childElementCount){
  parts.options=[...parts.template.content.children].map(option=>({
   option,text:workflowText([...option.children].map(child=>child.textContent).join(' ')+' '+option.dataset.entryOption)
  }));
 }
 parts.popup.hidden=false;
 parts.query.setAttribute('aria-expanded','true');
 filterEntryPicker(parts);
 return parts;
}
function chooseEntryOption(picker,value){
 const {field,query}=pickerParts(picker);
 setEntryPicker(field,value);
 closeEntryPicker(picker);
 query.focus();
}

document.addEventListener('pointerdown',event=>{
 if(event.target.closest('[data-entry-option]'))event.preventDefault();
 if(openEntryPicker&&!openEntryPicker.contains(event.target))closeEntryPicker(openEntryPicker);
});
document.addEventListener('focusin',event=>{
 if(openEntryPicker&&!openEntryPicker.contains(event.target))closeEntryPicker(openEntryPicker);
});
document.addEventListener('click',event=>{
 const picker=event.target.closest('[data-entry-picker]');
 if(!picker)return;
 const option=event.target.closest('[data-entry-option]');
 if(option)chooseEntryOption(picker,option.dataset.entryOption);
 else if(event.target.closest('[data-entry-clear]'))chooseEntryOption(picker,'');
 else if(event.target.matches('[data-entry-query]')&&openEntryPicker!==picker)showEntryPicker(picker);
});
document.addEventListener('input',event=>{
 if(event.target.matches('[data-entry-query]'))showEntryPicker(event.target.closest('[data-entry-picker]'));
});
document.addEventListener('keydown',event=>{
 const picker=event.target.closest('[data-entry-picker]');
 if(!picker||event.isComposing)return;
 if(event.key==='Escape'&&openEntryPicker===picker){
  event.preventDefault();
  event.stopPropagation();
  closeEntryPicker(picker);
  pickerParts(picker).query.focus();
  return;
 }
 if(!event.target.matches('[data-entry-query]'))return;
 if(event.key==='Enter'){
  event.preventDefault();
  const {active,visible}=openEntryPicker===picker?pickerParts(picker):showEntryPicker(picker);
  if(active)chooseEntryOption(picker,active.dataset.entryOption);
  else if(visible.length)activateEntryOption(pickerParts(picker),visible[0]);
 }
 if(event.key==='ArrowDown'||event.key==='ArrowUp'){
  event.preventDefault();
  const parts=openEntryPicker===picker?pickerParts(picker):showEntryPicker(picker);
  const index=parts.visible.indexOf(parts.active),last=parts.visible.length-1;
  const next=event.key==='ArrowDown'?Math.min(index+1,last):index<0?last:Math.max(index-1,0);
  activateEntryOption(parts,parts.visible[next]||null);
 }
},true);
document.addEventListener('close',event=>{
 if(openEntryPicker&&event.target.contains(openEntryPicker))closeEntryPicker(openEntryPicker);
},true);
