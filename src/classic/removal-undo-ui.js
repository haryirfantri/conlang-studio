/* Session-only Undo; the existing named checkpoint is retained. */
'use strict';
let lastRemovalUndo;
function rememberRemovalUndo(before,after,label){lastRemovalUndo=RemovalUndo.capture(before,after,label);refreshRemovalUndo();}
function refreshRemovalUndo(){
 const box=$('removalUndoNotice');if(!box)return;box.hidden=!lastRemovalUndo;if(!lastRemovalUndo)return;
 const available=RemovalUndo.available(lastRemovalUndo,state);$('undoRemoval').disabled=!available;
 $('removalUndoText').textContent=available?lastRemovalUndo.label+' removed. Undo is available until another data edit.':'Other edits were saved. Undo is unavailable; use Recovery & export to review a checkpoint.';
}
$('dismissRemovalUndo').onclick=()=>{lastRemovalUndo=null;refreshRemovalUndo();};
$('undoRemoval').onclick=async()=>{const record=lastRemovalUndo;try{const next=RemovalUndo.restore(record,state);await commitWorkspace(next);lastRemovalUndo=null;refreshRemovalUndo();render();toast('Removal undone. The recovery checkpoint is retained.');}catch(error){toast(error.message);refreshRemovalUndo();}};
