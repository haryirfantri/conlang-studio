import type {RecordBase,FeatureRequirement} from '../syntax/model';
// Feature rows have no schema IDs. The explicit index map preserves unresolved paths.
export function setFeatures<T extends RecordBase>(record:T,path:string,rows:FeatureRequirement[],order:number[],resolvedIndex?:number):T {
 if(!/^\/(?:featureRequirements|(?:slots|participants)\/\d+\/featureRequirements)$/.test(path))throw Error('Unsupported feature owner path.');
 const next:T=JSON.parse(JSON.stringify(record));const parts=path.slice(1).split('/');let node=next as unknown as Record<string,unknown>;for(const key of parts.slice(0,-1))node=node[key] as Record<string,unknown>;node[parts.at(-1)!]=rows;
 if(next.unresolvedReferences)next.unresolvedReferences=next.unresolvedReferences.flatMap(m=>{const prefix=path+'/';if(!m.path.startsWith(prefix))return [m];const tail=m.path.slice(prefix.length),match=tail.match(/^(\d+)(\/.*)$/);if(!match)return [m];const index=order.indexOf(Number(match[1]));if(index<0||index===resolvedIndex&&match[2]==='/paradigmId')return [];return [{...m,path:prefix+index+match[2]}]});
 return next;
}
