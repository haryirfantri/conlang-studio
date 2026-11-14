/* Notes remain in the authoritative in-memory workspace; persistence is debounced. */
'use strict';
const grammarNoteQueue=new Map();let grammarSaveTimer,grammarSaveInFlight;
function grammarNotesPending(){return grammarNoteQueue.size>0;}
function updateGrammarSaveState(){if($('grammarSaveState'))$('grammarSaveState').textContent=grammarNotesPending()?'Notes waiting to save…':'Notes saved locally.';}
function queueGrammarNote(ownerId,section,text){
 const owner=state.languages.find(l=>l.id===ownerId);if(!owner)return;
 owner.grammar[section]=text;grammarNoteQueue.set(ownerId+'|'+section,{ownerId,section,text});
 clearTimeout(grammarSaveTimer);saveFeedback('Notes pending…');updateGrammarSaveState();grammarSaveTimer=setTimeout(flushGrammarNotes,450);
}
function grammarNotesCommitted(workspace){
 for(const [id,note] of grammarNoteQueue)if(workspace.languages.find(l=>l.id===note.ownerId)?.grammar[note.section]===note.text)grammarNoteQueue.delete(id);
 if(!grammarNotesPending())clearTimeout(grammarSaveTimer);updateGrammarSaveState();
}
async function flushGrammarNotes(){
 clearTimeout(grammarSaveTimer);if(grammarSaveInFlight)return grammarSaveInFlight;if(!grammarNotesPending())return true;
 for(const note of grammarNoteQueue.values()){const owner=state.languages.find(l=>l.id===note.ownerId);if(owner)owner.grammar[note.section]=note.text;}
 grammarSaveInFlight=(async()=>{try{await commitWorkspace(state);updateGrammarSaveState();return true;}catch(error){if($('grammarSaveState'))$('grammarSaveState').textContent='Notes not saved. Use Save notes now or download a workspace backup.';toast(error.message);return false;}finally{grammarSaveInFlight=null;}})();
 const result=await grammarSaveInFlight;
 if(result&&grammarNotesPending())grammarSaveTimer=setTimeout(flushGrammarNotes,450);return result;
}
window.addEventListener('pagehide',()=>{if(grammarNotesPending())flushGrammarNotes();});
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden'&&grammarNotesPending())flushGrammarNotes();});
