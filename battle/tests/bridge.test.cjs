const test=require('node:test');
const assert=require('node:assert/strict');
const B=require('../bridge.js');
function permutations(ids){
 return ids.length?ids.flatMap(k=>permutations(ids.filter(x=>x!==k)).map(rest=>[k,...rest])):[[]]
}
function run(order,mode=0){
 return B.create({...B.plan(),order,mode})
}

test('All 24 formations against each enemy line resolve reproducibly, only after deployment',()=>{
 const clear=[[],[]];
 for(const order of permutations(B.plan().order))for(const mode of [0,1]){
  const p={...B.plan(),order,mode},original=JSON.stringify(p);
  assert(!B.init(p).ended);
  const r=B.create(p);
  assert.deepEqual(r,B.create(p));assert.equal(JSON.stringify(p),original);
  assert.equal(r.units[order[3]].hp,B.stats[order[3]].hp);
  assert.equal(r.survivors.length===0,r.ended==='loss');
  assert.equal(r.enemies.every(k=>r.units[k].hp===0),r.ended==='win');
  if(r.ended==='limit')assert.equal(r.round,6);
  if(r.ended==='win'&&r.survivors.length===3)clear[mode].push(order.join());
  for(const [index,f] of r.steps.entries()){
   if(!index)continue;
   assert.equal(B.at(r,f.start).i,index);
   assert.notEqual(f.id,order[3]);
   if(f.len)assert(f.before[f.id].hp>0);
   if(f.gift){
    assert.equal(f.gift.to,r.formation.slice(r.formation.indexOf(f.id)+1).find(k=>f.after[k].hp));
   }
   for(const [id,v] of Object.entries(f.after)){
    assert(v.hp<=v.max&&v.hp>=0);
    assert(!['ap','pp','rp','speed'].some(k=>k in v));
    assert.equal(f.before[id].hp,r.steps[index-1].after[id].hp);
    const change=f.blows.filter(x=>x.id===id).reduce((n,e)=>n+e.amount,0);
    assert.equal(v.hp,f.before[id].hp+change);
   }
  }
 }
 assert(clear.every(a=>a.length>1));
 assert(!clear[0].some(s=>clear[1].includes(s)));
});

test('Exchanging only Moon and Snow trades kill speed for survival',()=>{
 const fast=B.create(B.plan()),safe=run(['knight','hunter','witch','traveler']);
 assert.deepEqual([fast.ended,fast.round,fast.survivors.length],['win',3,2]);
 assert.deepEqual([safe.ended,safe.round,safe.survivors.length],['win',5,3]);
 assert.equal(fast.steps[1].gift.to,'witch');
 assert.equal(fast.steps[2].after.witch.shield,3);
 assert.equal(fast.steps[3].key,'雷枪');
 assert(fast.steps[5].notes.includes('月影增幅'));
 assert(!fast.steps[5].gift);
 assert.equal(safe.steps[3].gift.to,'witch');
 assert.equal(safe.steps[5].key,'横扫');
 assert(safe.steps[5].blows.every(e=>safe.steps[5].after[e.id].chilled));
 assert.deepEqual(safe.steps[6].blows.map(e=>e.amount),[-3,0,-3]);
 assert.equal(safe.steps[6].after.c.chilled,false);
});

test('Changing the roster can change a win into a standoff or defeat',()=>{
 const order=['knight','witch','traveler','hunter'];
 assert.equal(run(order).survivors.length,3);
 assert.equal(run(order,1).ended,'limit');
 assert.equal(run(['traveler','witch','knight','hunter'],1).ended,'loss');
 const seeds=run(['witch','traveler','knight','hunter'],1).steps.filter(f=>f.key==='花种绽放');
 assert(seeds.length);
 for(const f of seeds){
  const v=f.before[f.id];assert(v.seed&&v.hp>0&&2*v.hp<=v.max);
  assert(!f.after[f.id].seed);assert.equal(f.blows[0].amount,12);
 }
});

test('An unavailable action waits without a default attack or a gift',()=>{
 const p=B.plan();
 p.rules.knight={when:'wound',skill:'smash',other:'pass',aim:'last'};
 const first=B.create(p).steps[1];
 assert.equal(first.key,'待机');assert(!first.gift);assert.deepEqual(first.blows,[]);
 p.rules.knight.when='always';p.rules.knight.skill='heal';
 assert.equal(B.create(p).steps[1].key,'待机');
 p.rules.knight.skill='hit';
 assert.equal(B.create(p).steps[1].blows[0].id,'c');
});

test('A three-witch formation can win through skill choice without the knight',()=>{
 const p=B.plan();p.order=['hunter','witch','traveler','knight'];
 assert.equal(B.create(p).ended,'limit');
 ['sweep','sweep','heal'].forEach((skill,i)=>Object.assign(p.rules[p.order[i]],{skill,when:'always'}));
 const r=B.create(p);
 assert.deepEqual([r.ended,r.survivors.length],['win',3]);
 assert(r.steps.some(f=>f.key==='治疗术'&&f.notes.includes('月影增幅')));
});
