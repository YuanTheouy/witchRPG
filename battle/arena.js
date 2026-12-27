/* 西桥独立对练。引擎为页面、回放、镜像测试共用。 */
const West=(()=>{
'use strict';
const LEN=13, cells=Array.from({length:LEN},(_,i)=>i+1);
const roles=[
 ['骑士','骑',9,18,0,4],['月魔女','月',6,14,1,6],
 ['雪魔女','雪',6,12,3,5],['花魔女','花',7,16,2,2]
];
const skills={};
const add=(id,name,cost,group,desc,phase='act',target='foe')=>{
 skills[id]={id,name,cost,group,desc,phase,target};
};
// 22 主动
add('edge','近斩',1,'近战','相邻敌人受 2 伤，可被掩护。');
add('reach','隔位刺',1,'近战','只打距离恰好 2 格的敌人，造成 3 伤。');
add('twirl','回环刀',1,'近战','两侧相邻敌人各受 2 伤。','act','self');
add('push','盾推',1,'位移','相邻敌人受 1 伤并后退 2 格。撞墙再受 1 伤，撞人则双方各受 1 伤。');
add('hook','飞爪',1,'位移','拉近同方向首个敌人至身边，造成 1 伤。中间不能有人。');
add('dash','冲锋',1,'位移','冲到同方向首个敌人面前，造成 1 伤。中间不能有人。');
add('swap','移形',1,'位移','与 5 格内的敌人互换，造成 1 伤。可越过同伴。');
add('cut','穿阵',1,'位移','穿越同方向首组连续敌人，沿途各造成 1 伤。敌后需有空格，友军会挡路。');
add('back','撤步斩',1,'位移','对相邻敌人造成 2 伤，再向后退 1 格。后方需空。');
add('relay','接应',1,'位移','与 4 格内的同伴换位，同伴获得 1 护盾。','act','mate');
add('step','进身',1,'位移','朝敌人走至多 2 个空格，获得 1 护盾。不能原地发动。');
add('ray','直箭',1,'射术','沿直线命中第一个单位，造成 2 伤。友方挡路时不开弓。');
add('pierce','贯光',2,'射术','沿选定方向打前两个单位，各受 3 伤。首人须为敌人，第二人可能是友军。');
add('aim','迟发箭',2,'射术','锁定一个敌人所在格，下次行动时自动释放，落点上的人受 4 伤，可误伤。');
add('bolt','月光',1,'术式','直接攻击场上任一敌人，造成 1 伤，无视沿途阻挡。可被掩护。');
add('fork','跳电',2,'术式','直击 1 人并跳向距其 2 格内最近的另一敌人，各受 2 伤。');
add('burst','星陨',2,'术式','选敌人所在格，中心受 2 伤，两侧各受 1 伤，不分敌我。');
add('pin','碎星',1,'术式','打击距自己恰好 3 格的敌人，造成 2 伤，不会被掩护。');
add('heal','催生',1,'支援','治疗一名受伤友军 2 点，可选自己。','act','ally');
add('ward','花篱',1,'支援','给一名护盾不足 2 的友军加 2 护盾，上限 2。','act','ally');
add('pair','并蒂',2,'支援','恢复一名受伤友军和相邻友军各 2 生命。','act','ally');
add('ready','蓄势',1,'支援','获得 1 护盾。下轮起可追加一次，仍需 PP，用完可再准备。','act','self');
// 5 常规反应 + 6 有前置的追加
add('cover','代挡',1,'防护','相邻队友即将被近斩或月光击中时，替其承受并减伤 1。','cover','mate');
add('block','格挡',1,'防护','自身受击前减伤 1。每次伤害仅能格挡或代挡一次。','guard','self');
add('aid','缝合',1,'防护','有友军受伤后，若其仍活着且不超过半血，回复 1 生命。含自己。','aid','ally');
add('dodge','闪身',1,'防护','迟发箭即将落在脚下时，向己方后方闪避一格。后方需空。','dodge','self');
add('wind','冰推',1,'追加','敌人移入相邻格时，推远 1 格。碰撞各受 1 伤，可接队友的追加。','enter','foe');
add('ambush','伏击',1,'追加','敌人移动后刚好落在距离 3 格处，对其造成 2 伤。','enter','foe');
add('thorn','迎击',1,'追加','敌人移入相邻格时造成 2 伤。自己拉人也能触发。','enter','foe');
add('lunge','突刺',1,'追加','自己移动后新贴近敌人，对其造成 2 伤。','land','foe');
add('echo','追月',1,'追加','另一友军命中敌人后，若该敌人仍存活，追击 1 伤。','hurt','foe');
add('riposte','回击',1,'追加','受到相邻敌人的伤害且仍存活时，对其造成 2 伤。','hurt','foe');
add('divert','换影',1,'反制','脚下被锁定，或移进已锁定的格子时，与一名敌人换位，不能选这支箭的射手。每人对每支箭限一次。','lock','foe');
const cond={
 any:'不限',one:'只在首轮',later:'第 2 轮起',third:'第 3 轮起',last:'自身只剩 1 AP',pp:'自身还有 PP',low:'自身半血以下',
 exposed:'自身格被瞄准',notReady:'自身未蓄势',armed:'自身已就绪',bare:'自身无护盾',threat:'有敌人贴身',calm:'没有敌人贴身',
 dist1:'只选相邻',dist2:'只选第 2 格',dist3:'只选第 3 格',far:'至少相隔 3 格',single:'目标身旁无同伴',
 pair:'目标身旁有同伴',soft:'目标半血以下',blood:'目标受过伤',fragile:'目标剩余 ≤ 2 血',noShield:'目标无护盾',withAp:'目标还有 AP',noPp:'目标没有 PP',
 locked:'目标格被瞄准',safe:'目标格未被瞄准',casting:'目标正在瞄准',crash:'可以撞人或墙',into:'能推入瞄准格',
 only0:'只选骑士',only1:'只选月魔女',only2:'只选雪魔女',only3:'只选花魔女',
 weak:'血量最低优先',near:'最近优先',long:'最远优先',quick:'速度最高优先',bunched:'相邻成群优先',channel:'瞄准者优先',thin:'无护盾优先',
 pr0:'骑士优先',pr1:'月魔女优先',pr2:'雪魔女优先',pr3:'花魔女优先'
};
const names=Object.keys(cond),prior=names.slice(names.indexOf('weak'));
function allowed(k){
 const z=skills[k],self=z.target==='self';
 return names.filter(key=>{
  if(prior.includes(key))return (z.phase==='act'||z.phase==='lock')&&!self;
  if(key==='crash'||key==='into')return k==='push'||k==='wind';
  if(names.indexOf(key)>=names.indexOf('dist1'))return !self;
  if(key==='notReady'||key==='armed')return k!=='ready'&&z.group!=='追加';
  return true;
 })
}
const entry=(v)=>{const [id,a='any',b='any']=v.split(':');return {id,a,b,on:true}};
const sets=[
 ['桥头小队','先蓄势，利用换位和击退把敌人送进伏击范围。',[4,3,5,1],[
 'aim:one:pr3 swap:pair hook:far push:crash edge ray bolt cover block:low',
 'ready:one pin fork:pair:weak bolt:weak ambush echo:fragile',
 'ready:one reach:dist2 ray:calm bolt:weak wind:safe thorn riposte block:low',
 'heal:soft:weak pin fork:pair:weak bolt:weak aid:fragile'
 ]],
 ['护送阵','护住后排，用迟发箭逼对手换位。',[5,4,6,3],[
 'push:crash edge dash reach bolt cover block:low',
 'aim:one:weak fork:pair:weak pin bolt:weak block:low',
 'ready:one reach ray bolt:weak ambush echo dodge',
 'pair:soft:pair heal:soft:weak ward:one:pr0 bolt aid:fragile'
 ]],
 ['突入阵','穿阵与移形切进后排，准备后衔接突刺。',[5,6,2,3],[
 'ready:one cut twirl swap:pr1:long ray lunge riposte block:low',
 'aim:one:pr2 burst:pair:weak pin bolt:weak block',
 'reach swap:one:pr3 back edge pin bolt dodge',
 'heal:soft:weak pin bolt:weak aid:soft'
 ]],
 ['撞击阵','先准备迎击，再把敌人拉近，推回人堆。',[6,1,3,5],[
 'ready:one hook:far push:crash reach dash edge bolt thorn lunge block:low',
 'aim:one:weak pin fork:pair:weak bolt:weak block:low',
 'ready:one reach ray bolt:weak wind:crash ambush echo',
 'heal:soft:weak pin fork:pair:weak bolt:weak aid'
 ]],
 ['游击阵','分散站位，利用射程和后撤。',[2,1,6,4],[
 'step:one dash push:crash edge bolt cover block',
 'aim:one:quick pin bolt:weak dodge block',
 'back pierce:pair ray reach bolt:weak dodge block',
 'relay:locked heal:soft:weak pin fork:pair bolt:weak aid'
 ]]
];function team(i=0){const [title,,pos,spec]=sets[i];return {title,units:roles.map((r,j)=>({slot:pos[j],hp:r[2],spd:r[3],ap:4,pp:2,rules:spec[j].split(' ').map(entry)}))}}
function validate(t){
 const allowedInt=(n,l,h)=>Number.isInteger(n)&&n>=l&&n<=h;
 if(!t||!Array.isArray(t.units)||t.units.length!==4||new Set(t.units.map(x=>x.slot)).size!==4)throw Error('需要四个不同站位');
 const units=t.units.map(u=>{
  if(!allowedInt(u.slot,1,6)||!allowedInt(u.hp,5,10)||!allowedInt(u.spd,8,24)||!allowedInt(u.ap,2,6)||!allowedInt(u.pp,0,4))throw Error('属性超出范围');
  if(!Array.isArray(u.rules)||u.rules.length>10)throw Error('每人最多十条战术');
  const rules=u.rules.map(({id,a,b,on})=>{
   if(typeof id!=='string'||!Object.hasOwn(skills,id)||!allowed(id).includes(a)||!allowed(id).includes(b)||typeof on!=='boolean')throw Error('战术数据不合法');
   return {id,a,b,on}
  });
  return {slot:u.slot,hp:u.hp,spd:u.spd,ap:u.ap,pp:u.pp,rules}
 });
 return {title:sets.find(s=>s[0]===t.title)?.[0]||'自定义',units};
}
const dir=a=>a.side?-1:1;
const dist=(a,b)=>Math.abs(a.x-b.x);
const label=a=>(a.side?'敌':'我')+'·'+roles[a.role][0];
function init(teams,width=LEN){return teams.flatMap((t,s)=>t.units.map((u,r)=>({
 id:s*4+r,side:s,role:r,x:s?width+1-u.slot:u.slot,max:u.hp,hp:u.hp,ap:u.ap,pp:u.pp,spd:u.spd,shield:0,ready:0,aim:0,rules:u.rules
})))}
const snapshot=all=>all.map(({rules,...v})=>v);
function run(teams,opt={}){
 const width=opt.width??LEN,within=x=>x>=1&&x<=width;
 const all=init(teams,width),events=[],uses={},first=opt.first||0,fast=!!opt.fast;
 const shots=new Map();
 const tally={crashes:0,wall:0,edge:width,duels:0,counters:0,wasted:0,armed:0,extra:0,chain:0,friendly:0,passes:0,displaced:0,active:0,maxDepth:0};
 const initial=[0,1].map(s=>all.filter(v=>v.side===s).reduce((n,v)=>n+v.hp,0));
 const bound=all.reduce((n,u)=>n+2*u.ap,4);
 let round=0,steps=0,depth=0,end='',sortList=[],root=0;
 const alive=()=>all.filter(v=>v.hp>0);
 const get=x=>all.find(a=>a.hp&&a.x===x);
 const foes=a=>all.filter(b=>b.hp&&b.side!==a.side);
 const friends=a=>all.filter(b=>b.hp&&b.side===a.side);
 const locked=x=>all.some(v=>v.hp&&v.aim===x);
 const group=b=>all.some(v=>v.hp&&v.side===b.side&&dist(v,b)===1);
 const score=s=>all.reduce((n,v)=>n+(v.side===s?v.hp:0),0);
 const front=(a,b)=>dir(a)*(b.x-a.x);
 const near=(a,b,c)=>dist(a,b)-dist(a,c)||front(a,c)-front(a,b);
 function rec(a,k,msg,targets=[],meta={}){
  if(++steps>600)throw Error('反应链超出上限');
  if(!fast)events.push({round,root,actor:a?.id??-1,key:k,msg,ids:targets.map(x=>x.id),units:snapshot(all),...meta});
 }
 const adjust=(id,n)=>opt.values?.[id]??n;
 function spend(a,k){
  const z=skills[k];a[z.phase==='act'?'ap':'pp']-=z.cost;
  if(z.phase==='act')tally.active++;
  if(z.group==='追加'){a.ready=0;tally.extra++;if(depth>0)tally.chain++}
  if(a.pp<0||a.ap<0)throw Error('资源透支');uses[k]=(uses[k]||0)+1;
 }
 function look(a,d,max=width){
  const units=[];for(let x=a.x+d;within(x)&&units.length<max;x+=d){let b=get(x);if(b)units.push(b)}
  return units;
 }
 function trace(a,b,n){
  const d=Math.sign(b.x-a.x);
  let x=b.x,obstacle=null,crash=false;
  for(let i=0;i<n;i++){
   const next=x+d;obstacle=get(next);
   if(!within(next)||obstacle){crash=true;break}x=next;
  }
  return {x,obstacle,crash}
 }
 function matches(a,b,k,c){
  if(c==='any'||prior.includes(c))return true;
  switch(c){
   case 'one':return round===1;case 'later':return round>=2;case 'third':return round>=3;
   case 'last':return a.ap===1;case 'pp':return a.pp>0;case 'low':return a.hp*2<=a.max;
   case 'exposed':return locked(a.x);case 'notReady':return !a.ready;case 'armed':return a.ready>0&&a.ready<=round;
   case 'bare':return !a.shield;case 'threat':return foes(a).some(f=>dist(a,f)===1);case 'calm':return !foes(a).some(f=>dist(a,f)===1);
   case 'dist1':case 'dist2':case 'dist3':return dist(a,b)===+c.at(-1);case 'far':return dist(a,b)>=3;
   case 'single':return !group(b);case 'pair':return group(b);case 'soft':return b.hp*2<=b.max;
   case 'blood':return b.hp<b.max;case 'fragile':return b.hp<=2;case 'noShield':return !b.shield;
   case 'withAp':return b.ap>0;case 'noPp':return !b.pp;case 'locked':return locked(b.x);case 'safe':return !locked(b.x);
   case 'casting':return !!b.aim;
   case 'crash':return trace(a,b,k==='wind'?1:2).crash;
   case 'into':{let x=trace(a,b,k==='wind'?1:2).x;return x!==b.x&&locked(x)}
   default:return c.startsWith('only')&&b.role===+c.at(-1);
  }
 }
 function rank(a,b,c){
  switch(c){
   case 'near':return dist(a,b);case 'long':return -dist(a,b);case 'weak':return b.hp;case 'quick':return -b.spd;
   case 'bunched':return +!group(b);case 'channel':return +!b.aim;case 'thin':return b.shield;
   default:return c.startsWith('pr')?+(b.role!==+c.at(-1)):0;
  }
 }
 const filtered=(a,b,k,r)=>matches(a,b,k,r.a)&&matches(a,b,k,r.b);
 function cross(a,b){
  const d=Math.sign(b.x-a.x);let x=b.x,group=[];
  while(within(x)){let v=get(x);if(!v)return {x,group};if(v.side===a.side)return null;group.push(v);x+=d}
  return null
 }
 function legal(a,b,k){
  const d=Math.sign(b.x-a.x),n=dist(a,b);
  switch(k){
   case 'edge':case 'push':return n===1;
   case 'back':return n===1&&within(a.x-d)&&!get(a.x-d);
   case 'twirl':return foes(a).some(v=>dist(a,v)===1);
   case 'reach':return n===2;case 'pin':return n===3;
   case 'hook':case 'dash':return n>1&&look(a,d,1)[0]===b;
   case 'ray':case 'pierce':return look(a,d,1)[0]===b;
   case 'cut':return look(a,d,1)[0]===b&&!!cross(a,b);
   case 'step':return n>1&&!get(a.x+d);
   case 'swap':return n<=5;
   case 'heal':case 'pair':return b.hp<b.max;
   case 'relay':return a!==b&&n<=4;
   case 'ward':return b.shield<2;
   case 'ready':return !a.ready&&a.pp>0&&a.rules.some(r=>r.on&&skills[r.id].group==='追加');
   default:return true
  }
 }
 function pick(a){
  const why=[];
  for(const [i,r] of a.rules.entries()){
   const k=r.id,z=skills[k];
   if(!r.on||z.phase!=='act')continue;
   const fail=m=>{if(!fast)why.push((i+1)+' · '+z.name+'　'+m)};
   if(a.ap<z.cost){fail('AP 不足');continue}
   let candidates=z.target==='self'?[a]:z.target==='foe'?foes(a):friends(a);
   candidates=candidates.filter(b=>legal(a,b,k));
   if(!candidates.length){fail(k==='ready'?'已有准备、无 PP 或未配置追加':'射程、目标或落点不合适');continue}
   candidates=candidates.filter(b=>filtered(a,b,k,r));
   if(!candidates.length){fail('不满足 '+[r.a,r.b].filter(c=>c!=='any').map(c=>cond[c]).join(' / '));continue}
   candidates.sort((u,v)=>rank(a,u,r.a)-rank(a,v,r.a)||rank(a,u,r.b)-rank(a,v,r.b)||near(a,u,v));
   return {k,b:candidates[0],idx:i,why}
  }return {why};
 }

 function response(a,phase,offer){
  if(!a.hp||!a.pp)return null;
  for(const [i,r] of a.rules.entries()){
   const k=r.id,z=skills[k];if(!r.on||z.phase!==phase||a.pp<z.cost)continue;
   if(z.group==='追加'&&(!a.ready||a.ready>round))continue;
   const b=offer(k,r);if(!b||!b.hp||!filtered(a,b,k,r))continue;
   spend(a,k);return {k,b,idx:i};
  }return null
 }
 function react(job){
  depth++;tally.maxDepth=Math.max(tally.maxDepth,depth);
  if(depth>32)throw Error('无限连锁');try{job()}finally{depth--}
 }
 function damage(src,v,n,canCover=false,kind=''){
  if(!v?.hp||n<=0)return;
  let b=v,block=0;
  if(canCover)for(const q of sortList){
   if(q.side!==v.side||dist(q,v)!==1)continue;
   const r=response(q,'cover',()=>v);if(!r)continue;
   b=q;block=1;rec(q,r.k,'替'+label(v)+'承受，减伤 1。',[v],r);break;
  }
  if(!block){
   const r=response(b,'guard',()=>b);
   if(r){block=1;rec(b,r.k,'这次受击减伤 1。',[b],r)}
  }
  const absorbed=Math.min(b.shield,n-block);
  b.shield-=absorbed;
  const d=Math.min(b.hp,n-block-absorbed);
  b.hp-=d;if(!b.hp){b.aim=0;b.ready=0;shots.delete(b.id)}
  if(src.side===b.side)tally.friendly+=d;
  rec(src,'damage',(kind?kind+' · ':'')+label(b)+(d?' −'+d:' 未受伤')+(absorbed?'，盾吸收 '+absorbed:'')+(!b.hp?'，退场':''),[b],{amount:d});
  if(!d||!b.hp||!src.hp||src.side===b.side)return;
  for(const q of sortList){
   if(!b.hp||!src.hp)break;
   if(q.side===b.side&&b.hp*2<=b.max){
    const r=response(q,'aid',()=>b);
    if(r){b.hp++;rec(q,r.k,label(b)+' 恢复 1。',[b],r)}
   }
   const r=response(q,'hurt',k=>k==='riposte'?(b===q&&dist(b,src)===1?src:null):(src.side===q.side&&src!==q?b:null));
   if(r)react(()=>{rec(q,r.k,'命中后追加，目标为'+label(r.b)+'。',[r.b],r);damage(q,r.b,r.k==='echo'?1:2)});
  }
 }
 function move(pairs){
  const pre=all.map(v=>v.x);
  for(const [a,x] of pairs){
   if(a.x===x||!a.hp)continue;
   tally.displaced++;a.x=x;
   tally.edge=Math.min(tally.edge,x,width+1-x);
  }
  const live=alive();if(live.some(v=>!within(v.x))||new Set(live.map(v=>v.x)).size!==live.length)throw Error('格位冲突');
  return pairs.filter(([a])=>a.hp&&pre[a.id]!==a.x).map(([a,x])=>({a,x,pre}))
 }
 // 同一支箭从锁格到释放用一个编号。每人最多换影一次，不限制其他箭。
 function onLock(shot){
  const {archer,cell,seen}=shot,who=get(cell);
  if(!archer.hp||archer.aim!==cell||!who||seen.has(who.id)||!who.pp)return;
  const q=response(who,'lock',(k,r)=>foes(who)
    .filter(v=>v!==archer&&filtered(who,v,k,r))
    .sort((u,v)=>rank(who,u,r.a)-rank(who,v,r.a)||rank(who,u,r.b)-rank(who,v,r.b)||near(who,u,v))[0]);
  if(!q)return;
  seen.add(who.id);
  const b=q.b,from=b.x;
  const changes=move([[b,cell],[who,from]]);
  tally.counters++;if(seen.size===2)tally.duels++;
  rec(who,q.k,'与'+label(b)+'交换 '+cell+'、'+from+' 格，'+label(b)+'进入瞄准格。',[b],
   {...q,shot:shot.id,source:archer.id,cell,from,link:seen.size,ppBefore:who.pp+1});
  react(()=>checkMove(changes))
 }
 function checkMove(movements){
  // 先结算锁格的防护反应。若站位已经再变，旧落点不能继续触发。
  for(const {a,x} of movements){
   if(!a.hp||a.x!==x)continue;
   for(const shot of shots.values()){
    if(shot.cell===x&&a.x===x)onLock(shot);
   }
  }
  for(const {a,x,pre} of movements){
   if(!a.hp||a.x!==x)continue;
   for(const q of sortList){
    if(!a.hp||a.x!==x)break;
    if(q.side===a.side||!q.hp||q.x!==pre[q.id])continue;
    const r=response(q,'enter',k=>{
     const range=k==='ambush'?3:1;
     return dist(q,a)===range&&Math.abs(pre[q.id]-pre[a.id])!==range?a:null
    });
    if(!r)continue;
    react(()=>{
     if(r.k==='wind')shove(q,a,1,r);
     else{rec(q,r.k,label(a)+'移入射程，追加 2 伤。',[a],r);damage(q,a,2)}
    });
   }
   if(a.hp&&a.x===x){
    const t=foes(a).filter(v=>dist(a,v)===1&&Math.abs(pre[a.id]-pre[v.id])!==1).sort((b,c)=>near(a,b,c))[0];
    const r=response(a,'land',()=>t);
    if(r)react(()=>{rec(a,r.k,'贴近'+label(t)+'后突刺。',[t],r);damage(a,t,2)});
   }
  }
 }
 function shove(a,b,n,r){
  const old=b.x,{x,obstacle,crash}=trace(a,b,n),mov=move([[b,x]]);
  rec(a,r.k,label(b)+' '+old+' → '+x+(crash?'，撞'+(obstacle?'上'+label(obstacle):'墙'):'。'),[b],r);
  if(r.k==='push')damage(a,b,1);
  if(crash){
   tally.crashes++;if(!obstacle)tally.wall++;
   damage(a,b,1,false,'碰撞');if(obstacle)damage(a,obstacle,1,false,'碰撞')}
  checkMove(mov);
 }
 function shoot(a){
  const x=a.aim,atRisk=get(x);
  if(atRisk){
   const dest=x-dir(atRisk);
   if(within(dest)&&!get(dest)){
    const r=response(atRisk,'dodge',()=>atRisk);
    if(r){
     const mv=move([[atRisk,dest]]);
     rec(atRisk,r.k,'从第 '+x+' 格闪到第 '+dest+' 格。',[atRisk],{...r,cell:x,source:a.id,shot:shots.get(a.id).id});checkMove(mv)
    }
   }
  }
  if(!a.hp)return;
  const pending=shots.get(a.id);shots.delete(a.id);a.aim=0;const v=get(x);
  rec(a,'release','第 '+x+' 格'+(v?'命中'+label(v)+(v.side===a.side?'，误伤！':'。'):'已经空了。'),v?[v]:[],{cell:x,source:a.id,shot:pending.id});
  if(v)damage(a,v,adjust('aim',4));else tally.wasted++
 }
 function take(a,q){
  const {b,k}=q;spend(a,k);
  const d=Math.sign(b.x-a.x),x=a.x,y=b.x;
  const show=(text,arr=[b])=>rec(a,k,text,arr,q);
  const hit=(v,n,cover=false)=>damage(a,v,adjust(k,n),cover);
  if(k==='ready'){a.ready=round+1;a.shield=Math.min(2,a.shield+1);tally.armed++;show('获得 1 护盾。第 '+a.ready+' 轮起可用一次追加。');return}
  if(k==='aim'){
   a.aim=b.x;
   const shot={archer:a,cell:b.x,id:root,seen:new Set()};
   shots.set(a.id,shot);
   rec(a,k,'瞄准第 '+b.x+' 格（'+label(b)+'脚下），下次行动落箭。',[b],
     {...q,shot:root,source:a.id,cell:b.x});
   onLock(shot);return
  }
  if(k==='push'){shove(a,b,2,q);return}
  if(k==='ward'){b.shield=Math.min(2,b.shield+2);show(label(b)+' 的护盾变为 '+b.shield+'。');return}
  if(k==='heal'||k==='pair'){
   const t=k==='pair'?friends(b).filter(v=>dist(v,b)<=1&&v.hp<v.max):[b];
   let text=t.map(v=>{const d=Math.min(v.max-v.hp,adjust(k,2));v.hp+=d;return label(v)+' +'+d});
   show(text.join('，'),t);return
  }
  if(['swap','dash','hook','cut','step','back','relay'].includes(k)){
   const trail=k==='cut'?cross(a,b):null;
   let z=x;
   if(k==='step')for(let i=0;i<2&&within(z+d)&&!get(z+d);i++)z+=d;
   const pairs= k==='swap'||k==='relay'?[[b,x],[a,y]]:k==='hook'?[[b,x+d]]:[[a,k==='dash'?y-d:k==='cut'?trail.x:k==='back'?x-d:z]];
   const txt=pairs.map(([v,to])=>label(v)+' '+v.x+' → '+to).join('，');
   const moved=move(pairs);
   if(k==='step'||k==='relay'){
    const v=k==='step'?a:b;v.shield=Math.min(2,v.shield+1);
    show(txt+'。'+label(v)+' 获得护盾。',[v])
   }else{
    const list=trail?trail.group:[b];
    show(txt,list);for(const v of list)hit(v,k==='back'?2:1);
   }
   checkMove(moved);return
  }
  if(['twirl','burst','fork','pierce'].includes(k)){
   let t;
   if(k==='twirl')t=foes(a).filter(v=>dist(v,a)===1);
   if(k==='burst')t=[b,...alive().filter(v=>dist(b,v)===1)];
   if(k==='fork')t=[b,...friends(b).filter(v=>v!==b&&dist(b,v)<=2).sort((v,w)=>near(b,v,w)).slice(0,1)];
   if(k==='pierce')t=look(a,d,2);
   show('命中 '+t.map(label).join('、')+'。',t);
   for(const v of t){
    if(k==='burst'&&v!==b)damage(a,v,1);else hit(v,k==='pierce'?3:2)
   }
   return;
  }
  show('目标 '+label(b)+'，距离 '+dist(a,b)+' 格。');
  hit(b,k==='bolt'?1:k==='reach'?3:2,k==='bolt'||k==='edge')
 }
 for(round=1;round<=bound;round++){
  const turn=first^(round%2===0?1:0);
  sortList=alive().sort((a,b)=>b.spd-a.spd||(a.side^turn)-(b.side^turn)||dir(a)*(b.x-a.x));
  let acted=false;
  for(const a of sortList){
   if(!a.hp||(!a.ap&&!a.aim)||!foes(a).length)continue;
   root++;
   if(a.aim){acted=true;shoot(a)}
   else{
    const q=pick(a);
    if(!q.k){tally.passes++;rec(a,'pass','没有可用的主动招式，保留 AP。',[],q);continue}
    acted=true;take(a,q)
   }
   if(!score(0)||!score(1))break;
  }
  if(!score(0)||!score(1)){end='全灭';break}
  if(alive().every(v=>!v.ap&&!v.aim)){end='AP 耗尽';break}
  if(!acted&&round>=3){end='双方停手';break}
 }
 if(!end)throw Error('超过回合上限');
 const left=[score(0),score(1)],delta=left[0]*initial[1]-left[1]*initial[0],winner=delta===0?-1:delta>0?0:1;
 if(!fast)for(const e of events){if(e.b)e.target=e.b.id;delete e.b}
 return {winner,round,end,events,uses,left,initial,tally,units:snapshot(all)}
}
// 只给演练角色装配需要观察的招式。和正常对战共用判定与回放。
function drill(answer=true,retort=true){
 const pair=[team(0),team(2)];
 for(const t of pair)for(const a of t.units)a.rules=[];
 const [us,them]=pair.map(t=>t.units);
 them[1].spd=22;
 them[1].rules=[entry('aim:only1:one')];
 if(answer)us[1].rules=[entry('divert:only0')];
 if(retort)them[0].rules=[entry('divert:only2')];
 return pair;
}
return {drill,LEN,roles,skills,cond,sets,team,validate,entry,init,snapshot,label,run,cells,allowed,prior};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=West;
