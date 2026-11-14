/* Shared view controls; never write linguistic records or submit enclosing editors. */
'use strict';
const TablePagination=(()=>{
 const safe=text=>String(text).replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
 function markup(label,result,size=50,owner=''){
  return `<nav class="table-pagination section-gap" aria-label="${safe(label)} pages" data-pagination-owner="${safe(owner)}" data-page="${result.page}" data-pages="${result.pages}" data-size="${size}">
   <button type="button" data-page-action="first" ${result.page===1?'disabled':''}>First</button><button type="button" data-page-action="previous" ${result.page===1?'disabled':''}>Previous</button>
   <span role="status" class="pagination-count">Page ${result.page} of ${result.pages}</span>
   <button type="button" data-page-action="next" ${result.page===result.pages?'disabled':''}>Next</button><button type="button" data-page-action="last" ${result.page===result.pages?'disabled':''}>Last</button>
   <label>Go to page <input type="number" data-page-jump data-view-only form="table-pagination-view-only" min="1" max="${result.pages}" step="1" value="${result.page}" aria-label="Go to page in ${safe(label)}"></label><button type="button" data-page-action="go">Go</button>
   <label>Rows per page <select data-view-only form="table-pagination-view-only" data-page-size aria-label="Rows per page in ${safe(label)}">${[25,50,100].map(n=>`<option value="${n}" ${n===size?'selected':''}>${n}</option>`).join('')}</select></label>
  </nav>`;
 }
 function request(nav,action){
  const current=+nav.dataset.page,pages=+nav.dataset.pages,size=+nav.querySelector('[data-page-size]').value;
  const input=nav.querySelector('[data-page-jump]');
  if(action==='go'&&!input.reportValidity())return;
  const page=({first:1,previous:current-1,next:current+1,last:pages,go:+input.value,size:1})[action];
  nav.dispatchEvent(new CustomEvent('table-page',{bubbles:true,detail:{page:Math.max(1,Math.min(pages,page)),size,action}}));
 }
 document.addEventListener('click',e=>{const button=e.target.closest('[data-page-action]');if(button){e.preventDefault();request(button.closest('.table-pagination'),button.dataset.pageAction);}});
 document.addEventListener('change',e=>{if(e.target.matches('[data-page-size]'))request(e.target.closest('.table-pagination'),'size');});
 document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.matches('[data-page-jump]')){e.preventDefault();request(e.target.closest('.table-pagination'),'go');}});
 return {markup};
})();
