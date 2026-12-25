// One engine turn may contain several animations. Keep the actual event snapshots for seeking.
const Reel = ((D,C)=>{
  const captions={
    '连锁闪电':'三名守卫都已潮湿，雷击依次命中。',
    '追射':'雷击命中，猎人消耗 1 RP 追射。',
    '贯阵突刺':'长枪贯穿队首两人。',
    '贯穿箭':'瞄准生命最低的敌人。',
    '破咏箭':'猎人消耗 1 RP，打断吟唱。',
    '吟唱':'下一次行动将攻击全队。',
    '治疗术':'魔女的生命低于 45%，旅人优先治疗。',
    '雷枪':'雷枪命中破甲目标，追加雷伤。'
  };
  // Length and time of first impact in seconds.
  const timing={'入场':[3.15,3.15],'连锁闪电':[2.28,.98],'追射':[1.12,.56],
    '贯阵突刺':[2.12,.93],'突袭':[2.97,1.47],'贯穿箭':[1.32,.66],'吟唱':[1.15,.75],
    '破咏箭':[1.27,.53],'治疗术':[1.68,.7],'碎甲斩':[1.18,.55],'雷枪':[1.98,.94],'胜利':[3.45,4]};
  function create(far=false){
    const cfg=D.fresh();
    cfg.layout='line';
    cfg.formation=far?['knight','traveler','hunter','witch']:['knight','witch','traveler','hunter'];
    cfg.pipe=true;
    cfg.actors.hunter.rules.push(D.rule('interrupt','always','event'));
    const state=C.create(cfg);
    state.units.a.ai='pierce';
    state.units.a.intent='贯穿队首两人';
    state.units.b.intent='突袭魔力最高的队员';
    const steps=[];
    let duration=0;
    function add(key,id,round,before,after,effects=[],cover=false){
      const [len,hit]=timing[key];
      const blows=effects.map((e,i)=>({...e,at:hit+i*(key==='连锁闪电'?.176:.084)}));
      steps.push({key,id,round,before:C.copy(before),after:C.copy(after),blows,cover,hit,start:duration,len});
      duration+=len;
    }
    add('入场','witch',1,state.units,state.units);
    while(!state.ended){
      const f=C.step(state);
      const response=f.chain.find(c=>c.key!=='cover');
      if(response){
        const middle=C.copy(f.after);
        // Undo only reaction damage. A chase can strike the same enemy as the initial spell.
        for(const e of f.effects.filter(e=>e.source===response.actor))middle[e.id].hp-=e.amount;
        if(response.key==='interrupt'){
          middle[f.id].chant=true;
          delete middle[f.id].stopped;
        }
        middle[response.actor]=f.before[response.actor];
        add(f.action,f.id,f.round,f.before,middle,f.effects.filter(e=>e.source===f.id));
        add(D.skills[response.key].name,response.actor,f.round,middle,f.after,f.effects.filter(e=>e.source===response.actor));
      }else add(f.action,f.id,f.round,f.before,f.after,f.effects,f.chain.some(c=>c.key==='cover'));
    }
    if(state.ended!=='win')throw Error('请重新检查演示的战斗配置');
    add('胜利','witch',state.round,state.units,state.units);
    return {far,duration,steps,units:state.units,formation:cfg.formation,clash:steps.find(s=>s.key==='贯阵突刺').start};
  }
  function at(reel,t){
    const i=Math.max(0,reel.steps.findLastIndex(s=>s.start<=t));
    const f=reel.steps[i],dt=t-f.start;
    let label=f.key,note=captions[f.key],actor=f.id;
    const w=f.after.witch;
    if(f.key==='入场'){
      label='西桥';note=reel.far?'魔女在第 4 位，远离枪锋。':'魔女在第 2 位，紧邻骑士。';
    }
    if(f.key==='贯阵突刺')note=reel.far?'长枪贯穿骑士和旅人，魔女避开枪尖。':'长枪贯穿骑士，刺中第 2 位的魔女。';
    if(f.key==='突袭'){
      note='越过骑士，直取魔女。';
      if(dt>.77){
        if(f.cover){label='掩护';actor='knight';note='骑士与魔女相邻，花 1 RP 挡下突袭。'}
        else {note='魔女与骑士相隔两人，无法触发掩护。'}
      }
    }
    if(f.key==='碎甲斩')note=f.before[f.blows[0].id].broken>=f.round?'攻击已破甲的守卫，追加物理伤害。':'击碎护甲，为后续攻击创造机会。';
    if(f.key==='胜利'){label='战斗胜利';note='全员生还　·　魔女生命 '+w.hp+' / '+w.max+'　·　'+f.round+' 轮'}
    return {f,i,dt,t,reel,label,note,actor,impact:dt-f.hit};
  }
  return {create,at};
})(typeof module!=='undefined'?require('../data.js'):Content,typeof module!=='undefined'?require('../engine.js'):Combat);
if(typeof module!=='undefined')module.exports=Reel;
