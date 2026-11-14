'use strict';

function workflowSelect(label,id,choices,value='',attribute=''){
 return `<label for="${id}">${esc(label)}<select id="${id}" ${attribute}>${choices.map(([key,name])=>
  `<option value="${esc(key)}" ${String(key)===value?'selected':''}>${esc(name)}</option>`).join('')}</select></label>`;
}
function workflowText(value){
 return String(value??'').normalize('NFC').toLocaleLowerCase().trim();
}
function filterWorkflowRows(table,predicate){
 if(!table)return;
 const generic=table.dataset.tableControls!=='manual';
 for(const row of table.tBodies[0].rows){
  const hidden=!predicate(row);
  row.dataset.workflowHidden=String(hidden);
  if(!generic)row.hidden=hidden;
 }
 table.dispatchEvent(new Event('table-value-saved',{bubbles:true}));
}

function searchablePicker(label, choices){
 return `<div class="searchable-picker">
  <label class="hint">Search ${esc(label)}<input type="search" data-picker-search data-view-only autocomplete="off"></label>
  <p class="hint" data-picker-status role="status"></p>${choices}
 </div>`;
}
function refreshPicker(picker){
 const query=workflowText(picker.querySelector('[data-picker-search]').value);
 const select=picker.querySelector('select');
 const entries=select?[...select.options]:[...picker.querySelectorAll('[data-picker-choice]')];
 let matched=0,selected=0;
 for(const entry of entries){
  const input=select?entry:entry.querySelector('input');
  const chosen=select?input.selected:input.checked;
  const matches=workflowText(entry.textContent).includes(query);
  if(chosen&&input.value)selected++;
  if(matches&&input.value)matched++;
  entry.hidden=!!query&&!matches&&!chosen&&!!input.value;
 }
 picker.querySelector('[data-picker-status]').textContent=query
  ? matched+' matches · '+selected+' selected'
  : selected?selected+' selected':'';
}
document.addEventListener('input',event=>{
 if(event.target.matches('[data-picker-search]'))refreshPicker(event.target.closest('.searchable-picker'));
});
document.addEventListener('change',event=>{
 const picker=event.target.closest('.searchable-picker');
 if(picker&&event.target.matches('select,input[type="checkbox"]'))refreshPicker(picker);
});

function matchesLinkFilter(filter,linked){
 return !filter||(filter==='yes')===!!linked;
}
const conceptLinkChoices=[['','Any concept link'],['yes','Concept linked'],['no','Concept unlinked']];

function orderedLookup(label){
 return `<div class="ordered-lookup section-gap"><label class="hint">Find ${esc(label)}
  <input type="search" data-ordered-lookup data-view-only autocomplete="off"></label>
  <p class="hint" role="status"></p></div>`;
}
function refreshOrderedLookup(input){
 const box=input.closest('[data-ordered-group]'),query=workflowText(input.value);
 let count=0;
 for(const row of box.querySelectorAll('[data-ordered-item]')){
  if(row.closest('[data-ordered-group]')!==box)continue;
  const values=[...row.querySelectorAll('input:not([data-view-only]),select,textarea')].map(field=>field.value);
  const match=!!query&&workflowText([row.textContent,...values].join(' ')).includes(query);
  row.classList.toggle('ordered-lookup-match',match);
  if(match)count++;
 }
 input.closest('.ordered-lookup').querySelector('[role="status"]').textContent=query
  ? count+' matches highlighted in working order':'';
}
document.addEventListener('input',event=>{
 if(event.target.matches('[data-ordered-lookup]'))refreshOrderedLookup(event.target);
});
