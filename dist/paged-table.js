/* Pagination is view-only. Arrange the complete filtered dataset before slicing. */
(function(root){
'use strict';
const tables=typeof module==='object'&&module.exports?require('./table-data.js'):root.TableData;
function state(){return {search:'',filters:{},sort:-1,direction:1,page:1,size:50,pages:1};}
function bounds(total,view){
 const size=[25,50,100].includes(view.size)?view.size:50;
 const pages=Math.max(1,Math.ceil(total/size)),current=Math.min(pages,Math.max(1,Math.trunc(view.page)||1)),start=(current-1)*size;
 Object.assign(view,{page:current,size,pages});
 return {total,page:current,pages,start,end:Math.min(start+size,total)};
}
function page(rows,view){
 const arranged=tables.arrange(rows,view),result=bounds(arranged.length,view);
 return {...result,rows:arranged.slice(result.start,result.end),available:rows.length};
}
const api={state,page,bounds};if(typeof module==='object'&&module.exports)module.exports=api;else root.PagedTable=api;
})(globalThis);
