// West Bridge is a sparring encounter. Keep the real hero, companions,
// camera and weather alive throughout. Editor maps own their own layout.
function sentry(style,x,z,dir){
 return {style,x,z,dir,step:0,facing:dir===1?.66:-.77}
}
const guards={
 knight:sentry(6,-3.73,-.59,1),a:sentry(7,2.53,-.53,3),
 b:sentry(8,5.09,-1.04,3),c:sentry(9,6.48,-1.33,3)
};
if(!sceneData&&!editing)guests.push(...Object.values(guards));
const team={...guards,witch:player,hunter:townies[0],traveler:townies[1]};
const names={knight:'守桥骑士',witch:'月亮魔女',traveler:'花魔女',hunter:'雪魔女',a:'枪卫',b:'刺客',c:'咒术师'};
for(const id of ['witch','hunter','traveler']){
 const look=wardrobe[team[id].style];
 if(look)names[id]=look.name
}
let fight=null,approach=null;
const B=BridgeBattle;
let squadPlan=B.plan(),lastResult=null,editOnReady=null;
const clean=str=>String(str).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const who=id=>clean(names[id]);
const shortName=id=>names[id].replace('守桥骑士','骑士').replace('魔女','');
const finished=()=>fight&&['win','loss','limit'].includes(fight.phase);
const enabledDuel=()=>!realm?.indoor&&!sceneData&&!editing&&layer>1&&!realm?.active&&!(realm?.zoom>.01);
function enemyAt(e){
 if(!enabledDuel()||document.body.classList.contains('hide'))return false;
 const rect=can.getBoundingClientRect();
 return ['a','b','c'].some(id=>{
  const {x,y,radius}=headScreen(team[id],rect);
  const w=Math.max(radius,e.pointerType==='touch'?15:10);
  return Math.abs(e.clientX-x)<w&&e.clientY>y-w*1.23&&e.clientY<y+radius*2.18
 })
}
function challenge(){
 if(fight||!enabledDuel())return;
 if(approach)return;
 endPat();hideHint();can.focus({preventScroll:true});movingKeys.clear();aim=null;
 // From the riverbank, walk back onto the deck before tightening the lens.
 if(player.x< -1.2||player.x>3.8||Math.abs(player.z)>.94){
  goTo(player.x<0?-.64:2.12,0);approach=aim;
 }else enterDuel()
}
function snapshot(){
 return Object.fromEntries(Object.entries(team).map(([id,p])=>[id,{
  x:p.x,z:p.z,facing:p.facing,dir:p.dir,fade:p.fade||0,jump:p.jump||0
 }]))
}
function cameraState(){return {lookX,lookZ,lens,blend,cameraLift}}
function enterDuel(){
 const home=snapshot();
 fight={phase:'enter',elapsed:0,from:home,home,cam:cameraState(),selected:-1,
  hidden:document.body.classList.contains('hide'),paused:false,rate:2,roster:B.init(squadPlan)};
 document.body.classList.remove('hide');
 document.body.classList.add('fighting');
 $('bar').inert=true;$('challenge').hidden=true;
 for(const p of Object.values(team))p.moving=false;
 duelUI()
}
function toSlots(roster){
 const slots={};
 for(const [ids,sign] of [[roster.formation,-1],[roster.enemies,1]]){
  ids.forEach((id,i)=>slots[id]={x:.19+sign*(.79+i*1.22),z:sign*(i===1?.42:-.32),facing:-sign*(i===1?.86:1.01)})
 }
 slots[squadPlan.order[3]]={x:-3.65,z:-.28,facing:1,fade:1};
 return slots
}
function moveActor(p,x,z,face){
 const dx=x-p.x,dz=z-p.z,d=Math.hypot(dx,dz);
 p.moving=d>dt*.24;
 if(p.moving)p.step+=d/.259;
 p.x=x;p.z=z;p.facing=face
}
function regroup(){
 if(!fight||!(fight.phase==='ready'||finished()))return;
 Object.assign(fight,{phase:'swap',from:snapshot(),elapsed:0,paused:false,selected:-1,
  roster:B.init(squadPlan),reel:null,frame:null});
 duelUI()
}
function pickSeat(i){
 if(fight?.phase!=='ready')return;
 const a=fight.selected;
 if(a===i){openBook('skills');return}
 if(a<0){fight.selected=i;duelUI();return}
 const line=squadPlan.order;
 [line[i],line[a]]=[line[a],line[i]];
 regroup()
}
function setEnemy(mode){
 if(fight?.phase!=='ready'||mode===squadPlan.mode)return;
 squadPlan.mode=mode;regroup()
}
function leaveDuel(){
 if(!fight||fight.phase==='return')return;
 editOnReady=null;
 if($('book').open)$('book').close();
 Object.assign(fight,{phase:'return',from:snapshot(),exitCam:cameraState(),elapsed:0});
 duelUI()
}
function finishDuel(){
 for(const [id,p] of Object.entries(team)){
  Object.assign(p,fight.home[id],{jump:0,lean:0,nod:0,flinch:0,gone:false,fade:0,moving:false});
  delete p.hp
 }
 document.body.classList.toggle('hide',fight.hidden);
 document.body.classList.remove('fighting');$('bar').inert=false;
 fight=null;$('duel').hidden=true;can.focus({preventScroll:true})
}
function actDuel(){
 if(!fight)return;
 if(finished()){leaveDuel();return}
 if(fight.phase==='ready'){
  fight.reel=B.create(squadPlan);
  fight.phase='play';fight.elapsed=0;
  fight.frame=B.at(fight.reel,0);fight.selected=-1;
 }else if(fight.phase==='play')fight.paused=!fight.paused;
 duelUI()
}
function changeRate(){
 if(fight?.phase!=='play')return;
 fight.rate=fight.rate===1?2:fight.rate===2?4:1;duelUI()
}
function seekAction(i){
 const d=fight;
 if(d?.phase!=='play')return;
 const a=d.reel.steps[Math.min(d.reel.steps.length-1,Math.max(i,1))];
 d.elapsed=a.start+Math.max(0,a.len-.001);
 d.paused=true;sampleDuel();
 duelUI()
}
function duelKey(e){
 if(e.repeat||$('book').open)return;
 if(document.activeElement.tagName==='BUTTON'&&['Enter','Space'].includes(e.code))return;
 const fn={Escape:leaveDuel,KeyF:full,Space:actDuel,Enter:actDuel,KeyX:changeRate,
  Digit1:()=>pickSeat(0),Digit2:()=>pickSeat(1),Digit3:()=>pickSeat(2),Digit4:()=>pickSeat(3),
  ArrowRight:()=>seekAction(fight.frame?.i+1),ArrowLeft:()=>seekAction(fight.frame?.i-1)}[e.code];
 if(fn){e.preventDefault();fn()}
}
for(const [id,fn] of Object.entries({challenge,back:leaveDuel,again:regroup,act:actDuel,rate:changeRate,
 spear:()=>setEnemy(0),raid:()=>setEnemy(1),prevStep:()=>seekAction(fight.frame.i-1),nextStep:()=>seekAction(fight.frame.i+1),
 loadout:()=>openBook('skills'),intel:()=>openBook('intel'),ledger:()=>openBook('log')})){
 $(id).onclick=()=>{can.focus({preventScroll:true});fn()}
}
$('squad').onclick=e=>{
 const b=e.target.closest('[data-seat]');
 if(b){can.focus({preventScroll:true});pickSeat(+b.dataset.seat)}
};
function sampleDuel(){
 const d=fight,prev=d.frame;
 d.frame=B.at(d.reel,d.elapsed);
 if(d.frame.i===d.reel.steps.length-1){
  d.phase=d.reel.ended;d.previous=lastResult;
  lastResult={mode:squadPlan.mode,reel:d.reel}
 }
 if(prev?.i!==d.frame.i)duelUI()
}
function effectText(f,full=false){
 const text=f.blows.map(e=>(full?names[e.id]:shortName(e.id))+' '+(e.amount>0?'+':'')+e.amount).join('　');
 if(f.protect&&f.pool==='pp')return (f.protect===f.id?'自身':'保护'+(full?names[f.protect]:shortName(f.protect)));
 return text||f.reason
}
function duelUI(){
 const {phase,frame,rate,paused,selected}=fight;
 const prep=phase==='ready',done=finished(),play=phase==='play';
 $('duel').hidden=!(prep||play||done);
 if($('duel').hidden)return;
 const p=squadPlan;
 $('squad').hidden=$('modes').hidden=!prep;
 $('duel').classList.toggle('preparing',prep);
 $('skill').hidden=prep;
 $('back').hidden=done;$('act').textContent=prep?'开战':done?'返回西桥':paused?'继续':'暂停';
 $('loadout').hidden=!prep;$('again').hidden=!done;$('ledger').hidden=!done;
 $('rate').hidden=!play;$('rate').textContent=rate+'×';
 $('prevStep').hidden=$('nextStep').hidden=!play||!paused;
 $('prevStep').disabled=!play||frame.i===1;
 if(prep){
  $('spear').setAttribute('aria-pressed',String(!p.mode));
  $('raid').setAttribute('aria-pressed',String(!!p.mode));
  $('round').textContent=B.dangers[p.mode].hint;
  $('tactic').textContent=selected<0?'点两人换位  ·  连点同一人编写战术':
    names[p.order[selected]]+'　再点本人编辑，点队友换位';
  $('squad').innerHTML=p.order.map((id,i)=>{
   const s=fight.roster.units[id],label=['前','中','后','备'][i];
   return '<button data-seat="'+i+'" class="member '+id+'" aria-pressed="'+(i===selected)+'"><b><i>'+label+'</i>'+who(id)+'</b><span>'+
    '<em class="ap">AP '+s.maxAP+'</em> <em class="pp">PP '+s.maxPP+'</em> 速 '+s.speed+'</span></button>'
  }).join('');
  return
 }
 const f=frame.f,r=fight.reel;
 const paid=f.pool?f.pool.toUpperCase()+' '+f.before[f.id][f.pool]+' → '+f.after[f.id][f.pool]:'';
 $('round').textContent='第 '+f.round+' 轮　/　'+(done?'西桥对练':names[frame.actor]+(paid?'　'+paid:''));
 $('skill').textContent=done?({win:'战斗胜利',loss:'战斗落败',limit:'平局'}[phase]):frame.label;
 if(done){
  $('tactic').textContent='剩余生命　我方 '+r.score[0]+'%　敌方 '+r.score[1]+'%　·　我方 '+r.survivors.length+'/3 生还';
 }else{
  const why=f.skips?.flatMap(s=>s.trace.map(t=>({id:s.id,...t}))).find(t=>t.key==='interrupt'&&t.why.startsWith('PP'));
  const label=f.n?'第 '+f.n+' 条　':'';
  $('tactic').textContent=why?shortName(why.id)+' · '+B.skills[why.key].name+'　'+why.why:
   label+([...(f.protect?[effectText(f)]:[]),...f.notes].join(' · ')||f.reason||effectText(f))
 }
}
function placeCamera(a,b,t){
 lookX=mix(a.lookX,b.lookX,t);lookZ=mix(a.lookZ,b.lookZ,t);
 lens=mix(a.lens,b.lens,t);blend=mix(a.blend,b.blend,t);
 cameraLift=mix(a.cameraLift,b.cameraLift,t);
 setCamera(blend*blend*(3-2*blend))
}
function advanceDuel(){
 const d=fight,{phase,roster}=d;
 const back=phase==='return',swap=phase==='swap',play=phase==='play';
 if(!play||!d.paused)d.elapsed+=dt*(play?d.rate:1);
 const span=back?1.42:swap?.54:1.64;
 const u=clamp(d.elapsed/span,0,1),ease=u*u*u*(u*(u*6-15)+10);
 const position=back?d.home:toSlots(roster);
 const focus={lookX:.16,lookZ:.43,lens:Math.max(5.12,8.61*can.height/(can.width*street.scale)),blend:1,cameraLift:0};
 if(back)placeCamera(d.exitCam,d.cam,ease);
 else if(phase==='enter')placeCamera(d.cam,focus,ease);
 else placeCamera(focus,focus,1);
 if(back||phase==='enter'||swap){
  // Enter three separate lanes before changing the left-to-right order.
  // A fourth actor disappears on the way out before the reserve steps in.
  const k=curve(u,.13,.87),crossing=curve(u,0,.23)*(1-curve(u,.77,1));
  const crossingSides=[roster.formation,roster.enemies].map(ids=>
   ids.some(id=>Math.abs(position[id].x-d.from[id].x)>.1));
  for(const [id,p] of Object.entries(team)){
   const from=d.from[id],to=position[id];
   const dir=Math.atan2(to.x-from.x,to.z-from.z);
   const z=mix(from.z,to.z,k),ally=roster.units[id].friend;
   const seat=(ally?roster.formation:roster.enemies).indexOf(id);
   const lane=[0,-.77,.77][seat]*(ally?1:-1);
   const adjust=seat>=0&&crossingSides[ally?0:1];
   const facing=to.facing??(id==='witch'?to.dir*pi/2:id==='hunter'?-.33:.33);
   const walk=curve(u,0,.24)*(1-curve(u,.62,.94))*Math.min(1,Math.hypot(to.x-from.x,to.z-from.z));
   moveActor(p,mix(from.x,to.x,k),adjust?mix(z,lane,crossing):z,facing+walk*shortest(dir-facing));
   const fade=to.fade?curve(u,0,.22):curve(u,.74,.99);
   p.fade=mix(from.fade,to.fade||0,fade);p.gone=p.fade>=.999;
   p.jump=from.jump*(1-k);p.lean=(p.lean||0)*(1-k);p.nod=p.flinch=0;
  }
  if(u>=1){
   if(back){finishDuel();return}
   d.phase='ready';
   d.frame={f:{key:'入场',hit:0,len:0,blows:[],before:roster.units,after:roster.units},actor:null,dt:0,impact:0};
   duelUI()
   if(editOnReady){
    d.selected=squadPlan.order.indexOf(editOnReady);editOnReady=null;duelUI();openBook('skills')
   }
  }
  return
 }
 if(play&&!d.paused)sampleDuel();
 poseDuel(d.frame,position)
}
// Sample poses from the step time so pause and rewind reproduce the same impacts.
function poseDuel(frame,slots){
 const {f,dt:t,impact}=frame;
 const k=f.key,attack=f.blows.length>0;
 const leap=k==='突袭',strike=['碎甲斩','强击','横扫','反击'].includes(k),thrust=k==='贯阵突刺';
 const reachOut=curve(t,Math.max(0,f.hit-(leap?1.23:.49)),f.hit)*(1-curve(t,f.hit+.09,f.len-.06));
 const beat=curve(impact,-.2,0)*(1-curve(impact,.02,.36));
 const contact=f.blows[0]?.id;
 for(const [id,p] of Object.entries(team)){
  if(f.before[id].bench){p.gone=true;p.fade=1;p.moving=false;continue}
  const slot=slots[id],sign=f.before[id].friend?1:-1;
  let {x,z,facing}=slot;
  p.jump=p.nod=p.lean=p.fade=p.flinch=0;
  if(f.protect&&f.protect!==id&&(f.guarded===id||f.skill==='cover'&&f.id===id)){
   const to=slots[f.protect],u=f.skill==='cover'?curve(t,0,.7):1-curve(t,f.hit+.08,f.len);
   x=mix(x,to.x+sign*.48,u);z=mix(z,to.z+.31,u);p.lean=-.16*u
  }
  if(id===f.id&&attack){
   p.lean=-.12*beat;p.nod=.15*beat;
   facing+=sign*.24*reachOut;
   if(leap||strike||thrust){
    const hit=f.guarded&&f.protect!==contact?{x:slots[f.protect].x-sign*.48,z:slots[f.protect].z+.31}:slots[contact];
    // Strike past a standing ally or enemy from the current lane.
    // Crossing the entire line for a melee effect would hide both health bars.
    const blocked=!leap&&Object.entries(slots).some(([k,s])=>
     k!==id&&k!==contact&&f.before[k].hp&&!f.before[k].bench&&(s.x-x)*sign>0&&(hit.x-s.x)*sign>.08);
    if(blocked){
     x+=sign*.32*reachOut;z+=.1*reachOut;p.jump=.055*reachOut
    }else{
     x=mix(x,hit.x-sign*(thrust?1.01:.73),reachOut);
     const lane=hit.z>.18?-.24:.28;
     z=mix(z,hit.z+lane,reachOut)+Math.sin(pi*reachOut)*lane;
     p.jump=(leap?.76:.18)*Math.sin(pi*reachOut)
    }
   }else{
    x+=sign*.19*reachOut;z+=.17*reachOut;p.jump=.082*reachOut;
   }
  }
  let hp=f.before[id].hp;
  for(const e of f.blows)if(e.id===id&&t>=e.at){
   const age=t-e.at;hp+=e.amount;
   const hurt=curve(age,0,.05)*(1-curve(age,.065,.39));
   if(e.amount<0){
    x-=sign*.106*hurt;p.lean=.26*hurt;p.nod=-.31*hurt;p.flinch=hurt;
    p.jump+=.08*hurt;
    if(hp<=0)p.fade=curve(age,.12,.55)
   }
  }
  if(!f.before[id].hp)p.fade=1;
  p.gone=p.fade>=.999;p.hp=hp;
  moveActor(p,x,z,facing)
 }
 if(attack){
  const pulse=Math.sin(pi*t/f.len)**2;
  lookX+=.049*pulse*slots[f.id].x;
  lens*=1-.028*pulse;
  if(impact>0&&impact<.26&&contact)lookX+=.035*Math.sin(impact*63)*(1-impact/.26)**2;
 }
}
