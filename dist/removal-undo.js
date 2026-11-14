(function(root){
'use strict';
const W=typeof module==='object'&&module.exports?require('./workspace-core'):root.WorkspaceCore;
const copy=x=>JSON.parse(JSON.stringify(x));
const fingerprint=workspace=>W.digest({...workspace,selected:undefined,integrity:undefined});
function capture(before,after,label){return {before:copy(before),after:fingerprint(after),label};}
function available(record,current){return !!record&&record.after===fingerprint(current);}
function restore(record,current){if(!available(record,current))throw Error('Other edits have been made. Use a recovery checkpoint to review restoration.');const next=copy(record.before);if(next.languages.some(l=>l.id===current.selected))next.selected=current.selected;return next;}
const api={capture,available,restore};if(typeof module==='object'&&module.exports)module.exports=api;else root.RemovalUndo=api;
})(globalThis);
