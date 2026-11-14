'use strict';

const lexiconViews=new Map();
let lexiconSearchTimer;
const lexiconSorts=[['word','Word'],['ipa','IPA'],['meaning','Primary meaning'],['pos','Part of speech']];
function lexiconView(language=lang()){
 if(!lexiconViews.has(language.id))lexiconViews.set(language.id,{query:'',filters:{word:'',ipa:'',meaning:'',pos:''},conceptLink:'',bankLink:'',sort:0,direction:1,page:0,size:50,open:false});
 return lexiconViews.get(language.id);
}
function lexiconIndex(language,view){
 if(view.source!==language.words||view.vocabulary!==language.vocabulary){
  const labels=new Map(Semantics.catalog(language).map(c=>[c.id,c.label]));
  view.rows=language.words.map(word=>{
   const meaning=Semantics.searchText(word);
   const concepts=(word.senses||[]).map(s=>labels.get(s.conceptId)).filter(Boolean).join(' ');
   return {word,values:[word.word+' '+(word.ipa||''),word.ipa,meaning,word.pos].map(TableData.normalize),
    search:TableData.normalize([word.word,meaning,word.notes,word.ipa,word.pos,concepts].join(' ')),
    sortValues:[word.word,word.ipa,word.meaning,word.pos]};
  });
  view.source=language.words;view.vocabulary=language.vocabulary;
  view.sorted=null;
 }
 return view.rows;
}
function lexiconMatches(language,view){
 const rows=lexiconIndex(language,view),key=view.sort+':'+view.direction;
 if(view.sorted?.key!==key)view.sorted={key,rows:rows.slice().sort((a,b)=>view.direction*TableData.compare(a.sortValues[view.sort],b.sortValues[view.sort]))};
 const bankLinks=new Set((language.studio?.bank||[]).filter(m=>m.dictionaryEntryId).map(m=>m.id+'|'+m.dictionaryEntryId));
 const query=TableData.normalize(view.query),filters=lexiconSorts.map(([id])=>TableData.normalize(view.filters[id]));
 return view.sorted.rows.filter(row=>(!query||row.search.includes(query))&&filters.every((filter,i)=>!filter||row.values[i].includes(filter))
  &&matchesLinkFilter(view.conceptLink,row.word.senses?.some(sense=>sense.conceptId))
  &&matchesLinkFilter(view.bankLink,bankLinks.has(row.word.morphemeId+'|'+row.word.id)));
}
function primaryGloss(word){
 return `<span class="lexeme-gloss">${esc(word.meaning)||'—'}</span>`;
}
function pronunciation(ipa){
 return ipa?`<span class="lexeme-ipa">/${esc(ipa)}/</span>`:'';
}
function lexemeActions(word){
 return `<div class="lexeme-actions"><button type="button" data-lexeme-details="${esc(word.id)}" aria-label="Details for ${esc(word.word)}">Details</button>
  <button type="button" data-edit="${esc(word.id)}" aria-label="Edit ${esc(word.word)}">Edit</button>
  <button type="button" data-remove-list="dictionary" data-remove-mode="single" data-remove-id="${esc(word.id)}" aria-label="Remove ${esc(word.word)}">Remove</button></div>`;
}
function lexemeReview(word){
 return word.composition?.review||word.composition?.forms.some(f=>f.review)||word.inheritanceReview?.senses||word.inheritanceReview?.pronunciation;
}
function lexiconPanel(language){
 const view=lexiconView(language);
 return `<section class="card lexicon-panel">
  <div class="lexicon-toolbar"><div class="lexicon-search"><label for="search">Search lexicon</label>
   <input id="search" type="search" aria-describedby="lexiconSearchHint" placeholder="Search vocabulary…" value="${esc(view.query)}">
   <span class="hint" id="lexiconSearchHint">Search words, IPA, meanings, concepts, notes and examples.</span></div>
   <div><label for="lexiconSort">Sort by</label><select id="lexiconSort">${lexiconSorts.flatMap(([,label],i)=>[1,-1].map(direction=>`<option value="${i}:${direction}" ${view.sort===i&&view.direction===direction?'selected':''}>${label} · ${direction===1?'A–Z':'Z–A'}</option>`)).join('')}</select></div>
   <button id="csv" type="button">↓ Export CSV</button>
  </div>
  <div class="table-filter-panel lexicon-refine">
   <button type="button" id="lexiconFilterToggle" class="filter-toggle" aria-expanded="${view.open}" aria-controls="lexiconFilters">Advanced filters<span id="lexiconFilterCount"></span></button>
   <div id="lexiconFilters" class="table-filter-fields ${view.open?'':'hidden'}">  <div class="fields section-gap">
   ${workflowSelect('Concept link','lexiconConceptLink',conceptLinkChoices,view.conceptLink)}
   ${workflowSelect('Morpheme Bank link','lexiconBankLink',[['','Any bank link'],['yes','Linked to Morpheme Bank'],['no','Unlinked to Morpheme Bank']],view.bankLink)}
  </div>
${lexiconSorts.map(([key,label])=>`<label>${label}<input type="search" data-lexicon-filter="${key}" value="${esc(view.filters[key])}"></label>`).join('')}</div>
  </div>
  <div class="lexicon-status"><p id="entryCount" class="hint" tabindex="-1" role="status" aria-live="polite"></p><button type="button" id="resetLexicon">Clear search & filters</button></div>
  <details id="lexiconManage" class="table-filter-panel"><summary>Manage entries <span id="lexiconSelected" class="hint"></span></summary>
   ${removalToolbar('dictionary',true)}
  </details>
  <div id="lexiconPagination"></div>
  <div id="lexiconEmpty" class="empty" hidden></div>
  <div id="dictionary" class="table-wrap"><table class="lexicon-table" role="table" aria-label="Lexicon entries" data-table-controls="manual" data-pagination="owned">
   <thead role="rowgroup"><tr role="row">
    <th role="columnheader" scope="col" class="lexicon-check">${selectionHeading('dictionary',[],true)}</th>
    ${[[0,'Word & pronunciation'],[2,'Primary meaning'],[3,'Part of speech']].map(([i,label])=>`<th scope="col" role="columnheader"><button class="table-sort" type="button" data-lexicon-sort="${i}">${label}</button></th>`).join('')}
    <th scope="col" role="columnheader">Actions</th>
   </tr></thead><tbody id="lexiconRows" role="rowgroup"></tbody>
  </table></div>

 </section>`;
}
function lexiconRow(word,selected){
 const count=word.senses?.length||1;
 return `<tr role="row"><td role="cell" class="lexicon-check">${selectionCell('dictionary',word.id,word.word,selected)}</td>
  <td role="cell" class="lexicon-word"><strong>${esc(word.word)}</strong>${pronunciation(word.ipa)}</td>
  <td role="cell" class="lexicon-meaning">${primaryGloss(word)}
   ${count>1||lexemeReview(word)?`<div class="lexicon-meta">${count>1?`<span class="hint">${count} senses</span>`:''}${lexemeReview(word)?'<span class="hint">Needs review</span>':''}</div>`:''}</td>
  <td role="cell" class="lexicon-pos"><span class="pill">${esc(word.pos)||'—'}</span></td>
  <td role="cell" class="lexicon-actions">${lexemeActions(word)}</td></tr>`;
}
function renderLexiconResults(){
 if(!$('lexiconRows'))return;
 const language=lang(),view=lexiconView(language),matches=lexiconMatches(language,view);
 const lexiconPageSize=view.size||50,pages=Math.max(1,Math.ceil(matches.length/lexiconPageSize));
 view.page=Math.min(pages-1,Math.max(0,view.page));
 const from=view.page*lexiconPageSize,rows=matches.slice(from,from+lexiconPageSize);
 const selected=selectedFor('dictionary'),filters=Object.values(view.filters).filter(value=>value.trim()).length;
 const hasFilters=!!(filters||view.conceptLink||view.bankLink);
 const body=$('lexiconRows'),focused=document.activeElement;
 const action=body.contains(focused)&&['data-lexeme-details','data-edit','data-remove-id','data-list-id'].find(name=>focused.hasAttribute(name));
 body.innerHTML=rows.map(row=>lexiconRow(row.word,selected)).join('');
 if(action){
  const replacement=[...body.querySelectorAll('['+action+']')].find(node=>node.getAttribute(action)===focused.getAttribute(action));
  (replacement||$('search')).focus({preventScroll:true});
 }
 $('dictionary').hidden=!rows.length;
 $('lexiconEmpty').hidden=!!rows.length;
 $('lexiconEmpty').innerHTML=language.words.length
  ?'<strong>No matching entries</strong><p>Try another search or clear the advanced filters.</p>'
  :'<strong>Your lexicon is empty</strong><p>Add a word or send generated forms from Morphology.</p><button data-go="lab" data-section="generate" type="button">Generate forms</button>';
 $('dictionary').removeAttribute('aria-busy');
 $('entryCount').classList.remove('is-pending');
 $('entryCount').textContent=matches.length
  ?`Showing ${from+1}–${from+rows.length} of ${matches.length} ${matches.length===language.words.length?'entries':`matches · ${language.words.length} total entries`}`
  :language.words.length?'0 matches · '+language.words.length+' entries':'0 entries';
 const activeFilters=filters+Number(!!view.conceptLink)+Number(!!view.bankLink);$('lexiconFilterCount').textContent=activeFilters?' · '+activeFilters+' active':'';
 $('resetLexicon').hidden=!view.query&&!hasFilters;
 $('lexiconPagination').innerHTML=TablePagination.markup('Lexicon',{page:view.page+1,pages},lexiconPageSize,'lexicon');
 for(const b of $('dictionary').querySelectorAll('[data-lexicon-sort]')){
  const active=+b.dataset.lexiconSort===view.sort,heading=b.closest('th');
  const sorted=active||(+b.dataset.lexiconSort===0&&view.sort===1);
  if(sorted)heading.setAttribute('aria-sort',view.direction===1?'ascending':'descending');
  else heading.removeAttribute('aria-sort');
  b.textContent=heading.cellIndex===1?'Word & pronunciation':lexiconSorts[+b.dataset.lexiconSort][1];
  if(heading.cellIndex===1&&view.sort===1)b.setAttribute('aria-label','Word and pronunciation, currently sorted by IPA. Sort by word');
  else b.removeAttribute('aria-label');
  b.textContent+=sorted?(view.direction===1?' ↑':' ↓'):' ↕';
 }
 $('lexiconSort').value=view.sort+':'+view.direction;
 refreshListSelection('dictionary');
}
function bindLexicon(){
 if(!$('search'))return;
 const owner=lang().id,view=lexiconView();
 const search=()=>{
  view.page=0;
  clearTimeout(lexiconSearchTimer);
  $('dictionary').setAttribute('aria-busy','true');
  $('entryCount').classList.add('is-pending');
  $('entryCount').textContent='Searching…';
  lexiconSearchTimer=setTimeout(()=>{if(tab==='lexicon'&&lang().id===owner)renderLexiconResults();},100);
 };
 $('search').oninput=e=>{view.query=e.target.value;search();};
 window.AtelierControls.bindFilters($('lexiconFilterToggle'),$('lexiconFilters'),open=>{view.open=open;});
 for(const input of $('lexiconFilters').querySelectorAll('[data-lexicon-filter]'))input.oninput=e=>{view.filters[input.dataset.lexiconFilter]=e.target.value;search();};
 for(const [id,key] of [['lexiconConceptLink','conceptLink'],['lexiconBankLink','bankLink']]){
  $(id).onchange=()=>{view[key]=$(id).value;view.page=0;renderLexiconResults();};
 }
 $('resetLexicon').onclick=()=>{
  view.conceptLink=view.bankLink=$('lexiconConceptLink').value=$('lexiconBankLink').value='';
  view.query='';$('search').value='';
  for(const input of $('lexiconFilters').querySelectorAll('[data-lexicon-filter]')){view.filters[input.dataset.lexiconFilter]='';input.value='';}
  view.page=0;renderLexiconResults();$('search').focus();
 };
 $('lexiconSort').onchange=e=>{[view.sort,view.direction]=e.target.value.split(':').map(Number);view.page=0;renderLexiconResults();};
 $('dictionary').onclick=e=>{
  const sort=e.target.closest('[data-lexicon-sort]');
  if(!sort)return;
  const index=+sort.dataset.lexiconSort;
  view.direction=view.sort===index?-view.direction:1;view.sort=index;view.page=0;renderLexiconResults();
 };
 $('lexiconPagination').addEventListener('table-page',e=>{
  view.page=e.detail.page-1;view.size=e.detail.size;renderLexiconResults();
  $('lexiconPagination').querySelector(e.detail.action==='size'?'[data-page-size]':'[data-page-jump]').focus({preventScroll:true});
  $('lexiconPagination').scrollIntoView({block:'nearest'});
 });
 renderLexiconResults();
}

function recentWords(language){
 return `<section class="card recent-words"><div class="card-head"><h2>Recent words</h2><button type="button" data-go="lexicon" data-section="entries">Browse Lexicon <svg class="ui-arrow" viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M4 12 12 4M4 4h8v8" fill="none" stroke="currentColor" stroke-width="1.5"/></svg></button></div>
  ${language.words.length?`<ul class="recent-word-list">${language.words.slice(-4).reverse().map(word=>`<li>
   <div class="recent-word-main"><strong>${esc(word.word)}</strong> ${pronunciation(word.ipa)}</div>
   <div class="recent-word-gloss">${primaryGloss(word)} ${word.pos?`<span class="pill">${esc(word.pos)}</span>`:''}</div>
   ${lexemeActions(word)}</li>`).join('')}</ul>`:'<p class="muted">Your latest entries will appear here after you add a word.</p>'}
 </section>`;
}
function syntaxLexemeLinks(language,word){
 const syntax=language.syntax;if(!syntax)return '';
 const frames=syntax.predicateFrames.filter(f=>f.wordId===word.id),exampleIds=new Set((language.grammarExamples||[]).filter(e=>e.wordIds.includes(word.id)).map(e=>e.id));
 const analyses=syntax.exampleAnalyses.filter(a=>a.tokens.some(t=>t.wordId===word.id)||exampleIds.has(a.grammarExampleId));
 return `<section class="section-gap"><h3>Syntax links</h3><p class="hint">Frames describe this entry or a named sense. Analysis links come from an explicit token link or a shared example's linked words.</p><h4>Predicate frames · ${frames.length}</h4>${frames.length?`<ul>${frames.map(f=>`<li><button data-syntax-language="${esc(language.id)}" data-open-syntax="frames" data-syntax-id="${esc(f.id)}">${esc(f.label)}</button> · ${esc(f.senseId?word.senses?.find(s=>s.id===f.senseId)?.gloss||'Unresolved sense':'Whole entry')} · ${esc(f.status.replace('-',' '))}</li>`).join('')}</ul>`:'<p class="hint">No linked frames.</p>'}<h4>Example analyses · ${analyses.length}</h4>${analyses.length?`<ul>${analyses.map(a=>`<li><button data-syntax-language="${esc(language.id)}" data-open-syntax="examples" data-syntax-id="${esc(a.id)}">${esc(a.label)}</button> · ${esc(a.checkStatus.replaceAll('-',' '))}</li>`).join('')}</ul>`:'<p class="hint">No linked analyses.</p>'}</section>`;
}
function openLexemeDetails(word){
 let dialog=$('lexemeDetails');
 if(!dialog){
  document.body.insertAdjacentHTML('beforeend','<dialog id="lexemeDetails" aria-labelledby="lexemeDetailsTitle"></dialog>');
  dialog=$('lexemeDetails');
 }
 const labels=new Map(Semantics.catalog(lang()).map(c=>[c.id,c.label])),bank=new Map((lang().studio?.bank||[]).map(m=>[m.id,m.text]));
 const composition=word.composition;
 const analyses=rows=>rows?.length?`<ul>${rows.map(a=>`<li>${esc(a.components.map(id=>bank.get(id)||id).join(' + '))}${a.altered?' · Altered form':''}${a.note?' · '+esc(a.note):''}</li>`).join('')}</ul>`:'';
 const linked=bank.get(word.morphemeId);
 dialog.innerHTML=`<div class="eyebrow">LEXICON ENTRY</div><h2 id="lexemeDetailsTitle" tabindex="-1" autofocus>${esc(word.word)}</h2>
  <p>${pronunciation(word.ipa)} ${word.pos?`<span class="pill">${esc(word.pos)}</span>`:''}</p>
  ${lexemeReview(word)?'<p class="diagnostic">This entry has information marked for review.</p>':''}
  <h3>Senses</h3>${Semantics.senses(word).map((sense,i)=>`<section class="sense-display">
   <h4>${i+1}. ${esc(sense.gloss)}</h4>
   ${sense.conceptId?`<p><strong>Concept</strong> · ${esc(labels.get(sense.conceptId)||sense.conceptId)}</p>`:''}
   ${sense.definition?`<p><strong>Definition</strong> · ${esc(sense.definition)}</p>`:''}
   ${sense.function?`<p><strong>Function</strong> · ${esc(sense.function)}</p>`:''}
   ${sense.examples.map(ex=>`<blockquote><p>${esc(ex.text)}</p>${ex.gloss?`<p class="hint">${esc(ex.gloss)}</p>`:''}<p>${esc(ex.translation)}</p></blockquote>`).join('')}
  </section>`).join('')}
  ${linked||composition?`<section class="section-gap"><h3>Morphology</h3>${linked?`<p>Linked morpheme · ${esc(linked)}</p>`:''}
   ${analyses(composition?.analyses)}
   ${(composition?.forms||[]).map(f=>`<div><strong>${esc(f.text)}</strong> ${pronunciation(f.ipa)} ${esc(f.label)}${f.review?' · Needs review':''}${analyses(f.analyses)}</div>`).join('')}
   ${composition?.history.length?`<details><summary>Previous analyses (${composition.history.length})</summary><ul>${composition.history.map(h=>`<li>${esc(h.text)} · ${esc(h.components.map(c=>c.text).join(' + '))} · ${esc(h.reason)}${h.note?' · '+esc(h.note):''}</li>`).join('')}</ul></details>`:''}
  </section>`:''}
  ${syntaxLexemeLinks(lang(),word)}
  ${word.notes?`<section class="section-gap"><h3>Notes & etymology</h3><p class="lexeme-notes">${esc(word.notes)}</p></section>`:''}
  <div class="actions"><button id="closeLexemeDetails" type="button">Close</button><button id="editLexemeDetails" type="button" class="primary">Edit word</button></div>`;
 $('closeLexemeDetails').onclick=()=>dialog.close();
 $('editLexemeDetails').onclick=()=>{dialog.close();openWord(word);};
 dialog.showModal();
}
document.addEventListener('click',event=>{
 const b=event.target.closest('button');
 if(!b)return;
 if(b.dataset.lexiconPage){
  lexiconPage=b.dataset.lexiconPage;
  render();
  focusViewButton(b,'data-lexicon-page');
 }

 if(b.dataset.lexemeDetails){
  const word=lang().words.find(w=>w.id===b.dataset.lexemeDetails);
  if(word)openLexemeDetails(word);
 }
},true);
