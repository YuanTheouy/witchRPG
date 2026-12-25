const test=require('node:test');
const assert=require('node:assert/strict');
const B=require('../bridge.js');
const {plan,create,init,rule}=B;
const events=r=>r.steps.slice(1,-1);
const actor=(r,id)=>events(r).filter(f=>f.id===id);
function permutations(ids){
 return ids.length?ids.flatMap(k=>permutations(ids.filter(x=>x!==k)).map(rest=>[k,...rest])):[[]]
}

test('All 48 encounters are deterministic. Every change belongs to a frame with the correct cost',()=>{
 for(const order of permutations(B.heroes))for(const mode of [0,1]){
  const p={...plan(),order,mode},input=JSON.stringify(p);
  assert(!init(p).ended);
  const r=create(p);assert.deepEqual(r,create(p));assert.equal(JSON.stringify(p),input);
  assert.deepEqual(r.formation,order);assert.equal(r.order.length,7);
  assert(B.heroes.every(k=>r.order.includes(k)));
  assert.deepEqual(r.survivors,order.filter(k=>r.units[k].hp>0));
  const hp=key=>order.reduce((n,k)=>n+r.units[k][key],0);
  assert.equal(r.score[0],+(hp('hp')*100/hp('max')).toFixed(1));
  for(const [index,f] of r.steps.entries()){
   assert(!('gift' in f));
   if(!index)continue;
   assert.equal(B.at(r,f.start).i,index);assert.deepEqual(f.before,r.steps[index-1].after);
   if(f.len)assert(f.before[f.id].hp>0);
   if(f.skill){
    const s=B.skills[f.skill];assert.equal(f.pool,s.phase==='turn'?'ap':'pp');
    assert.equal(f.cost,s.cost);assert.equal(f.trace.filter(t=>t.used).length,1);
   }
   for(const [id,v] of Object.entries(f.after)){
    assert(v.hp<=v.max&&v.hp>=0);
    for(const k of ['ap','pp']){
     assert(v[k]>=0);
     assert.equal(v[k],f.before[id][k]-(f.pool===k&&f.id===id?f.cost:0))
    }
    const change=f.blows.filter(e=>e.id===id).reduce((n,e)=>n+e.amount,0);
    assert.equal(v.hp,f.before[id].hp+change);
    if(!f.before[id].hp)assert.equal(v.hp,0)
   }
  }
 }
});
test('Passive priority cannot reserve points for a later event. Conditions and accessories can',()=>{
 const p=plan(),fast=create(p);
 assert.equal(fast.survivors.length,3);
 const fire=events(fast).find(f=>f.skill==='flame');
 assert.equal(fire.blows.length,4);
 assert.equal(fire.before.hunter.pp,0);
 assert(fire.skips.some(s=>s.id==='hunter'&&s.trace.some(t=>t.key==='interrupt'&&t.why.includes('PP 不足'))));
 p.rules.hunter[1].c1='later';
 const save=create(p);
 assert.equal(save.ended,'win');assert.equal(save.survivors.length,4);
 const cast=events(save).find(f=>f.skill==='flame');
 assert.equal(cast.blows.length,0);assert.equal(cast.after.c.ap,1);
 assert.equal(actor(save,'hunter')[0].skill,'interrupt');
 assert.equal(actor(save,'hunter')[0].after.hunter.pp,0);
 p.rules.hunter[1].c1='pp3';p.charms.hunter='pp';
 const extra=actor(create(p),'hunter');
 assert.deepEqual(extra.slice(0,2).map(f=>[f.skill,f.after.hunter.pp]),[['chase',2],['interrupt',0]])
});
test('Both filters must match one target. A failed high priority row falls through to the same skill',()=>{
 const p=plan();
 p.rules.traveler=[];
 p.rules.knight=[rule('hit','a','last'),rule('hit','b','healthy'),rule('smash')];
 const first=()=>actor(create(p),'knight')[0];
 assert.equal(first().n,2);assert.equal(first().blows[0].id,'b');assert.match(first().trace[0].why,/队尾/);
 p.rules.knight[1].on=false;
 assert.equal(first().n,3);
 p.rules.knight.reverse();assert.equal(first().n,1)
});
test('Preference goes in either condition slot. Restrictions run first and preferences break ties',()=>{
 const p=plan();
 const use=(c1,c2)=>{
  p.rules.traveler=[rule('bolt',c1,c2),rule('bolt','preferLast')];
  const f=events(create(p))[0];return [f.n,f.blows[0].id]
 };
 assert.deepEqual(use('broken'),[2,'c']);
 assert.deepEqual(use('preferBroken'),[1,'a']);
 assert.deepEqual(use('preferLow','healthy'),[1,'b']);
 assert.deepEqual(use('healthy','preferLow'),[1,'b']);
 assert.deepEqual(use('preferLow','a'),[1,'a']);
 assert.deepEqual(use('preferBroken','preferLow'),[1,'b']);
 assert.deepEqual(use('preferLow','preferLast'),[1,'b']);
 assert.deepEqual(use('preferLast','preferLow'),[1,'c']);
 assert(!B.filters('storm').includes('preferLow'));
 assert(!B.filters('counter').includes('preferLow'));
 assert(B.filters('heal').includes('preferSelf'));
 assert(B.heroes.every(id=>plan().rules[id].every(r=>!('aim' in r))));
});
test('Legacy import preserves two restrictions and original data, new saves contain no third clause',()=>{
 const p=plan();p.rules.knight=[{...rule('hit','broken'),aim:'low'},{...rule('hit','any','first'),aim:'high'},
  {...rule('smash','intact','half'),aim:'last'},{...rule('cover','witch'),aim:'first'}];
 const original=JSON.stringify(p),saved=B.readPlan(p,1);
 assert.equal(saved.omitted,1);assert.equal(original,JSON.stringify(p));
 assert.deepEqual(saved.plan.rules.knight,[rule('hit','broken','preferLow'),rule('hit','preferHigh','first'),
  rule('smash','intact','half'),rule('cover','witch')]);
 assert.deepEqual(B.readPlan(saved.plan,1),{plan:saved.plan,omitted:0});
 p.order[3]=p.order[0];assert.equal(B.readPlan(p,1),null)
});
test('Speed is independent of seats. A faster wizard can wait without spending, then use a later break',()=>{
 const p=plan();p.charms.witch='speed';p.rules.witch=[rule('lance','broken')];
 // Leave the marked enemy alive until the wizard's next turn.
 p.rules.hunter=[rule('interrupt')];p.rules.traveler=[];
 assert.equal(init(p).order[0],'witch');
 const fs=actor(create(p),'witch');
 assert.equal(fs[0].key,'待机');assert.equal(fs[0].after.witch.ap,3);
 assert.equal(fs[1].round,2);assert.equal(fs[1].skill,'lance');assert.equal(fs[1].after.witch.ap,1);
 p.rules.witch=[];assert(actor(create(p),'witch').every(f=>f.key==='待机'));
});
test('AP does not refill. An unaffordable row falls through. A support can set up area lightning',()=>{
 const p=plan();p.order=['knight','witch','traveler','hunter'];
 const r=create(p),actions=actor(r,'witch').filter(f=>f.pool==='ap');
 assert.equal(events(r)[0].skill,'rain');
 assert.equal(actions[0].skill,'storm');assert.equal(actions[0].blows.length,3);
 assert(actions[0].blows.every(b=>b.amount===-Math.min(22,actions[0].before[b.id].hp)));
 assert.equal(actions[1].skill,'bolt');assert.match(actions[1].trace[0].why,/潮湿敌人/);
 assert.match(actions[1].trace[1].why,/AP 不足/);
 assert.equal(actions[1].after.witch.ap,0);
 p.rules.witch.unshift(rule('bolt'));
 assert.equal(actor(create(p),'witch')[0].skill,'bolt')
});
test('Only the first matching defence fires. Damage follows the defender, counter does not recurse',()=>{
 const p=plan();p.rules.hunter.unshift(rule('cover'));
 // Leave the enemy lancer alive to counter the knight on the next pass.
 p.rules.traveler=[];
 const r=create(p),i=r.steps.findIndex(f=>f.skill==='ambush');
 const guard=r.steps[i-1];assert.equal(guard.skill,'cover');assert.equal(guard.id,'knight');
 assert.equal(guard.protect,'witch');assert.equal(r.steps[i].blows[0].id,'knight');
 assert.equal(r.steps[i].blows[0].amount,-8);
 assert.equal(r.steps.filter(f=>f.skill==='counter'&&f.id==='knight').length,1);
 assert.equal(r.steps.filter(f=>f.skill==='counter'&&f.id==='a').length,1)
});
test('The second enemy plan is executable. An attacker can be protected and a wounded ally can receive aid',()=>{
 const p=plan();p.mode=1;
 const r=create(p),i=r.steps.findIndex(f=>f.skill==='block');assert(i>0);assert.equal(r.steps[i+1].blows[0].amount,0);
 assert.deepEqual(actor(r,'b').find(f=>f.skill==='ambush').ids,['traveler']);
 p.order=['knight','witch','hunter','traveler'];
 const support=actor(create(p),'traveler').find(f=>f.skill==='aid');
 assert(support&&support.blows[0].amount>0)
});
test('No default attack. Both sides waiting ends immediately even with AP left',()=>{
 const p=plan(),original=B.dangers[0].rules;
 try{
  B.dangers[0].rules={a:[],b:[],c:[]};
  for(const id of B.heroes)p.rules[id]=[rule('heal')];
  const r=create(p);
  assert.deepEqual([r.ended,r.round,events(r).length],['limit',1,7]);
  assert(events(r).every(f=>f.key==='待机'&&f.before[f.id].ap===f.after[f.id].ap))
 }finally{B.dangers[0].rules=original}
});
