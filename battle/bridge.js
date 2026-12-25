// West Bridge. One encounter, fixed AP/PP budgets. Rules are data used by
// both sides, by the editor, and by the post-battle decision trace.
const BridgeBattle=(()=>{
 const heroes=['knight','witch','hunter','traveler'],rivals=['a','b','c'];
 const unit=(hp,speed,ap,pp,power,magic)=>({hp,speed,ap,pp,power,magic});
 const stats={
  knight:unit(62,19,3,2,14,5),witch:unit(36,15,3,2,6,17),
  hunter:unit(39,11,3,2,15,8),traveler:unit(44,20,3,2,9,14),
  a:unit(61,17,3,1,17,4),b:unit(42,16,3,1,16,5),c:unit(54,13,3,1,6,21)
 };
 const charms={none:'无饰品',speed:'羽饰 · 速度 +6',ap:'琥珀戒 · AP +1',pp:'月纹章 · PP +1'};
 const windows={turn:'主动行动',cast:'敌方吟唱时',guard:'单体受击前',after:'主动命中后'};
 const skill=(name,cost,info,opt={})=>({name,cost,info,phase:'turn',...opt});
 const skills={
  smash:skill('碎甲斩',1,'单体，留下破甲。强击或雷枪能消耗破甲追加 12 点。',{melee:true}),
  hit:skill('强击',1,'单体，消耗破甲追加 12 点。',{melee:true}),
  bolt:skill('魔力弹',1,'单体魔法，无需吟唱。',{magic:true}),
  lance:skill('雷枪',2,'单体雷击，潮湿追加 8 点。消耗破甲追加 12 点。',{magic:true,cast:true,thunder:true}),
  storm:skill('连锁闪电',2,'雷击敌方全体，每个潮湿目标多受 8 点。',{magic:true,cast:true,thunder:true,area:true}),
  rain:skill('唤雨',1,'打湿敌方全体，持续至本场结束。',{magic:true,area:true}),
  sweep:skill('横扫',2,'近战攻击敌方全体。',{melee:true,area:true}),
  shot:skill('贯穿箭',2,'重击一名敌人，可直接瞄准后方。'),
  heal:skill('治疗术',1,'治疗一名受伤的同伴，也能治疗自己。',{heal:true}),
  cover:skill('掩护',1,'同伴遭单体攻击前，代为承受并减伤 8 点。',{phase:'guard',ally:true}),
  block:skill('格挡',1,'自己遭单体攻击前，减伤 11 点。',{phase:'guard',ally:true}),
  counter:skill('反击',1,'自己受到近战伤害且存活后，反击出手者。',{phase:'after',melee:true}),
  chase:skill('追射',1,'其他队员命中后，追击其中一名存活目标。',{phase:'after'}),
  aid:skill('急救',1,'受伤后立即治疗一名本次被打伤且存活的队员。',{phase:'after',heal:true}),
  interrupt:skill('破咏箭',2,'在吟唱时打断并伤害施法者，对方仍消耗 AP。',{phase:'cast'}),
  spear:skill('贯阵突刺',1,'刺向最前两人，第二人承受一半伤害。',{melee:true,area:true,enemy:true}),
  ambush:skill('突袭',1,'单体近战。',{melee:true,enemy:true}),
  flame:skill('烈焰风暴',2,'吟唱，对敌方全体造成魔法伤害。',{magic:true,cast:true,area:true,enemy:true}),
  fire:skill('炎矢',1,'单体魔法，无需吟唱。',{magic:true,enemy:true})
 };
 const conditions={
  any:'不限',half:'目标生命 ≤ 50%',critical:'目标生命 ≤ 25%',hurt:'目标受伤',healthy:'目标满血',
  broken:'目标已破甲',intact:'目标未破甲',wet:'目标潮湿',dry:'目标干燥',
  front:'目标在队首',last:'目标在队尾',selfHalf:'自身生命 ≤ 50%',selfFront:'自身在队首',
  ap2:'自身 AP ≥ 2',ap1:'自身 AP = 1',pp2:'自身 PP ≥ 2',pp3:'自身 PP ≥ 3',
  many:'敌人 ≥ 2',alone:'敌人仅 1 名',wet2:'潮湿敌人 ≥ 2',first:'首轮',later:'第二轮起',
  spell:'本次为魔法',physical:'本次为物理',thunder:'本次为雷击',single:'本次为单体',group:'本次为群攻',
  knight:'目标为骑士',witch:'目标为月亮',hunter:'目标为雪',traveler:'目标为花',
  a:'目标为枪卫',b:'目标为刺客',c:'目标为咒术师'
 };
 const preferences={
  preferFirst:'队首优先',preferLast:'队尾优先',preferLow:'生命最低优先',preferRatio:'生命比例最低优先',
  preferHigh:'生命最高优先',preferMagic:'魔力最高优先',preferFast:'速度最快优先',
  preferBroken:'破甲优先',preferWet:'潮湿优先',preferSelf:'自己优先'
 };
 const isPreference=k=>Object.hasOwn(preferences,k);
 const describe=k=>isPreference(k)?preferences[k]:conditions[k];
 const rule=(key,c1='any',c2='any')=>({key,c1,c2,on:true});
 const dangers=[
  {title:'枪阵',order:['a','b','c'],hint:'枪卫贯穿前两人，刺客找魔力最高者，咒术师吟唱群攻。',
   rules:{a:[rule('spear'),rule('counter')],b:[rule('ambush','preferMagic')],
    c:[rule('flame','many'),rule('fire','preferLow')]}},
  {title:'伏击',order:['b','c','a'],hint:'刺客和炎矢集火队尾，枪卫会掩护咒术师。',
   rules:{b:[rule('ambush','preferLast'),rule('block')],c:[rule('fire','preferLast')],
    a:[rule('cover','c'),rule('spear')]}}
 ];
 function plan(){
  return {order:heroes.slice(),mode:0,charms:Object.fromEntries(heroes.map(id=>[id,'none'])),rules:{
   knight:[rule('cover','witch'),rule('counter','pp2'),rule('smash','intact','preferLow'),rule('hit','preferLow')],
   witch:[rule('storm','wet2'),rule('lance','broken','preferLow'),rule('bolt','preferLow'),rule('block','half')],
   hunter:[rule('interrupt'),rule('chase','any','preferLow'),rule('shot','preferLow'),rule('hit','preferLow')],
   traveler:[rule('aid','half','preferRatio'),rule('heal','half','preferRatio'),rule('rain','dry','many'),rule('bolt','preferLow')]
  }};
 }
 const limit=10;
 const targetSide=s=>s.heal||s.ally?'friend':'enemy';
 function filters(key){
  const s=skills[key],ally=targetSide(s)==='friend';
  const omit=(ally?rivals:heroes).slice();
  if(ally)omit.push('broken','intact','wet','dry');
  if(s.phase==='turn')omit.push('physical','spell','thunder','group','single');
  if(s.phase==='guard')omit.push('group','single');
  if(s.phase==='cast')omit.push('physical','spell');
  const choices=Object.keys(conditions).filter(c=>!omit.includes(c));
  if(s.area||['guard','cast'].includes(s.phase)||key==='counter')return choices;
  return choices.concat(Object.keys(preferences).filter(k=>s.heal?!['preferWet','preferBroken'].includes(k):k!=='preferSelf'))
 }
 // Import a copy. Two existing restrictions outrank any old third preference.
 function readPlan(saved,mode){
  if(!Array.isArray(saved?.order)||saved.order.length!==heroes.length||
    !heroes.every(id=>saved.order.includes(id)))return null;
  const p=plan();p.mode=mode;p.order=saved.order.slice();
  let omitted=0;
  for(const id of heroes){
   const charm=saved.charms?.[id],list=saved.rules?.[id];
   if(typeof charm!=='string'||!Object.hasOwn(charms,charm)||!Array.isArray(list)||list.length>limit)return null;
   p.charms[id]=charm;p.rules[id]=[];
   for(const r of list){
    if(typeof r?.key!=='string'||!Object.hasOwn(skills,r.key)||skills[r.key].enemy||typeof r.on!=='boolean')return null;
    const allowed=filters(r.key);
    if(!allowed.includes(r.c1)||!allowed.includes(r.c2))return null;
    const row={key:r.key,c1:r.c1,c2:r.c2,on:r.on};
    if(r.aim!==undefined&&r.aim!=='first'){
     if(typeof r.aim!=='string')return null;
     const key='prefer'+r.aim[0]?.toUpperCase()+r.aim.slice(1);
     if(!allowed.includes(key))return null;
     if(row.c2==='any')row.c2=key;
     else if(row.c1==='any')row.c1=key;
     else omitted++
    }
    p.rules[id].push(row)
   }
  }
  return {plan:p,omitted}
 }
 function value(id,key){
  const {power:p,magic:m}=stats[id];
  return {hit:p,smash:p-4,bolt:Math.ceil(m*.8),lance:m+10,storm:Math.ceil(m*.78),rain:3,
   sweep:Math.ceil(.75*p),shot:2*p+2,heal:m+6,chase:Math.ceil(.7*p),counter:p,
   interrupt:Math.ceil(.67*p),aid:Math.ceil(.67*m)+4,ambush:p,spear:p,flame:m,fire:m-2}[key]||0
 }
 function init(p){
  const formation=p.order.slice(),enemies=dangers[p.mode].order.slice(),units={};
  for(const id of heroes.concat(rivals)){
   const s=stats[id],charm=p.charms[id];
   const ap=s.ap+(charm==='ap'),pp=s.pp+(charm==='pp');
   units[id]={friend:heroes.includes(id),max:s.hp,hp:s.hp,speed:s.speed+(charm==='speed'?6:0),
    ap,pp,maxAP:ap,maxPP:pp,broken:false,wet:false};
  }
  const order=formation.concat(enemies).sort((a,b)=>units[b].speed-units[a].speed);
  return {formation,enemies,units,order}
 }
 // Strict filters run first. A preference narrows the remaining pool only
 // when it matches. A second preference breaks ties, then seat order wins.
 function prefer(pool,cond,id,u){
  if(cond==='preferFirst')return [pool[0]];
  if(cond==='preferLast')return [pool.at(-1)];
  const score=k=>({preferLow:-u[k].hp,preferRatio:-u[k].hp/u[k].max,
   preferHigh:u[k].hp,preferFast:u[k].speed,preferMagic:stats[k].magic,
   preferBroken:+u[k].broken,preferWet:+u[k].wet,preferSelf:+(k===id)})[cond];
  const best=Math.max(...pool.map(score));
  return pool.filter(k=>score(k)===best)
 }
 function create(p){
  const {formation,enemies,units:u,order}=init(p),steps=[];
  const lists={...p.rules,...dangers[p.mode].rules};
  const live=ids=>ids.filter(id=>u[id].hp>0);
  const friends=id=>live(u[id].friend?formation:enemies);
  const foes=id=>live(u[id].friend?enemies:formation);
  const standing=()=>live(formation).length&&live(enemies).length;
  const copy=()=>Object.fromEntries(Object.entries(u).map(([id,v])=>[id,{...v}]));
  let round=1,duration=0;
  function matches(c,id,k,source){
   const t=u[k],v=u[id],line=friends(k),opp=foes(id);
   return {any:true,half:t.hp*2<=t.max,critical:t.hp*4<=t.max,hurt:t.hp<t.max,healthy:t.hp===t.max,
    broken:t.broken,intact:!t.broken,wet:t.wet,dry:!t.wet,front:line[0]===k,last:line.at(-1)===k,
    selfHalf:v.hp*2<=v.max,selfFront:friends(id)[0]===id,ap2:v.ap>=2,ap1:v.ap===1,pp2:v.pp>=2,pp3:v.pp>=3,
    many:opp.length>=2,alone:opp.length===1,wet2:opp.filter(a=>u[a].wet).length>=2,
    first:round===1,later:round>1,spell:!!source?.magic,physical:!source?.magic,thunder:!!source?.thunder,
    group:!!source?.area,single:!source?.area}[c]??(c===k)
  }
  // Candidate sets only include legal subjects of the current event.
  function candidates(key,id,ctx){
   const s=skills[key];
   if(s.phase==='turn')return s.heal?friends(id).filter(k=>u[k].hp<u[k].max):foes(id);
   const {actor,ids,source}=ctx,opposed=u[actor].friend!==u[id].friend;
   if(key==='cover')return opposed&&!ids.includes(id)?ids:[];
   if(key==='block')return opposed&&ids.includes(id)?[id]:[];
   if(key==='interrupt')return opposed?[actor]:[];
   if(key==='counter')return opposed&&source.melee&&ids.includes(id)&&u[actor].hp?[actor]:[];
   if(key==='aid')return opposed?live(ids).filter(k=>u[k].hp<u[k].max):[];
   return !opposed&&id!==actor?live(ids):[]
  }
  function decide(id,phase,ctx={}){
   const trace=[],pool=phase==='turn'?'ap':'pp',label=pool.toUpperCase();
   for(const [i,r] of lists[id].entries()){
    const s=skills[r.key];
    if(s.phase!==phase)continue;
    const possible=candidates(r.key,id,ctx);
    if(!possible.length&&phase!=='turn')continue;
    const row={n:i+1,key:r.key,why:''};trace.push(row);
    if(!r.on){row.why='已停用';continue}
    if(!possible.length){row.why='没有受伤的同伴';continue}
    let picks=possible;
    const clauses=[r.c1,r.c2].filter(c=>c!=='any');
    for(const cond of clauses){
     if(isPreference(cond))continue;
     picks=picks.filter(k=>matches(cond,id,k,ctx.source));
     if(!picks.length){row.why='不满足「'+conditions[cond]+'」';break}
    }
    if(!picks.length)continue;
    if(u[id][pool]<s.cost){row.why=label+' 不足，剩 '+u[id][pool]+'，需要 '+s.cost;continue}
    for(const cond of clauses.filter(isPreference))picks=prefer(picks,cond,id,u);
    const ids=r.key==='spear'?possible.slice(0,2):s.area?possible:[picks[0]];
    const selected=clauses.map(describe);
    row.why=selected.join(' · ')||'时机符合';row.used=true;
    return {id,ids,key:r.key,s,pool,trace,n:row.n}
   }
   return {id,trace}
  }
  function frame(id,key,len=1.28,hit=.55){
   return {id,key,len,hit,start:duration,round,before:copy(),blows:[],notes:[],trace:[],skips:[]}
  }
  function spend(d){
   const {id,key,s,pool,n,trace}=d;
   const f=frame(id,s.name,s.phase!=='turn'?1.04:s.magic?1.48:1.27,s.phase!=='turn'?.42:.58);
   Object.assign(f,{skill:key,phase:s.phase,n,trace,pool,cost:s.cost,ids:d.ids.slice(),reason:trace.at(-1).why});
   u[id][pool]-=s.cost;
   return f
  }
  function push(f){f.after=copy();steps.push(f);duration+=f.len}
  function change(f,id,amount){
   const t=u[id],actual=Math.min(t.max-t.hp,Math.max(-t.hp,amount))||0;
   t.hp+=actual;f.blows.push({id,amount:actual,at:f.hit+f.blows.length*.075})
  }
  function apply(f,ids,reduction=0){
   const {id,skill:key}=f,s=skills[key];
   ids.forEach((k,i)=>{
    let n=value(id,key);
    if(s.heal){change(f,k,n);return}
    if(key==='spear'&&i)n=Math.floor(n/2);
    if(s.thunder&&u[k].wet){n+=8;if(!f.notes.includes('潮湿增伤'))f.notes.push('潮湿增伤')}
    if(u[k].broken&&['hit','lance'].includes(key)){n+=12;u[k].broken=false;f.notes.push('击破 +12')}
    if(key==='smash'){u[k].broken=true;f.notes.push('破甲')}
    if(key==='rain')u[k].wet=true;
    change(f,k,-Math.max(0,n-reduction))
   });
   if(key==='rain')f.notes.push('全体潮湿')
  }
  // A spell can be stopped once, a single hit can be intercepted once.
  // Reactions cannot open another reaction window.
  function pre(phase,ctx,skips){
   for(const id of order){
    if(!u[id].hp)continue;
    const d=decide(id,phase,ctx);
    if(d.s)return d;
    if(d.trace.length)skips.push({id,trace:d.trace})
   }
  }
  function act(d){
   const {id:actor,s:source}=d,ctx={actor,source,ids:d.ids};
   const skips=[];
   const stop=source.cast&&pre('cast',ctx,skips);
   if(stop){
    const cast=spend(d);cast.key='吟唱 · '+source.name;cast.notes.push('遭打断');cast.skips=skips;cast.len=.86;
    push(cast);
    const arrow=spend(stop);apply(arrow,stop.ids);arrow.notes.push('取消'+source.name);push(arrow);return
   }
   const guard=!source.area&&!source.heal&&pre('guard',ctx,skips);
   let reduction=0;
   if(guard){
    const f=spend(guard);
    reduction=guard.key==='cover'?8:11;f.notes.push('减伤 '+reduction);
    f.protect=d.ids[0];ctx.ids=[guard.id];push(f)
   }
   const f=spend(d);f.skips=skips;
   if(guard){f.guarded=guard.id;f.protect=d.ids[0];f.notes.push(guard.s.name+'减伤')}
   apply(f,ctx.ids,reduction);push(f);
   if(source.heal)return;
   ctx.ids=f.blows.filter(b=>b.amount<0).map(b=>b.id);
   for(const id of order){
    if(!standing())break;
    if(!u[id].hp)continue;
    const response=decide(id,'after',ctx);
    if(response.s){
     const follow=spend(response);apply(follow,response.ids);push(follow)
    }else if(response.trace.length)f.skips.push({id,trace:response.trace})
   }
  }
  push(frame(formation[0],'入场',0,0));
  // Every productive pass spends at least 1 AP. Waiting preserves AP.
  while(standing()&&order.some(id=>u[id].hp&&u[id].ap)){
   let acted=false;
   for(const id of order){
    if(!standing())break;
    if(!u[id].hp||!u[id].ap)continue;
    const d=decide(id,'turn');
    if(d.s){act(d);acted=true}
    else{
     const f=frame(id,'待机',.78,.2);f.trace=d.trace;
     f.reason='保留 '+u[id].ap+' AP · '+(d.trace[0]?.why||'未设置主动技');push(f)
    }
   }
   if(!acted||!standing()||!order.some(id=>u[id].hp&&u[id].ap))break;
   round++
  }
  const survivors=live(formation);
  const sum=(ids,key)=>ids.reduce((n,k)=>n+u[k][key],0);
  const diff=sum(formation,'hp')*sum(enemies,'max')-sum(enemies,'hp')*sum(formation,'max');
  const ended=diff>0?'win':diff<0?'loss':'limit';
  const result=ids=>+(100*sum(ids,'hp')/sum(ids,'max')).toFixed(1);
  push(frame(formation[0],{win:'胜利',loss:'落败',limit:'平局'}[ended],0,0));
  return {steps,formation,enemies,order,units:u,duration,ended,survivors,round,score:[result(formation),result(enemies)]}
 }
 function at(reel,t){
  const i=Math.max(1,reel.steps.findLastIndex(s=>s.start<=t));
  const f=reel.steps[i],dt=t-f.start;
  return {f,i,dt,t,reel,label:f.key,actor:f.id,impact:dt-f.hit}
 }
 return {plan,rule,init,create,at,value,stats,skills,conditions,preferences,isPreference,describe,filters,readPlan,dangers,heroes,rivals,windows,charms,limit};
})();
if(typeof module!=='undefined')module.exports=BridgeBattle;
