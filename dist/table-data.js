/* View-only table operations. Never reorder the underlying linguistic records. */
(function(root){
'use strict';
const collator=new Intl.Collator(undefined,{numeric:true,sensitivity:'base'});
const normalize=value=>String(value??'').normalize('NFC').toLocaleLowerCase().trim();
function compare(a,b){const x=String(a??'').trim(),y=String(b??'').trim(),number=/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)\s*%?$/;if(number.test(x)&&number.test(y))return parseFloat(x)-parseFloat(y);return collator.compare(x,y);}
function arrange(rows,{search='',filters={},sort=-1,direction=1}={}){const query=normalize(search);return rows.map((row,index)=>({row,index})).filter(({row})=>(!query||normalize(row.values.join(' ')).includes(query))&&Object.entries(filters).every(([column,value])=>normalize(row.values[column]).includes(normalize(value)))).sort((a,b)=>sort<0?a.index-b.index:direction*compare(a.row.sortValues?.[sort]??a.row.values[sort],b.row.sortValues?.[sort]??b.row.values[sort])||a.index-b.index).map(x=>x.row);}
const api={normalize,compare,arrange};if(typeof module==='object'&&module.exports)module.exports=api;else root.TableData=api;
})(globalThis);
