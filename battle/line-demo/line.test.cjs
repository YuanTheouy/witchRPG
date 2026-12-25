const {test}=require('node:test');
const assert=require('node:assert/strict');
const R=require('./sequence.js'),D=require('../data.js'),C=require('../engine.js');
const near=R.create(false),far=R.create(true);
const take=(r,k)=>r.steps.find(s=>s.key===k);
test('只改变站位，雷击与追射相同，贯阵突刺命中队首两位',()=>{
  for(const key of ['连锁闪电','追射'])assert.deepEqual(take(near,key).blows,take(far,key).blows);
  for(const r of [near,far]){
    const f=take(r,'贯阵突刺');
    assert.deepEqual(f.blows.map(b=>b.id),r.formation.slice(0,2));
    assert.deepEqual(f.blows.map(b=>b.amount),[-14,r.far?-8:-9]);
    assert.equal(f.after.knight.rp,1);
  }
});
test('贴身掩护会扣骑士 RP，队尾突袭会改变旅人的行动',()=>{
  const a=take(near,'突袭'),b=take(far,'突袭');
  assert.equal(a.cover,true);assert.equal(a.after.witch.hp,27);assert.equal(a.after.knight.rp,0);
  assert.equal(a.after.knight.hp,41);assert.equal(b.after.knight.rp,1);
  assert.equal(b.cover,false);assert.equal(b.after.witch.hp,16);
  assert.equal(take(near,'治疗术'),undefined);assert.equal(take(far,'治疗术').after.witch.hp,28);
});
test('邻接取决于实际队列编号，骑士站在魔女身后也可掩护',()=>{
  const cfg=D.fresh();cfg.layout='line';cfg.formation=['witch','knight','hunter','traveler'];
  const s=C.create(cfg);s.queue=['b'];const f=C.step(s);
  assert.equal(f.effects[0].id,'knight');
});
test('两条动画时间线的血量与结算逐帧一致',()=>{
  for(const r of [near,far]){
    for(const f of r.steps){
      assert.equal(R.at(r,f.start).f,f);
      for(const [id,u] of Object.entries(f.before)){
        const delta=f.blows.filter(b=>b.id===id).reduce((n,b)=>n+b.amount,0);
        assert.equal(u.hp+delta,f.after[id].hp,f.key+' '+id);
      }
      for(const b of f.blows)assert.ok(b.at>0&&b.at<f.len);
    }
    assert.equal(r.steps.at(-1).key,'胜利');
    for(const id of C.foes)assert.equal(r.units[id].hp,0);
    for(const id of C.party)assert.ok(r.units[id].hp>0);
  }
});
