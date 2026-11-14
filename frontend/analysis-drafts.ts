import type {ExampleAnalysis,RecordBase,AnalysisToken,Constituent} from '../syntax/model';
import {reindex} from './syntax-drafts.ts';
export function clearMarkers<T extends RecordBase>(r:T,paths:string[]):T {const next={...r};if(next.unresolvedReferences)next.unresolvedReferences=next.unresolvedReferences.filter(m=>!paths.includes(m.path));return next;}
export function tokenRows(r:ExampleAnalysis,tokens:AnalysisToken[]):ExampleAnalysis {return {...reindex(r,'tokens',r.tokens.map(t=>t.id),tokens.map(t=>t.id)),tokens};}
export function constituentRows(r:ExampleAnalysis,constituents:Constituent[]):ExampleAnalysis {return {...reindex(r,'constituents',r.constituents.map(c=>c.id),constituents.map(c=>c.id)),constituents};}
export function structuralRows(a:ExampleAnalysis):{id:string;depth:number;repeated:boolean}[]{
 const children=new Set(a.constituents.flatMap(c=>c.childIds)),byId=new Map(a.constituents.map(c=>[c.id,c])),seen=new Set<string>(),result:{id:string;depth:number;repeated:boolean}[]=[];
 const roots=[...a.constituents.filter(c=>!children.has(c.id)),...a.constituents.filter(c=>children.has(c.id))];
 for(const root of roots){if(seen.has(root.id))continue;const stack=[{id:root.id,depth:0}];while(stack.length&&result.length<300){const item=stack.pop()!;const repeated=seen.has(item.id);result.push({...item,repeated});if(repeated||item.depth>=12)continue;seen.add(item.id);const row=byId.get(item.id);for(const id of [...(row?.childIds||[])].reverse())stack.push({id,depth:item.depth+1});}}
 return result;
}
export function tokenCaption(token:AnalysisToken,text:string,stale:boolean){if(token.span){if(stale)return 'Stale anchor · review offsets';return [...text].slice(token.span.start,token.span.end).join('')||'Empty span';}return token.kind==='omitted'?'Omitted constituent':token.kind+' token';}
