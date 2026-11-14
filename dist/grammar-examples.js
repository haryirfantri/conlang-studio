'use strict';

function validateGrammarExamples(language){
 const rows=language.grammarExamples;
 if(rows===undefined)return;
 if(!Array.isArray(rows)||rows.length>500)throw Error('Use at most 500 grammar examples per language.');
 const ids=new Set(),words=new Set(language.words.map(w=>w.id));
 for(const row of rows){
  if(!row||typeof row.id!=='string'||!row.id||ids.has(row.id)||
   ['text','gloss','translation'].some(key=>typeof row[key]!=='string'||row[key].length>6000)||
   !row.text.trim()||!row.translation.trim()||!Array.isArray(row.wordIds)||row.wordIds.length>100||
   new Set(row.wordIds).size!==row.wordIds.length||row.wordIds.some(id=>!words.has(id)))throw Error('Invalid linked grammar example.');
  ids.add(row.id);
 }
}

function grammarExamplesPanel(language){
 const rows=language.grammarExamples||[],words=new Map(language.words.map(w=>[w.id,w]));
 return `<section class="grammar-linked"><div class="card-head"><h2>Linked examples</h2>
  <button data-grammar-example="new">＋ Add example</button></div>
  <p class="muted">Record a sentence, its gloss and translation, and link the lexicon entries it illustrates.</p>
  ${rows.length?`<div class="table-wrap"><table aria-label="Linked grammar examples"><thead><tr><th>Sentence</th><th>Gloss</th><th>Translation</th><th>Lexicon entries</th><th>Actions</th></tr></thead>
  <tbody>${rows.map(row=>`<tr><td>${esc(row.text)}</td><td>${esc(row.gloss)}</td><td>${esc(row.translation)}</td>
   <td>${row.wordIds.map(id=>words.get(id)).filter(Boolean).map(w=>`<button data-edit="${esc(w.id)}">${esc(w.word)}</button>`).join(' ')||'—'}</td>
   <td><button data-grammar-example="${esc(row.id)}">Edit</button> <button data-remove-example-id="${esc(row.id)}">Remove</button></td></tr>`).join('')}</tbody>
  </table></div>`:'<p class="hint">No linked examples yet. Your freeform notes appear above.</p>'}
 </section>`;
}

function openGrammarExample(id){
 const ownerId=lang().id,fingerprint=WorkspaceCore.digest(lang());
 const entry=(lang().grammarExamples||[]).find(row=>row.id===id)||{id:uid(),text:'',gloss:'',translation:'',wordIds:[]};
 const words=lang().words.slice().sort((a,b)=>a.word.localeCompare(b.word));
 semanticsDialog('Grammar example',`
  <label for="grammarSentence">Language sentence *</label><textarea id="grammarSentence" required maxlength="6000">${esc(entry.text)}</textarea>
  <label for="grammarGloss">Interlinear gloss</label><textarea id="grammarGloss" maxlength="6000">${esc(entry.gloss)}</textarea>
  <label for="grammarTranslation">Translation *</label><textarea id="grammarTranslation" required maxlength="6000">${esc(entry.translation)}</textarea>
  <fieldset class="lexical-section"><legend>Lexicon entries · optional</legend>
   ${searchablePicker('lexicon entries',`<div id="grammarWords" class="picker-checklist">
    ${words.map(w=>`<label class="row" data-picker-choice><input class="list-check" type="checkbox" value="${esc(w.id)}" ${entry.wordIds.includes(w.id)?'checked':''}> <span>${esc(w.word)} · ${esc(w.meaning)} ${w.ipa?'/'+esc(w.ipa)+'/':''}</span></label>`).join('')||'<p class="hint">There are no entries in this language’s Lexicon yet.</p>'}
   </div>`)}
  </fieldset>`,'Save example',async ()=>{
   if(lang().id!==ownerId||WorkspaceCore.digest(lang())!==fingerprint)throw Error('The language changed. Reopen this example before saving.');
   const next=clone(state),owner=next.languages.find(l=>l.id===ownerId),rows=owner.grammarExamples??=[];
   const value={...entry,id:entry.id,text:$('grammarSentence').value.trim(),gloss:$('grammarGloss').value.trim(),
    translation:$('grammarTranslation').value.trim(),wordIds:[...$('grammarWords').querySelectorAll('input:checked')].map(el=>el.value)};
   const i=rows.findIndex(row=>row.id===entry.id);
   if(i<0)rows.push(value);else rows[i]=value;
   validateGrammarExamples(owner);
   if(typeof SyntaxCore!=='undefined')next.languages[next.languages.findIndex(l=>l.id===ownerId)]=SyntaxCore.flagChangedExamples(lang(),owner);
   await commitWorkspace(next);
   return 'Example saved';
  });
}

document.addEventListener('click',async e=>{
 const b=e.target.closest('button');
 if(!b||(!b.dataset.grammarExample&&!b.dataset.removeExampleId))return;
 try{
  if(b.dataset.grammarExample){openGrammarExample(b.dataset.grammarExample);return;}
  await removeSharedGrammarExample(b.dataset.removeExampleId);
 }catch(error){toast(error.message);}
},true);

// Shared by Grammar and Syntax. The source example is never copied into an analysis.
async function reviewSyntaxReferenceLoss(before,after){
 if(typeof SyntaxCore==='undefined')return after;
 const impacts=SyntaxCore.externalLossImpact(before,after);
 if(!impacts.length)return SyntaxCore.retainExternalLoss(before,after).language;
 const trigger=document.activeElement;
 return new Promise((resolve,reject)=>{
  let dialog=$('syntaxLossDialog');if(!dialog){document.body.insertAdjacentHTML('beforeend','<dialog id="syntaxLossDialog" aria-labelledby="syntaxLossTitle"></dialog>');dialog=$('syntaxLossDialog')}
  dialog.innerHTML=`<h2 id="syntaxLossTitle">Review affected Syntax records</h2><p>This change removes ${impacts.length} linked reference(s). Keep the affected records as explicitly unresolved, or cancel this change.</p><ul class="sx-impact">${impacts.map(i=>`<li>${esc(i.recordLabel)}<small>${esc(i.collection)} · ${esc(i.path)} · ${esc(i.kind)}</small></li>`).join('')}</ul><p>The annotations and their wording will remain. Affected records become Needs review (or stay Archived). No word or example will be substituted.</p><div class="actions"><button id="cancelSyntaxLoss">Cancel change</button><button id="confirmSyntaxLoss" class="primary">Retain affected Syntax records and continue</button></div>`;
  const finish=(accepted)=>{dialog.close();restoreActionFocus(trigger);if(accepted){try{resolve(SyntaxCore.retainExternalLoss(before,after,{markUnresolved:true}).language)}catch(error){reject(error)}}else reject(Error('Change canceled. Existing data has not been overwritten.'));};
  $('cancelSyntaxLoss').onclick=()=>finish(false);$('confirmSyntaxLoss').onclick=()=>finish(true);dialog.oncancel=e=>{e.preventDefault();finish(false)};dialog.showModal();$('cancelSyntaxLoss').focus();
 });
}
async function removeSharedGrammarExample(id){
 const before=lang(),fingerprint=WorkspaceCore.digest(before),example=(before.grammarExamples||[]).find(e=>e.id===id);if(!example)throw Error('The shared example no longer exists.');
 const impacts=typeof SyntaxCore==='undefined'?[]:SyntaxCore.entries(before).filter(r=>r.kind==='example'&&r.value===id);
 if(!impacts.length&&!confirm('Remove this shared grammar example? A recovery checkpoint will be saved first.'))return;
 const after=clone(before);after.grammarExamples=after.grammarExamples.filter(e=>e.id!==id);
 const resolved=await reviewSyntaxReferenceLoss(before,after);
 await checkpointBefore('Before removing a shared grammar example');
 if(lang().id!==before.id||WorkspaceCore.digest(lang())!==fingerprint)throw Error('The language changed. Review the removal again.');
 const next=clone(state);next.languages[next.languages.findIndex(l=>l.id===before.id)]=resolved;await commitWorkspace(next);render();toast('Shared example removed; annotations retained for review');
}
