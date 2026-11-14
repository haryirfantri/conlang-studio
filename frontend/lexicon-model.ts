import type {Word} from './types';
export const normalize=(value:unknown)=>String(value??'').normalize('NFC').toLocaleLowerCase();
export function searchableWord(word:Word,labels:Map<string,string>,semanticText:string){return normalize([word.word,word.ipa,word.meaning,word.pos,word.notes,semanticText,...(word.senses||[]).flatMap(s=>[s.gloss,s.definition,s.function,s.conceptId,labels.get(s.conceptId||''),...(s.examples||[]).flatMap(e=>[e.text,e.gloss,e.translation])])].join(' '))}
export function validSelection(ids:string[],words:readonly Word[]){const valid=new Set(words.map(w=>w.id));return ids.filter(id=>valid.has(id))}
export function pageNumber(value:number,pages:number){return Math.max(1,Math.min(Number.isFinite(value)?Math.trunc(value):1,Math.max(1,pages)))}
