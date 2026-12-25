const {test}=require("node:test");
const assert=require("node:assert/strict");
const D=require("../data.js"),C=require("../engine.js");
const text=f=>f.lines.map(v=>v.text).join(" ");
const play=s=>{
  for(let i=0;i<160&&!s.ended;i++){
    if(s.prompt)C.answer(s,true);
    C.step(s);
    for(const u of Object.values(s.units)){
      assert.ok(u.hp>=0&&u.hp<=u.max&&u.ap>=0&&u.rp>=0);
      if(u.friend)assert.ok(u.rp<=u.rpMax);
    }
  }
  assert.ok(s.ended,"战斗必须结束");return s;
};
test("01 干燥无破甲，跳过两条后魔力弹攻击守卫乙",()=>{
  const s=C.create(),f=C.step(s);
  assert.equal(f.action,"魔力弹");assert.match(text(f),/潮湿敌人 0\/3.*没有破甲目标/);
  assert.deepEqual(f.effects.map(v=>[v.id,v.amount]),[["b",-13]]);
  assert.equal(s.units.witch.ap,1);assert.equal(s.units.hunter.rp,2);
});
test("02 魔女选招前手动泼水，雷击全排且猎人追射，同一时点只暂停一次",()=>{
  const s=C.create(D.sample(1));assert.equal(C.step(s),null);
  assert.equal(s.prompt.kind,"before");C.useItem(s,"water");
  assert.equal(s.bag.water,0);assert.equal(C.useItem(s,"water"),null);
  C.answer(s);const f=C.step(s);
  assert.equal(f.action,"连锁闪电");assert.equal(f.effects.length,4);
  assert.deepEqual(f.effects.slice(0,3).map(e=>e.amount),[-25,-25,-25]);
  assert.deepEqual(f.chain,[{actor:"hunter",key:"chase"}]);
  assert.equal(s.units.hunter.rp,1);assert.equal(s.seq,1);
});
test("03 同一战术表移动无条件指令到首位，潮湿下仍然施放魔力弹",()=>{
  const s=C.create(D.sample(2));C.checkPause(s);C.useItem(s,"water");C.answer(s);
  const f=C.step(s);assert.equal(f.action,"魔力弹");assert.equal(f.chain.length,0);
  assert.ok(C.wet(s,s.units.a));
});
test("04 最后 1 RP 留作掩护，取消保留则反击后无法掩护",()=>{
  for(const reserve of [1,0]){
    const cfg=D.fresh();cfg.actors.knight.rules[1].reserve=reserve;
    const s=C.create(cfg);C.step(s);const a=C.step(s),b=C.step(s);
    assert.equal(a.after.knight.rp,reserve);
    if(reserve){
      assert.match(text(a),/无法保留 1 点/);assert.match(text(b),/掩护/);
      assert.equal(s.units.witch.hp,36);assert.equal(s.units.knight.hp,41);
    }else{
      assert.match(text(a),/反击/);assert.match(text(b),/RP 不足/);assert.equal(s.units.witch.hp,16);
    }
    assert.equal(s.units.knight.rp,0);
  }
});
test("05 旅人自由装配追射，属性和弓改变伤害，剑保留指令并明确拒绝",()=>{
  const hits=[];
  for(const [weapon,charm] of [["bow","none"],["bow","power"],["greatbow","none"],["sword","none"]]){
    const cfg=D.sample(4);Object.assign(cfg.actors.traveler,{weapon,charm});
    const s=C.create(cfg),f=C.step(s);assert.equal(s.cfg.actors.traveler.rules[0].skill,"chase");
    hits.push(f.effects.find(e=>e.source==="traveler")?.amount);
    if(weapon==="sword")assert.match(text(f),/旅人 #1 追射 跳过 · 需要弓类武器/);
  }
  assert.deepEqual(hits,[-10,-14,-13,undefined]);
});
test("06 战前开阀和手动泼水引发相同伤害和追射，开阀不耗水桶",()=>{
  const a=C.create(D.sample(5)),b=C.create();C.useItem(b,"water");
  const fa=C.step(a),fb=C.step(b);assert.deepEqual(fa.effects,fb.effects);
  assert.equal(fa.action,"连锁闪电");assert.equal(a.bag.water,1);assert.equal(b.bag.water,0);
});
test("施法询问可拒绝或接受，不重复弹窗，沉默阻止全体伤害",()=>{
  for(const yes of [false,true]){
    const cfg=D.fresh();cfg.askBomb=true;const s=C.create(cfg);
    assert.equal(C.useItem(s,"bomb"),null);
    for(let i=0;i<5;i++)C.step(s);
    assert.equal(s.prompt.kind,"bomb");assert.equal(C.step(s),null);C.answer(s,yes);
    assert.equal(s.bag.bomb,yes?0:1);assert.ok(C.step(s));assert.equal(s.prompt,null);
    assert.equal(s.units.c.stopped||false,yes);
    while(s.round===1)C.step(s);
    const caster=s.units.c;
    if(caster.hp){s.queue=["c"];const spell=C.step(s);assert.equal(spell.action,yes?"施法落空":"烈焰风暴")}
  }
});
test("自动药水须授权，低于 20% 才消耗。无效和满血目标不扣物品",()=>{
  const cfg=D.fresh();cfg.autoHeal=true;
  const s=C.create(cfg);assert.equal(C.useItem(s,"potion","witch"),null);
  s.units.witch.hp=6;assert.equal(C.useItem(s,"potion","hunter"),null);
  C.step(s);assert.equal(s.units.witch.hp,30);assert.equal(s.bag.potion,0);
  assert.match(text(s.history.at(-1)),/自动使用/);
  const off=C.create();off.units.witch.hp=6;C.step(off);assert.equal(off.bag.potion,1);
  const edge=C.create(cfg);edge.units.knight.hp=14;C.step(edge);assert.equal(edge.bag.potion,1);
});
test("RP 耗尽暂停、补充 RP 与每轮刷新",()=>{
  const cfg=D.fresh();cfg.pauseEmpty=true;
  const s=C.create(cfg);for(let i=0;i<3;i++)C.step(s);
  assert.equal(s.prompt.kind,"empty");C.answer(s);
  assert.equal(C.useItem(s,"ether","hunter"),null);C.useItem(s,"ether","knight");
  assert.equal(s.units.knight.rp,1);assert.equal(s.bag.ether,0);
  while(s.round===1)C.step(s);
  for(const k of C.party){assert.equal(s.units[k].ap,2);assert.equal(s.units[k].rp,s.units[k].rpMax)}
});
test("换位改变近战受击者，改速度改变行动顺序，集火覆盖合法目标",()=>{
  const cfg=D.fresh();cfg.formation=["","traveler","knight","witch","","hunter"];cfg.focus="a";
  const s=C.create(cfg);assert.equal(C.step(s).effects[0].id,"a");assert.equal(C.step(s).effects[0].id,"traveler");
  cfg.actors.hunter.charm="speed";cfg.actors.witch.rules[2].on=false;
  assert.equal(C.step(C.create(cfg)).action,"普通攻击");
  cfg.actors.knight.charm="speed";assert.ok(C.create(cfg).order.indexOf("knight")<C.create(cfg).order.indexOf("traveler"));
});
test("状态到期，禁用魔法、治疗目标、无条件兜底正常",()=>{
  const cfg=D.fresh();cfg.banMagic=true;cfg.pipe=true;
  const s=C.create(cfg);const f=C.step(s);
  assert.equal(f.action,"普通攻击");assert.match(text(f),/禁止魔法/);
  assert.ok(C.wet({round:2},s.units.a));assert.ok(!C.wet({round:3},s.units.a));
  const a=C.create();a.units.knight.hp=10;a.queue=["traveler"];const h=C.step(a);
  assert.equal(h.action,"治疗术");assert.equal(h.effects[0].id,"knight");
});
test("精锐挑战有胜负分歧，打断技能可替代炸弹",()=>{
  const cfg=D.fresh();cfg.elite=true;
  assert.equal(play(C.create(cfg)).ended,"loss");
  cfg.pipe=true;const wet=play(C.create(cfg));assert.equal(wet.ended,"win");assert.equal(wet.units.knight.hp,0);
  cfg.actors.hunter.rules.push(D.rule("interrupt","always","event"));
  const clear=play(C.create(cfg));assert.equal(clear.ended,"win");
  assert.equal(clear.bag.bomb,1);assert.ok(clear.history.some(f=>f.chain.some(c=>c.key==="interrupt")));
});
test("重试恢复满血道具。同一输入产生完全一致的战斗记录",()=>{
  const cfg=D.fresh();const a=play(C.create(cfg)),b=play(C.create(cfg));
  assert.deepEqual(a.history,b.history);assert.equal(a.ended,"win");
  assert.equal(a.seq,19);assert.equal(a.units.knight.hp,40);
  const w=play(C.create(D.sample(5)));assert.equal(w.seq,12);assert.equal(w.units.knight.hp,27);
  assert.deepEqual(C.create(cfg).bag,{water:1,potion:1,bomb:1,ether:1});
});
test("首次分歧忽略额外的道具日志，但会检测技能、反应、实际伤害和目标变化",()=>{
  const dry=play(C.create()),wet=play(C.create(D.sample(5))),bucket=C.create();
  C.useItem(bucket,"water");play(bucket);
  assert.equal(C.compare(wet.history,bucket.history),null);
  assert.equal(C.compare(dry.history,wet.history).index,1);
  const p=D.fresh();p.actors.knight.rules[1].reserve=0;
  const different=C.compare(play(C.create(p)).history,dry.history);
  assert.equal(different.index,2);assert.equal(different.now.chain[0].key,"counter");
});
test("全员与全部技能、武器的组合均可结算，无递归反应与资源越界",()=>{
  for(const id of C.party)for(const k of Object.keys(D.skills))for(const weapon of Object.keys(D.weapons)){
    const cfg=D.sample(5);cfg.actors[id].weapon=weapon;
    cfg.actors[id].rules=[D.rule(k,"always",C.options(k).target[0])];
    play(C.create(cfg));
  }
});
