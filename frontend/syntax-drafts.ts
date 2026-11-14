import type {RecordBase,ClausePattern,Slot,BeforeConstraint} from '../syntax/model';
// Keep record-relative unresolved paths attached to stable children when lists move.
export function reindex<T extends RecordBase>(record:T,field:string,oldKeys:string[],newKeys:string[]):T {
 const next={...record};
 if(record.unresolvedReferences)next.unresolvedReferences=record.unresolvedReferences.flatMap(marker=>{
  const parts=marker.path.split('/');if(parts[1]!==field||!/^\d+$/.test(parts[2]))return [marker];
  const oldIndex=Number(parts[2]),key=oldKeys[oldIndex],index=newKeys.indexOf(key);
  return index<0?[]:[{...marker,path:'/'+[field,String(index),...parts.slice(3)].join('/')}];
 });
 return next;
}
export function replaceReferenceIds<T extends RecordBase>(r:T,field:string,oldIds:string[],ids:string[]):T {return {...reindex(r,field,oldIds,ids),[field]:ids};}
export function replacePatternSlots<T extends ClausePattern>(r:T,slots:Slot[]):T {return {...reindex(r,'slots',r.slots.map(x=>x.id),slots.map(x=>x.id)),slots};}
export function replaceConstraints<T extends ClausePattern>(r:T,rows:BeforeConstraint[],resolvedPath?:string):T {
 const next={...reindex(r,'constraints',r.constraints.map(x=>x.id),rows.map(x=>x.id)),constraints:rows};
 if(resolvedPath&&next.unresolvedReferences)next.unresolvedReferences=next.unresolvedReferences.filter(m=>m.path!==resolvedPath);
 return next;
}
