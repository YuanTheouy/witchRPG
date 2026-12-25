// West Bridge: the line is the turn order. A spell only travels one seat.
// No renderer, clock, inventory or random source participates in resolution.
const BridgeBattle=(()=>{
 const heroes=['knight','witch','traveler','hunter'], rivals=['a','b','c'];
 const stats={
  knight:{hp:55,power:14,magic:6,gift:'护盾',hint:'为下一人挡 12 点伤害，持续本轮。'},
  witch:{hp:32,power:7,magic:15,gift:'月影',hint:'下一人的伤害或治疗增加一半，向下取整。'},
  traveler:{hp:38,power:9,magic:12,gift:'花种',hint:'下一人本轮存活且生命不高于一半时，回复 12，限一次。'},
  hunter:{hp:35,power:13,magic:10,gift:'霜印',hint:'下一人打中的敌人，下次攻击减半。'},
  a:{hp:53},b:{hp:39},c:{hp:40}
 };
 const skills={hit:'强击',smash:'碎甲斩',bolt:'雷枪',sweep:'横扫',heal:'治疗术',pass:'不出手'};
 const conditions={always:'总是',wound:'有人不高于半血',broken:'敌方有人破甲',group:'敌人至少两名',hurt:'有人受伤'};
 const targets={low:'血最少',first:'最前方',last:'最后方'};
 const dangers=[
  {title:'枪阵',order:['a','b','c'],moves:{
   a:['贯阵突刺','前两人 · 17 / 9',[17,9],'front'],
   b:['突袭','血量最少者 · 12',[12],'low'],
   c:['烈焰风暴','全队 · 7',[7],'all']
  }},
  {title:'伏击',order:['b','c','a'],moves:{
   b:['突袭','队尾 · 26',[26],'last'],
   c:['炎矢','队尾 · 24',[24],'last'],
   a:['贯阵突刺','前两人 · 9 / 5',[9,5],'front']
  }}
 ];
 function plan(){
  const rule=(when,skill,other,aim='low')=>({when,skill,other,aim});
  return {order:['knight','witch','hunter','traveler'],mode:0,rules:{
   knight:rule('always','smash','hit'),witch:rule('broken','bolt','sweep'),
   hunter:rule('always','hit','sweep'),traveler:rule('wound','heal','smash')
  }}
 }
 function value(id,key){
  const {magic,power}=stats[id];
  return {hit:power,smash:power-5,bolt:magic,sweep:Math.ceil(power*.45),heal:magic+5}[key]||0;
 }
 function init(p){
  const formation=p.order.slice(0,3),enemies=dangers[p.mode].order;
  const units={};
  for(const id of heroes.concat(rivals)){
   const max=stats[id].hp;
   units[id]={friend:heroes.includes(id),hp:max,max,shield:0,seed:false,echo:false,ice:false,
    broken:false,chilled:false,bench:id===p.order[3]};
  }
  return {formation,enemies,units};
 }
 const live=(order,units)=>order.filter(id=>units[id].hp>0);
 function target(list,aim,units){
  if(aim==='first')return list[0];
  if(aim==='last')return list.at(-1);
  return list.reduce((a,b)=>units[b].hp<units[a].hp?b:a)
 }
 function threatened(p,id,units){
  const list=live(p.order.slice(0,3),units);
  const [,,,kind]=dangers[p.mode].moves[id];
  return kind==='front'?list.slice(0,2):kind==='all'?list:[target(list,kind,units)];
 }
 function decide(rule,allies,foes,u){
  const ok={always:true,wound:allies.some(k=>2*u[k].hp<=u[k].max),hurt:allies.some(k=>u[k].hp<u[k].max),
   broken:foes.some(k=>u[k].broken),group:foes.length>=2}[rule.when];
  const key=ok?rule.skill:rule.other;
  const reason=rule.when==='always'?'':conditions[rule.when]+(ok?'，条件成立':'，条件不成立');
  if(key==='pass')return {key,ids:[],reason:reason||'主动招式关闭'};
  if(key==='heal'){
   const pool=allies.filter(k=>u[k].hp<u[k].max);
   if(!pool.length)return {key:'pass',ids:[],reason:'无人受伤，治疗没有目标'};
   return {key,ids:[pool.reduce((a,b)=>u[a].hp/u[a].max<=u[b].hp/u[b].max?a:b)],reason};
  }
  if(key==='sweep')return {key,ids:foes,reason};
  const marked=foes.filter(k=>u[k].broken);
  const preferMarked=key==='bolt'&&marked.length>0;
  const pool=preferMarked?marked:foes;
  const aim=(preferMarked?'优先破甲 · ':'')+targets[rule.aim];
  return {key,ids:[target(pool,rule.aim,u)],reason,aim};
 }
 function create(p){
  const {formation,enemies,units:u}=init(p);
  const steps=[],enemy=dangers[p.mode];
  const copy=()=>Object.fromEntries(Object.entries(u).map(([k,v])=>[k,{...v}]));
  let duration=0,round=1;
  function event(key,id,reason='',len=1.38,hit=.63){
   return {key,id,reason,round,len,hit,before:copy(),start:duration,blows:[],notes:[]}
  }
  function push(f){
   f.after=copy();steps.push(f);duration+=f.len
  }
  function change(f,id,amount){
   const v=u[id],n=Math.min(v.max-v.hp,Math.max(-v.hp,amount));
   v.hp+=n;
   f.blows.push({id,amount:n,at:f.hit+f.blows.length*.09});
  }
  function bloom(){
   for(const id of formation){
    const v=u[id];
    if(v.seed&&v.hp>0&&v.hp*2<=v.max){
     const f=event('花种绽放',id,'生命不高于一半，花种生效',1.06,.38);
     v.seed=false;change(f,id,12);push(f)
    }
   }
  }
  function ally(id,i){
   const actor=u[id];
   const {key,ids,reason,aim}=decide(p.rules[id],live(formation,u),live(enemies,u),u);
   if(key==='pass'){push(event('待机',id,reason,.76,.3));return}
   const melee=['hit','smash','sweep'].includes(key);
   const f=event(skills[key],id,reason,melee?1.25:1.48,melee?.54:.66);
   f.aim=aim;
   const amount=Math.floor(value(id,key)*(actor.echo?1.5:1));
   if(actor.echo)f.notes.push('月影增幅');
   if(actor.ice&&key!=='heal')f.notes.push('霜印减攻');
   for(const k of ids){
    const v=u[k];
    if(key==='heal'){change(f,k,amount);continue}
    const shatter=v.broken&&(key==='hit'||key==='bolt');
    if(shatter){f.notes.push('击破 +10');v.broken=false}
    if(key==='smash'){v.broken=true;f.notes.push('留下破甲')}
    if(actor.ice)v.chilled=true;
    change(f,k,-amount-(shatter?10:0))
   }
   actor.echo=actor.ice=false;
   const recipient=live(formation.slice(i+1),u)[0];
   if(recipient&&live(enemies,u).length){
    const v=u[recipient];f.gift={key:stats[id].gift,to:recipient};
    if(id==='knight')v.shield=12;
    if(id==='traveler')v.seed=true;
    if(id==='witch')v.echo=true;
    if(id==='hunter')v.ice=true;
   }
   push(f);bloom()
  }
  function rival(id){
   const [key,why,hits]=enemy.moves[id];
   const f=event(key,id,why,id==='b'?1.79:1.56,id==='b'?.94:.67);
   if(u[id].chilled)f.notes.push('霜印减半');
   threatened(p,id,u).forEach((k,i)=>{
    const n=Math.floor((hits[i]||hits[0])*(u[id].chilled?.5:1));
    const shield=Math.min(n,u[k].shield);
    if(shield){u[k].shield-=shield;f.notes.push('护盾挡下 '+shield)}
    change(f,k,shield-n);
   });
   u[id].chilled=false;push(f);bloom()
  }
  push(event('入场',formation[0],'',0,0));
  let ended='limit';
  for(round=1;round<=6;round++){
   for(const id of formation)Object.assign(u[id],{seed:false,shield:0,echo:false,ice:false});
   for(let i=0;i<3;i++){
    if(u[formation[i]].hp)ally(formation[i],i);
    if(!live(enemies,u).length){ended='win';break}
    if(u[enemies[i]].hp)rival(enemies[i]);
    if(!live(formation,u).length){ended='loss';break}
   }
   if(ended!=='limit'||round===6)break;
  }
  const survivors=live(formation,u);
  push(event({win:'胜利',loss:'落败',limit:'僵持'}[ended],formation[0],'',0,0));
  return {steps,formation,enemies,units:u,duration,ended,survivors,round}
 }
 function at(reel,t){
  const i=Math.max(1,reel.steps.findLastIndex(s=>s.start<=t));
  const f=reel.steps[i],dt=t-f.start;
  return {f,i,dt,t,reel,label:f.key,actor:f.id,impact:dt-f.hit};
 }
 return {plan,init,create,at,value,threatened,stats,conditions,targets,skills,dangers,heroes,rivals};
})();
if(typeof module!=='undefined')module.exports=BridgeBattle;
