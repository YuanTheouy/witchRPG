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
 fight={phase:'enter',elapsed:0,from:home,home,cam:cameraState(),far:false,
  hidden:document.body.classList.contains('hide'),paused:false,rate:1,reel:BattleLine.create(false)};
 document.body.classList.remove('hide');
 document.body.classList.add('fighting');
 $('bar').inert=true;$('challenge').hidden=true;
 for(const p of Object.values(team))p.moving=false;
 duelUI()
}
function toSlots(order){
 const slots={};
 // X alone expresses the engine's front-to-back order. Offset the feet on
 // the deck instead of changing queue positions or mirroring the two lines.
 const allies=[[-.46,.39,1.03],[-1.39,-.49,.74],[-2.17,.19,.96],[-3.13,-.31,.79]];
 const rivals=[[1.26,-.24,-.82],[2.19,.47,-1.08],[3.09,-.46,-.71]];
 for(const [ids,marks] of [[order,allies],[['a','b','c'],rivals]]){
  ids.forEach((id,i)=>{
   const [x,z,facing]=marks[i];slots[id]={x,z,facing}
  })
 }
 return slots
}
function moveActor(p,x,z,face){
 const dx=x-p.x,dz=z-p.z,d=Math.hypot(dx,dz);
 p.moving=d>dt*.24;
 if(p.moving)p.step+=d/.259;
 p.x=x;p.z=z;p.facing=face
}
function regroup(far){
 if(!fight||!['ready','win'].includes(fight.phase))return;
 if(fight.far===far&&fight.phase==='ready')return;
 Object.assign(fight,{far,phase:'swap',from:snapshot(),elapsed:0,paused:false,reel:BattleLine.create(far)});
 duelUI()
}
function leaveDuel(){
 if(!fight||fight.phase==='return')return;
 Object.assign(fight,{phase:'return',from:snapshot(),exitCam:cameraState(),elapsed:0});
 duelUI()
}
function finishDuel(){
 for(const [id,p] of Object.entries(team)){
  Object.assign(p,fight.home[id],{jump:0,lean:0,nod:0,flinch:0,gone:false,fade:0,moving:false});
 }
 document.body.classList.toggle('hide',fight.hidden);
 document.body.classList.remove('fighting');$('bar').inert=false;
 fight=null;$('duel').hidden=true;can.focus({preventScroll:true})
}
function actDuel(){
 if(!fight)return;
 if(fight.phase==='win'){leaveDuel();return}
 if(fight.phase==='ready'){
  fight.phase='play';fight.elapsed=fight.reel.steps[1].start;
  fight.frame=BattleLine.at(fight.reel,fight.elapsed)
 }else if(fight.phase==='play')fight.paused=!fight.paused;
 duelUI()
}
function changeRate(){
 if(fight?.phase!=='play')return;
 fight.rate=fight.rate===1?2:fight.rate===2?4:1;duelUI()
}
function duelKey(e){
 if(e.repeat)return;
 if(document.activeElement.tagName==='BUTTON'&&['Enter','Space'].includes(e.code))return;
 const fn={Escape:leaveDuel,Digit2:()=>regroup(false),Digit4:()=>regroup(true),KeyF:full,Space:actDuel,Enter:actDuel,KeyX:changeRate}[e.code];
 if(fn){e.preventDefault();fn()}
}
for(const [id,fn] of Object.entries({challenge,back:leaveDuel,second:()=>regroup(false),fourth:()=>regroup(true),act:actDuel,rate:changeRate})){
 $(id).onclick=()=>{can.focus({preventScroll:true});fn()}
}
function duelUI(){
 const {phase,frame,far,rate,paused}=fight;
 const prep=phase==='ready',win=phase==='win',play=phase==='play';
 $('duel').hidden=!(prep||play||win);
 if($('duel').hidden)return;
 const status=prep?'西 桥  ·  布 阵':win?'西 桥  ·  终 局':'第 '+frame.f.round+' 轮   /   '+names[frame.actor];
 const action=prep?'桥头交锋':win?'战斗胜利':frame.label;
 let line=prep?(far?'月亮避开枪锋，但骑士无法替她挡下突袭。':'骑士能挡下突袭，长枪仍会刺穿前两位。'):frame.note;
 if(win)line='全员生还　·　月亮 '+frame.f.after.witch.hp+' / '+frame.f.after.witch.max+'　·　'+frame.f.round+' 轮';
 line=line.replaceAll('旅人','花魔女').replaceAll('猎人','雪魔女').replace('三名守卫都已潮湿','守卫沾上了河水');
 for(const [id,str] of Object.entries({round:status,skill:action,tactic:line,
  second:win?'再战 · 二位':'月亮 · 二位',fourth:win?'再战 · 四位':'月亮 · 四位',
  act:win?'返回西桥':prep?'开战':paused?'继续':'暂停',rate:rate+'×'})){
  if($(id).textContent!==str)$(id).textContent=str
 }
 $('rate').hidden=!play;$('back').hidden=win;
 $('second').hidden=$('fourth').hidden=play;
 $('second').setAttribute('aria-pressed',String(!far));$('fourth').setAttribute('aria-pressed',String(far))
}
function placeCamera(a,b,t){
 lookX=mix(a.lookX,b.lookX,t);lookZ=mix(a.lookZ,b.lookZ,t);
 lens=mix(a.lens,b.lens,t);blend=mix(a.blend,b.blend,t);
 cameraLift=mix(a.cameraLift,b.cameraLift,t);
 setCamera(blend*blend*(3-2*blend))
}
function advanceDuel(){
 const d=fight,{phase,reel}=d;
 const back=phase==='return',swap=phase==='swap',play=phase==='play';
 if(play&&d.paused)return;
 d.elapsed+=dt*(play?d.rate:1);
 const span=back?1.42:swap?.78:1.64;
 const u=clamp(d.elapsed/span,0,1),ease=u*u*u*(u*(u*6-15)+10);
 const position=back?d.home:toSlots(reel.formation);
 const focus={lookX:.025,lookZ:.56,lens:Math.max(5.16,8.61*can.height/(can.width*street.scale)),blend:1,cameraLift:0};
 if(back)placeCamera(d.exitCam,d.cam,ease);
 else if(phase==='enter')placeCamera(d.cam,focus,ease);
 else placeCamera(focus,focus,1);
 if(back||phase==='enter'||swap){
  // Make space before crossing. Snow passes on the camera side and the
  // knight takes the back. When leaving the far order, all four cross.
  const lanes=swap?{witch:-.66,hunter:.18,traveler:.2}
   :back&&d.far?{knight:-.86,witch:-.28,hunter:.87,traveler:.29}
   :{knight:-.82,witch:-.08,hunter:.82,traveler:.03};
  const k=curve(u,.06,.94),crossing=curve(u,0,.23)*(1-curve(u,.77,.99));
  for(const [id,p] of Object.entries(team)){
   const from=d.from[id],to=position[id];
   const z=mix(from.z,to.z,k);
   const facing=back?to.facing??(id==='witch'?to.dir*pi/2:id==='hunter'?-.33:.33):to.facing;
   const dir=Math.atan2(to.x-from.x,to.z-from.z);
   const walk=curve(u,0,.24)*(1-curve(u,.62,.94))*Math.min(1,Math.abs(to.x-from.x));
   moveActor(p,mix(from.x,to.x,k),mix(z,lanes[id]??z,crossing),facing+walk*shortest(dir-facing));
   p.fade=from.fade*(1-curve(u,.15,.73));p.gone=p.fade>=.999;
   p.jump=from.jump*(1-k);p.lean=(p.lean||0)*(1-k);p.nod=p.flinch=0;
  }
  if(u>=1){
   if(back){finishDuel();return}
   d.phase='ready';d.frame=BattleLine.at(reel,0);duelUI()
  }
  return
 }
 if(play){
  const previous=d.frame;d.frame=BattleLine.at(reel,d.elapsed);
  if(d.frame.f.key==='胜利')d.phase='win';
  if(previous.label!==d.frame.label||previous.i!==d.frame.i)duelUI()
 }
 poseDuel(d.frame,position)
}
// Absolute sampling keeps the cover, leap, even the knockback continuous at 4×.
function poseDuel(frame,slots){
 const {f,dt:t,impact}=frame;
 const k=f.key,attack=k!=='入场'&&k!=='胜利';
 const leap=k==='突袭',strike=k==='碎甲斩',thrust=k==='贯阵突刺';
 const reachOut=curve(t,Math.max(0,f.hit-(leap?1.23:.49)),f.hit)*(1-curve(t,f.hit+.09,f.len-.06));
 const beat=curve(impact,-.2,0)*(1-curve(impact,.02,.36));
 const contact=f.blows[0]?.id;
 for(const [id,p] of Object.entries(team)){
  const slot=slots[id],sign=f.before[id].friend?1:-1;
  let {x,z,facing}=slot;
  p.jump=p.nod=p.lean=p.fade=p.flinch=0;
  if(id===f.id&&attack){
   p.lean=-.12*beat;p.nod=.15*beat;
   facing+=sign*.24*reachOut;
   if(leap||strike||thrust){
    const hit=slots[contact];
    x=mix(x,hit.x-sign*(thrust?1.01:.55),reachOut);
    const lane=hit.z>.18?-.24:.28;
    z=mix(z,hit.z+lane,reachOut)+Math.sin(pi*reachOut)*lane;
    p.jump=(leap?.86:.21)*Math.sin(pi*reachOut)
   }else{
    x+=sign*.19*reachOut;z+=.17*reachOut;p.jump=.082*reachOut;
   }
  }
  if(f.cover&&id==='knight'){
   const block=curve(t,.77,1.22)*(1-curve(t,1.73,2.45));
   z=mix(z,slots.witch.z+.32,block);p.lean=.13*block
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
