'use strict';
// Width experiments use copies of a validated 13-cell arena squad.
const WidthLab=(()=>{
const modes=[
 {id:'base',n:13,pad:0,title:'13 格 · 标准',short:'13 标准',hint:'双方各六格，中间留一格'},
 {id:'rear',n:15,pad:1,title:'15 格 · 加后场',short:'15 后场',hint:'双方身后各多一格，交战距离不变'},
 {id:'gap',n:15,pad:0,title:'15 格 · 拉开',short:'15 拉开',hint:'中间多两格，双方相距更远'},
 {id:'tight',n:11,pad:-1,title:'11 格 · 收紧',short:'11 收紧',hint:'每队从后向前去掉第一个空位'},
 {id:'deep',n:17,pad:2,title:'17 格 · 加后场',short:'17 后场',hint:'双方身后各多两格，交战距离不变'},
 {id:'far',n:17,pad:0,title:'17 格 · 拉开',short:'17 拉开',hint:'中间多四格，双方相距更远'}
];
const mode=id=>modes.find(m=>m.id===id);
function layout(pair,m){
 return pair.map(t=>{
  const gap=[1,2,3,4,5,6].find(x=>!t.units.some(v=>v.slot===x));
  const units=t.units.map(u=>({...u,slot:m.pad<0?u.slot-Number(u.slot>gap):u.slot+m.pad}));
  return {...t,units}
 })
}
function simulate(W,pair,m,first=0,fast=false){
 const teams=layout(pair,m);
 return W.run(teams,{first,width:m.n,fast})
}
const perm=a=>a.length?a.flatMap(n=>perm(a.filter(y=>y!==n)).map(b=>[n,...b])):[[]];
const perms=perm([0,1,2,3]);
function sample(W,i,p,counter){
 const t=W.team(i),xs=t.units.map(v=>v.slot);
 t.units.forEach((u,j)=>u.slot=xs[perms[p][j]]);
 if(counter)t.units[1].rules.push(W.entry(counter==='moon'?'divert:pr1':'divert'));
 return t
}
// One row per action window. A reaction can add frames only to its own window.
function frames(W,pair,m,first){
 const result=simulate(W,pair,m,first);
 const start={round:1,key:'start',units:W.snapshot(W.init(layout(pair,m),m.n)),ids:[],actor:-1,msg:'双方就位。',loss:[],changes:[],locks:[]};
 const turns=[];let last=start,turn;
 for(const e of result.events){
  if(e.key==='damage'&&turn?.root===e.root){
   last.msg+=' '+e.msg;last.units=e.units;
   if(!last.ids.includes(e.ids[0]))last.ids.push(e.ids[0]);
   last.loss[e.ids[0]]=(last.loss[e.ids[0]]||0)+e.amount;
   continue
  }
  if(turn?.root!==e.root){turn={round:e.round,root:e.root,steps:[]};turns.push(turn)}
  const changes=e.units.filter(a=>a.x!==last.units[a.id].x).map(a=>[a.id,last.units[a.id].x,a.x]);
  const loss=e.units.map(a=>last.units[a.id].hp-a.hp);
  const impact=e.key==='release'?{source:e.source,cell:e.cell,hit:e.ids[0]}:
    e.key==='block'&&last.key==='release'&&e.root===last.root?last.impact:null;
  last={...e,ids:e.ids.slice(),loss,changes,impact};
  turn.steps.push(last)
 }
 for(const t of turns)for(const f of t.steps){
  f.locks=f.units.filter(a=>a.hp&&a.aim).map(a=>({source:a.id,cell:a.aim}));
  if(f.impact)f.locks.push(f.impact);
  f.event=[f.key,f.actor,...f.ids].join('.');
  f.effect=JSON.stringify([f.loss,f.changes.map(([id,x,y])=>[id,y-x]),f.units.map(a=>a.shield)]);
 }
 return {start,turns,result}
}
function compare(W,pair,m,first){
 const left=frames(W,pair,modes[0],first),right=frames(W,pair,m,first);
 let a=left.start,b=right.start,choice=-1,effect=-1,pp=-1;
 const rows=[{a,b,round:1,turn:0}];
 for(let round=1;round<=Math.max(left.result.round,right.result.round);round++){
  const x=left.turns.filter(t=>t.round===round),y=right.turns.filter(t=>t.round===round);
  for(let t=0;t<Math.max(x.length,y.length);t++){
   const u=x[t]?.steps||[],v=y[t]?.steps||[];
   for(let j=0;j<Math.max(u.length,v.length);j++){
    const i=rows.length;
    a=u[j]||a;b=v[j]||b;
    if(choice<0&&(!u[j]||!v[j]||a.event!==b.event))choice=i;
    if(effect<0&&a.effect!==b.effect)effect=i;
    if(pp<0&&(u[j]?.key==='divert'||v[j]?.key==='divert'))pp=i;
    rows.push({a,b,round,turn:t+1,waitA:!u[j],waitB:!v[j]})
   }
  }
 }
 return {left,right,rows,choice,effect,pp,focus:choice<0?effect:choice}
}
// Reproducible cases from the paired sweep, picked for visible changes.
const cases=[
 {title:'边界闪身',id:'rear',seed:[2,17,4,4,1],why:'13 格时雪魔女背靠边界，只能格挡。多出一格后，她能花 1 PP 后撤，箭仍落在原格。'},
 {title:'近斩与冲锋',id:'gap',seed:[1,12,4,12,1],why:'敌骑进身后，标准场的两名骑士已经相邻。拉开中线后还有一格空隙，我方骑士改用冲锋。'},
 {title:'穿阵与撞墙',id:'tight',seed:[2,3,3,13,1],why:'两次换影后，11 格的左端没有穿阵落点。骑士改用移形。再走一步，看他撞上哪一边。'},
 {title:'我的编成',id:'rear'}
];
function matchup(W,k,custom,first){
 const spec=cases[k];if(!spec.seed)return {pair:custom,first};
 const [i,p,j,q,f]=spec.seed;
 return {pair:[sample(W,i,p,true),sample(W,j,q,true)],first:f}
}
return {modes,mode,layout,simulate,sample,perms,frames,compare,cases,matchup};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=WidthLab;
