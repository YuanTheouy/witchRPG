// node --test battle/tests/arena.test.cjs
const assert=require('node:assert/strict'),{test}=require('node:test');
const {team,entry,skills,sets,run,allowed,validate}=require('../arena.js');
function silent(){
 let t=team(0);t.units.forEach(v=>v.rules=[]);return t
}
function equip(t,i,s){t.units[i].rules=s.split(' ').map(entry)}
function ids(r){return r.events.map(e=>e.key)}
test('32 skills, consistent two-slot conditions, four units and bounded data',()=>{
 assert.equal(Object.keys(skills).length,32);
 sets.forEach((v,i)=>assert.deepEqual(validate(team(i)),team(i)));
 let t=team(0);t.units[1].slot=t.units[2].slot;
 assert.throws(()=>validate(t));t=team(0);
 for(const bad of ['__proto__','toString','unknown']){t.units[0].rules[0].id=bad;assert.throws(()=>validate(t))}
 t=team(2);t.units[2].rules[0].a='crash';assert.throws(()=>validate(t));
 t=team(3);t.units[0].ap=-1;assert.throws(()=>validate(t))
});
test('wait for conditions, no AP loss for skipped priority, simultaneous filters and soft priority',()=>{
 let a=silent(),b=silent();equip(a,0,'edge bolt:only1:only2 bolt:third:pr2');
 let r=run([a,b]);let e=r.events.find(v=>v.key==='bolt');
 assert.equal(e.round,3);assert.equal(e.idx,2);assert.equal(e.units[0].ap,3);assert.equal(e.target,6);
 equip(a,0,'bolt:only0:pr2');e=run([a,b]).events[0];assert.equal(e.target,4);
 equip(a,0,'bolt:weak:pr2');b.units[2].hp=5;b.units[1].hp=5;assert.equal(run([a,b]).events[0].target,6)
});
test('charge, swap, wind, ambush, no fresh reaction on first turn',()=>{
 let a=silent(),b=silent();[5,3,4,1].forEach((n,i)=>a.units[i].slot=n);[6,2,4,1].forEach((n,i)=>b.units[i].slot=n);
 equip(a,0,'swap:later:only0');equip(a,1,'ready:one ambush');equip(a,2,'ready:one wind');
 let r=run([a,b]);let swap=ids(r).indexOf('swap'),wind=ids(r).indexOf('wind'),hit=ids(r).indexOf('ambush');
 assert(swap>0&&wind>swap&&hit>wind);assert.equal(r.tally.chain,1);assert.equal(r.events[wind].units[4].x,6);
 assert.equal(r.units[2].ap,3);assert.equal(r.units[2].pp,1);
 equip(a,2,'wind');assert(!ids(run([a,b])).includes('wind'));
 equip(a,2,'ready wind');a.units[0].spd=8;equip(a,0,'swap:one:only0');
 assert(!ids(run([a,b])).includes('wind'));
});
test('one paid charge per delayed shot and friendly fire after switch',()=>{
 let a=silent(),b=silent();a.units[0].ap=2;
 equip(a,0,'aim:only0');equip(b,0,'swap:one:only0');b.units[0].slot=6;a.units[0].slot=4;
 const r=run([a,b]);assert.equal(r.uses.aim,1);assert.equal(r.units[0].ap,0);
 assert.equal(r.tally.friendly,4);assert.equal(r.units[0].hp,4);assert.equal(r.units[4].hp,9);
 assert.equal(r.events.find(e=>e.key==='release').round,2);
});
test('mutual inactivity terminates, simultaneous scoring uses exact fractions',()=>{
 const r=run([silent(),silent()]);assert.equal(r.end,'双方停手');assert.equal(r.winner,-1);
 let a=silent(),b=silent();a.units[1].hp=10;assert.equal(run([a,b]).winner,-1);
});
test('first-mover tie changes by round, faster unit always leads',()=>{
 const a=silent(),b=silent();equip(a,0,'bolt');equip(b,0,'bolt');
 const order=t=>run([a,b],{first:t}).events.filter(e=>e.key==='bolt').map(e=>e.actor);
 assert.deepEqual(order(0),[0,4,4,0,0,4,4,0]);assert.deepEqual(order(1),[4,0,0,4,4,0,0,4]);
 a.units[0].spd++;assert.deepEqual(order(1),[0,4,0,4,0,4,0,4])
});
test('all presets replay exactly and the mirrored winner, HP and resources agree',()=>{
 for(let i=0;i<sets.length;i++)for(let j=0;j<sets.length;j++)for(let f of [0,1]){
  const a=team(i),b=team(j),r=run([a,b],{first:f});assert.deepEqual(r,run([a,b],{first:f}));
  assert.deepEqual(a,team(i));assert.deepEqual(b,team(j));verify(r);
  reflect(r,run([b,a],{first:1-f}));
 }
});
function verify(r){
 assert(r.events.length<600);assert(r.round>0);assert.equal(r.left.length,2);
 const last=r.events.at(-1)?.units;if(last)assert.deepEqual(last,r.units);
 for(const e of r.events){
  const live=e.units.filter(v=>v.hp);assert.equal(new Set(live.map(v=>v.x)).size,live.length);
  for(const v of e.units){
   assert(v.x>=1&&v.x<=13&&v.hp>=0&&v.hp<=v.max&&v.pp>=0&&v.ap>=0&&v.shield>=0&&v.shield<=2);
   if(!v.hp)assert(!v.aim);
  }
  if(skills[e.key]?.group==='追加')assert(e.round>1);
 }
}
function reflect(r,t){
 assert.equal(r.winner,t.winner<0?-1:1-t.winner);
 assert.deepEqual(r.left,[t.left[1],t.left[0]]);assert.equal(r.round,t.round);assert.deepEqual(r.uses,t.uses);
 for(const v of r.units){
  const b=t.units[v.id^4];assert.equal(v.x,14-b.x);
  for(const k of ['hp','shield','pp','ap','ready'])assert.equal(v[k],b[k])
 }
}
test('2,000 reproducible custom squads, random positions and resources, both sides reversed',()=>{
 let seed=37015;const rnd=n=>(seed=(Math.imul(seed,1664525)+1013904223)>>>0,Math.floor(seed*n/4294967296));
 const pick=a=>a[rnd(a.length)];
 const keys=Object.keys(skills),legal=Object.fromEntries(keys.map(k=>[k,allowed(k)])),seen=new Set();
 function custom(){
  const t=silent();let cells=[1,2,3,4,5,6];
  for(const v of t.units){
   v.slot=cells.splice(rnd(cells.length),1)[0];v.hp=5+rnd(6);v.spd=8+rnd(17);v.ap=2+rnd(5);v.pp=rnd(5);
   if(rnd(2))v.rules.push(entry('ready:one'));
   for(let i=0;i<7;i++){
    let k=pick(keys);v.rules.push({id:k,a:rnd(3)?'any':pick(legal[k]),b:rnd(4)?'any':pick(legal[k]),on:!!rnd(8)});
   }
   v.rules.push(entry('bolt'));
  }return t
 }
 for(let i=0;i<2000;i++){
  const a=custom(),b=custom(),f=rnd(2),r=run([a,b],{first:f});
  verify(r);reflect(r,run([b,a],{first:1-f,fast:true}));
  Object.keys(r.uses).forEach(k=>seen.add(k))
 }
 assert.deepEqual(keys.filter(v=>!seen.has(v)),[])
})

test('first encounter teaches an actual position swap, not a scripted result',()=>{
 const a=team(0),b=team(2),before=run([a,b]);
 assert.deepEqual(before.left,[11,13]);
 [a.units[0].slot,a.units[2].slot]=[a.units[2].slot,a.units[0].slot];
 const after=run([a,b]);
 assert.deepEqual(after.left,[17,2]);
 const target=x=>x.events.find(e=>e.key==='release'&&e.actor===5).ids[0];
 assert.equal(target(before),2);assert.equal(target(after),4)
})
