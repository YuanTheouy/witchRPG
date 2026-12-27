'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const W=require('../arena.js'),L=require('../arena-width.js'),data=require('../arena-width-data.json');
const seed=(k)=>L.matchup(W,k);
test('all widths use the original engine, preserve relative order and stay in bounds',()=>{
 for(let i=0;i<5;i++)for(let p=0;p<24;p++){
  const pair=[L.sample(W,i,p,true),L.sample(W,(i+1)%5,23-p,true)],copy=structuredClone(pair);
  assert.deepEqual(W.run(pair),L.simulate(W,pair,L.mode('base')));
  for(const m of L.modes){
   const layout=L.layout(pair,m),start=W.init(layout,m.n);
   const xs=W.init(pair);
   for(const u of start){
    assert(u.x>=1&&u.x<=m.n);assert.notEqual(u.x,(m.n+1)/2);
    if(m.pad>=0){
     const centred=u.x-(m.n+1)/2-(xs[u.id].x-7);
     assert.equal(centred,(u.side?1:-1)*((m.n-13)/2-m.pad)||0)
    }
    for(const other of start)assert.equal(Math.sign(u.x-other.x),Math.sign(xs[u.id].x-xs[other.id].x))
   }
   assert.equal(new Set(start.map(u=>u.x)).size,8)
  }
  assert.deepEqual(pair,copy)
 }
});
test('reflected battles agree at every width, including PP, walls and outcome',()=>{
 for(let i=0;i<5;i++)for(let p=0;p<24;p++)for(const m of L.modes){
  const a=L.sample(W,i,p,'moon'),b=L.sample(W,(i+2)%5,23-p,'moon');
  const r=L.simulate(W,[a,b],m,0),s=L.simulate(W,[b,a],m,1,true);
  assert.deepEqual(r.left,s.left.slice().reverse());assert.deepEqual(r.tally,s.tally);
  assert.equal(r.winner,s.winner<0?-1:1-s.winner);
  for(const v of r.units){
   assert.equal(v.x+s.units[v.id^4].x,m.n+1);
   assert.equal(v.pp,s.units[v.id^4].pp)
  }
  for(const e of r.events){
   const live=e.units.filter(a=>a.hp);assert(live.every(a=>a.x>0&&a.x<=m.n));
   assert.equal(new Set(live.map(a=>a.x)).size,live.length)
  }
 }
});
test('side-by-side examples reach the claimed choices and correct terminal state',()=>{
 for(const [k,keyA,keyB] of [[0,'release','dodge'],[1,'edge','dash'],[2,'cut','swap']]){
  const {pair,first}=seed(k),s=L.compare(W,pair,L.mode(L.cases[k].id),first);
  const row=s.rows[s.focus];
  assert.equal(row.a.key,keyA);assert.equal(row.b.key,keyB);
  assert.notEqual(s.left.result.winner,s.right.result.winner);
  if(!k){
   assert.deepEqual(s.left.result.left,[18,17]);assert.deepEqual(s.right.result.left,[18,20]);
   assert.equal(row.a.impact.cell,13);assert.equal(row.b.units[6].x,15);
   assert.equal(s.rows[s.focus+1].a.loss[6],3);assert.deepEqual(s.rows[s.focus+1].b.ids,[])
  }else assert(s.pp>0);
  for(const m of L.modes.slice(1)){
   const x=L.compare(W,pair,m,first);
   assert.deepEqual(x.rows.at(-1).a.units,x.left.result.units);assert.deepEqual(x.rows.at(-1).b.units,x.right.result.units);
   for(const step of x.rows)for(const f of [step.a,step.b]){
    for(const shot of f.locks)assert(f.units[shot.source].aim===shot.cell||f.impact?.cell===shot.cell)
   }
  }
 }
});
test('unchanged choices can be reviewed without inventing a difference',()=>{
 const {pair,first}=seed(2),c=L.compare(W,pair,L.mode('rear'),first);
 assert.equal(c.focus,-1);assert.deepEqual(c.left.result.left,c.right.result.left)
});
test('audit covers 10 pairings by both permutations and first actors, across three distinct policies',()=>{
 for(const config of ['stock','counter','moon'])for(const m of L.modes){
  const r=data[config][m.id];
  assert.equal(r.n,10*24*24*2);assert(r.double<=r.react&&r.react<=r.n);
  assert(r.wall<=r.bump&&r.outcome<=r.n);
  if(m.id==='base')assert.equal(r.outcome,0);
  if(config==='stock')assert.equal(r.react,0)
 }
 assert.equal(data.counter.base.double,255);assert.equal(data.moon.base.double,703);
 assert.equal(data.counter.rear.outcome,326);assert.equal(data.counter.gap.outcome,3089)
});
