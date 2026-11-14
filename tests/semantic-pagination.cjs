const assert=require('node:assert/strict');
const P=require('../dist/paged-table.js');
const rows=Array.from({length:1158},(_,i)=>({id:`concept-${i}`,values:[`Concept ${i}`,i===1100?'offpage night':'day',i%2?'noun':'verb'],sortValues:[i]}));
const original=JSON.stringify(rows),state=P.state(),ids=[];
for(let n=1;n<=24;n++){state.page=n;const page=P.page(rows,state);assert.ok(page.rows.length<=50);ids.push(...page.rows.map(r=>r.id));}
assert.equal(new Set(ids).size,1158);assert.deepEqual(ids,rows.map(r=>r.id));
state.search='offpage night';state.page=24;let result=P.page(rows,state);assert.equal(result.rows[0].id,'concept-1100');assert.equal(result.page,1);
state.search='';state.sort=0;state.direction=-1;result=P.page(rows,state);assert.equal(result.rows[0].id,'concept-1157');
state.filters={2:'noun'};result=P.page(rows,state);assert.equal(result.total,579);assert.ok(result.rows.every(r=>r.values[2]==='noun'));
for(const size of [25,50,100]){state.size=size;state.page=999;result=P.page(rows,state);assert.equal(result.page,Math.ceil(579/size));assert.ok(result.rows.length<=size);}
state.search='[no match]';result=P.page(rows,state);assert.equal(result.total,0);assert.equal(result.page,1);assert.equal(result.pages,1);
assert.equal(JSON.stringify(rows),original);assert.notEqual(P.state().filters,P.state().filters);
console.log('1158 concepts: complete page union, off-page search, global sorting, column filters, clamps, sizes, empty state and immutability passed');
