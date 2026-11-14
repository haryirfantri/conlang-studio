/* Progressive enhancement covers every current and dynamically inserted table. */
'use strict';
(()=>{
const preferences=new Map(),enhanced=new WeakSet(),scrollRegions=new Map();let serial=0;
const scrollObserver=new ResizeObserver(entries=>{
 for(const {target} of entries)updateScrollRegion(target.matches('table')?target.closest('.table-wrap'):target);
});
function updateScrollRegion(wrapper){
 const region=scrollRegions.get(wrapper);
 if(!region)return;
 const scrollable=wrapper.clientWidth>0&&wrapper.scrollWidth>wrapper.clientWidth+1;
 region.hint.hidden=!scrollable;
 if(scrollable){
  wrapper.tabIndex=0;
  wrapper.setAttribute('role','region');
  wrapper.setAttribute('aria-label',region.table.getAttribute('aria-label')||'Scrollable table');
  wrapper.setAttribute('aria-describedby',region.hint.id);
 }else{
  for(const attribute of ['tabindex','role','aria-label','aria-describedby'])wrapper.removeAttribute(attribute);
 }
}
function observeScrollRegion(table){
 const wrapper=table.closest('.table-wrap');
 if(!wrapper||scrollRegions.has(wrapper))return;
 const hint=el('p','hint table-scroll-hint','Scroll sideways to see all columns.');
 hint.id='table-scroll-hint-'+(++serial);
 hint.hidden=true;
 wrapper.before(hint);
 scrollRegions.set(wrapper,{table,hint});
 scrollObserver.observe(wrapper);
 scrollObserver.observe(table);
 updateScrollRegion(wrapper);
}
const el=(tag,cls,text)=>{const node=document.createElement(tag);if(cls)node.className=cls;if(text!==undefined)node.textContent=text;return node};
function enhance(table,index){
 if(table.dataset.pagination==='none'||table.dataset.pagination==='owned'||enhanced.has(table)||!table.tHead||!table.tBodies.length)return;enhanced.add(table);
 const manual=table.dataset.tableControls==='manual';
 const headers=[...table.tHead.rows[0].cells],labels=headers.map(x=>x.textContent.trim()),columns=(manual?[]:headers.map((h,i)=>({h,i,label:labels[i]})).filter(c=>c.label&&!c.h.hasAttribute('data-table-skip')&&!c.h.querySelector('input,button')&&!/^actions$/i.test(c.label)));
 if(!manual&&!columns.length)return;
 const heading=table.closest('section,article,.card')?.querySelector('h2,h3')?.textContent||'';
 const key=JSON.stringify([lang().id,tab,typeof labPage==='undefined'?'':labPage,typeof toolPage==='undefined'?'':toolPage,table.dataset.tableKey||heading,index,labels]);
 const preference=preferences.get(key)||{page:1,size:50,search:'',filters:{},sort:table.dataset.defaultSort===undefined?-1:Number(table.dataset.defaultSort),direction:1};preferences.set(key,preference);
 const id='table-view-'+(++serial);table.id=table.id||id;
 const title=table.getAttribute('aria-label')|| (table.closest('#dictionary')?'Lexicon':table.closest('#bankRows')?'Morpheme bank':heading||columns.map(c=>c.label).join(', '));table.setAttribute('aria-label',table.getAttribute('aria-label')||title);
 const controls=el('div','table-controls');controls.setAttribute('role','group');controls.setAttribute('aria-label','Sort and filter '+title);
 const search=el('input');search.type='search';search.dataset.viewOnly='';search.placeholder='Filter all columns…';search.value=preference.search;search.setAttribute('aria-label','Filter all columns in '+title);search.setAttribute('aria-controls',table.id);
 // Existing lexicon and bank search fields already provide an all-column search.
 const externalSearch=table.closest('#dictionary,#bankRows,#generatedResults');if(!externalSearch)controls.append(search);
 const reset=el('button','','Reset table');reset.type='button';const status=el('span','hint');status.setAttribute('role','status');status.setAttribute('aria-live','polite');controls.append(status,reset);table.before(controls);
 const panel=el('details','table-filter-panel'),summary=el('summary','', 'Column filters'),filterCount=el('span','hint');
 const filters=el('div','table-filter-fields'),inputs=[],buttons=[];
 panel.open=!!preference.open;panel.addEventListener('toggle',()=>{preference.open=panel.open;});
 summary.append(filterCount);panel.append(summary,filters);table.before(panel);
 for(const {h,i,label} of columns){
  const field=el('label','',label),input=el('input');
  input.type='search';input.dataset.viewOnly='';input.setAttribute('aria-label','Filter '+label+' in '+title);
  input.value=preference.filters[i]||'';inputs.push(input);
  input.addEventListener('input',()=>{preference.filters[i]=input.value;resetPage();});
  field.append(input);filters.append(field);
  const button=el('button','table-sort',label+' ↕');button.type='button';button.setAttribute('aria-label','Sort by '+label);
  h.replaceChildren(button);h.scope='col';buttons.push({button,h,i,label});
  button.addEventListener('click',()=>{
   if(preference.sort===i)preference.direction*=-1;else{preference.sort=i;preference.direction=1;}
   resetPage();
  });
 }
 const rows=[...table.tBodies[0].rows];
 if(manual){controls.remove();panel.remove();}
 const pager=el('div');const anchor=table.closest('.table-wrap')||table;anchor.before(pager);
 function resetPage(){preference.page=1;apply();}
 pager.addEventListener('table-page',event=>{
  Object.assign(preference,{page:event.detail.page,size:event.detail.size});apply();
  pager.querySelector(event.detail.action==='size'?'[data-page-size]':'[data-page-jump]').focus({preventScroll:true});pager.scrollIntoView({block:'nearest'});
 });
 table.addEventListener('invalid',event=>{
  const row=event.target.closest('tr');if(!row||!row.hidden)return;
  preference.search='';preference.filters={};search.value='';inputs.forEach(input=>input.value='');row.dataset.workflowHidden='false';
  const ordered=TableData.arrange(rows.filter(node=>node.dataset.workflowHidden!=='true').map(node=>({node,values:values(node),sortValues:[...node.cells].map(cell=>cell.dataset.sortValue)})),preference);
  preference.page=Math.floor(ordered.findIndex(record=>record.node===row)/preference.size)+1;apply();event.target.focus();
 },true);
 function values(row){return [...row.cells].map((cell,i)=>columns.some(c=>c.i===i)?[...cell.childNodes].map(n=>n.nodeType===3?n.textContent:n.matches?.('select')?n.selectedOptions[0]?.textContent||n.value:n.matches?.('input,textarea')?n.value:n.textContent).join(' ').trim():'')}
 function apply(){const focused=document.activeElement;const records=rows.map(node=>({node,values:values(node),sortValues:[...node.cells].map(cell=>cell.dataset.sortValue)}));const result=PagedTable.page(records.filter(record=>record.node.dataset.workflowHidden!=='true'),preference),shown=result.rows,visible=new Set(shown.map(x=>x.node));for(const row of rows)row.hidden=!visible.has(row);const body=table.tBodies[0];for(const row of [...shown.map(x=>x.node),...rows.filter(x=>!visible.has(x))])body.append(row);
 if(body.contains(focused)&&!focused.closest('tr').hidden&&document.activeElement!==focused)focused.focus({preventScroll:true});
 const count=Object.values(preference.filters).filter(value=>value.trim()).length;filterCount.textContent=count?' · '+count+' active':'';
 status.textContent=(result.total?`${result.start+1}–${result.end} of ${result.total}`:'0')+' matching rows · '+rows.length+' total'+(result.total===0?' · No matching rows':'');
 pager.hidden=rows.length<=25;pager.innerHTML=TablePagination.markup(title,result,preference.size,'generic');reset.disabled=!preference.search&&!Object.values(preference.filters).some(Boolean)&&preference.sort<0;
 for(const {button,h,i,label} of buttons){const active=preference.sort===i;if(active)h.setAttribute('aria-sort',preference.direction===1?'ascending':'descending');else h.removeAttribute('aria-sort');button.textContent=label+(active?(preference.direction===1?' ↑':' ↓'):' ↕');}
 const kinds=new Set([...table.querySelectorAll('[data-list-select]')].map(x=>x.dataset.listSelect));for(const kind of kinds)refreshListSelection(kind);if(table.querySelector('[data-generated-select]'))refreshGeneratedSelection();table.dispatchEvent(new Event('table-visibility',{bubbles:true}));
 }
 search.addEventListener('input',()=>{preference.search=search.value;resetPage()});reset.addEventListener('click',()=>{preference.search='';preference.filters={};preference.sort=-1;preference.direction=1;search.value='';inputs.forEach(input=>input.value='');resetPage()});table.addEventListener('table-value-saved',resetPage);table.addEventListener('change',e=>{if(!e.target.matches('[data-list-select],[data-list-select-all],[data-sem-select],[data-review-select]'))apply()});apply();
}
function scan(){
 for(const [wrapper,{table,hint}] of scrollRegions){
  if(wrapper.isConnected&&wrapper.contains(table))continue;
  scrollObserver.unobserve(wrapper);scrollObserver.unobserve(table);hint.remove();scrollRegions.delete(wrapper);
 }
 document.querySelectorAll('table').forEach((table,index)=>{enhance(table,index);observeScrollRegion(table);});
}
new MutationObserver(records=>{if(records.some(record=>[...record.addedNodes,...record.removedNodes].some(node=>node.nodeType===1&&(node.matches('table')||node.querySelector('table')))))scan()}).observe(document.body,{childList:true,subtree:true});scan();
})();
