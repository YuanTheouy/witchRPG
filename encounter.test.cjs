// node encounter.test.cjs — exercise the integration with the town's formation battle.
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const assert=require('node:assert/strict');
const read=name=>fs.readFileSync(path.join(__dirname,'src',name+'.js'),'utf8');
const BridgeBattle=require('./battle/bridge.js');
const elements={};
const $=id=>elements[id]??={setAttribute(){},classList:{toggle(){}},textContent:''};
const can={width:1440,height:810,focus(){},style:{}};
const document={body:{classList:{contains(){return false},add(){},remove(){},toggle(){}}}};
const camera=read('engine').split('function shader(')[0];
const actors=read('engine').split('const player=')[1].split('function foot(')[0];
const code=[read('sprites'),read('party'),camera,'const player='+actors,read('encounter'),
 '('+verify.toString()+')()'].join('\n');
vm.runInNewContext(code,{$,can,document,assert,BridgeBattle,console,gl:{},sceneData:null,editing:false,
 full(){},hideHint(){},pi:Math.PI,clamp:(v,a,b)=>Math.max(a,Math.min(b,v)),mix:(a,b,f)=>a+(b-a)*f});
function verify(){
 const tick=()=>{
  time+=dt;advanceDuel();animateFigures();
  if(!fight)return;
  for(const p of Object.values(team))assert(Number.isFinite(p.x+p.z+p.yaw));
  if(!['enter','swap','return'].includes(fight.phase))return;
  for(const side of [B.heroes,B.rivals]){
   const visible=side.filter(k=>team[k].fade<.5);
   for(const [i,k] of visible.entries())for(const j of visible.slice(i+1)){
    const a=team[k],b=team[j];
    assert(Math.hypot(a.x-b.x,a.z-b.z)>.53,'crossing '+k+' / '+j+' during '+fight.phase);
   }
  }
 };
 const until=phase=>{
  for(let i=0;fight?.phase!==phase&&i<5000;i++)tick();
  assert.equal(fight?.phase,phase)
 };
 for(const [fps,width,zoom,angle] of [[60,1440,15.34,1],[30,1030,4.65,0],[20,1733,9.2,.5]]){
  dt=1/fps;can.width=width;lens=zoom;blend=angle;lookX=-.49;lookZ=.12;
  setCamera(blend*blend*(3-2*blend));
  const camera=cameraState(),party=snapshot();
  squadPlan=B.plan();
  challenge();
  while(fight.phase==='enter'){
   const prev=lens;tick();assert(Math.abs(prev-lens)<.7)
  }
  const checkFormation=()=>{
   assert.equal(fight.phase,'ready');assert(!fight.reel);
   const {formation,enemies}=fight.roster;
   assert.equal(formation.join(),squadPlan.order.join());
   assert.equal(formation.length,4);assert(formation.every(id=>!team[id].gone&&team[id].fade===0));
   for(const ids of [formation,enemies]){
    for(let i=1;i<ids.length;i++){
     const p=team[ids[i]],q=team[ids[i-1]];
     assert(Math.abs(p.z-q.z)>.45);
     assert(ids===formation?p.x<q.x:p.x>q.x)
    }
   }
  };
  const swap=(a,b)=>{pickSeat(a);pickSeat(b);until('ready');checkFormation()};
  const finish=(expected,count)=>{
   const order=squadPlan.order.join();
   pickSeat(0);pickSeat(1);setEnemy(1-squadPlan.mode);
   assert.equal(squadPlan.order.join(),order);
   for(let i=0;fight.phase==='play'&&i<5000;i++){
    tick();
    const {f,dt:t}=fight.frame;
    for(const [id,p] of Object.entries(team)){
     assert(Math.abs(p.z)<.92,'stays on bridge during '+f.key);
     const delta=f.blows.filter(e=>e.id===id&&e.at<=t).reduce((n,e)=>n+e.amount,0);
     assert.equal(p.hp,f.before[id].hp+delta)
    }
   }
   assert.equal(fight.phase,expected);
   assert.equal(fight.reel.survivors.length,count);
  };
  checkFormation();
  actDuel();tick();actDuel();
  const elapsed=fight.elapsed;tick();assert.equal(fight.elapsed,elapsed);
  seekAction(2);tick();assert.equal(team.b.hp,28);assert.equal(fight.frame.f.after.hunter.pp,1);
  seekAction(1);tick();assert.equal(team.b.hp,39);assert.equal(fight.frame.f.after.hunter.pp,2);
  actDuel();if(fps===20)changeRate();
  finish('win',3);
  regroup();until('ready');
  squadPlan.rules.hunter[1].c1='later';
  actDuel();finish('win',4);assert.equal(fight.previous.reel.survivors.length,3);
  regroup();until('ready');swap(0,3);
  assert.equal(fight.roster.formation[0],'traveler');
  regroup();until('ready');setEnemy(1);until('ready');checkFormation();
  for(const id of B.heroes)squadPlan.rules[id]=[];
  actDuel();assert.equal(fight.reel.ended,'loss');finish('loss',fight.reel.survivors.length);
  leaveDuel();until(undefined);
  for(const [k,v] of Object.entries(camera))assert(Math.abs(cameraState()[k]-v)<1e-8);
  for(const [id,p] of Object.entries(team)){
   assert.equal(p.x,party[id].x);assert.equal(p.z,party[id].z);assert(!p.gone);assert(!('hp' in p))
  }
  challenge();tick();leaveDuel();until(undefined);
  challenge();until('ready');actDuel();tick();leaveDuel();until(undefined);
  const permute=ids=>ids.length?ids.flatMap(k=>permute(ids.filter(x=>x!==k)).map(rest=>[k,...rest])):[[]];
  for(const order of permute(B.heroes)){
   squadPlan.order=order.slice();challenge();until('ready');checkFormation();
   for(let i=0;i<3;i++)for(let j=i+1;j<4;j++){swap(i,j);swap(i,j)}
   setEnemy(1-squadPlan.mode);until('ready');
   leaveDuel();until(undefined);
  }
  console.log('West Bridge entry, swaps, both enemy lines, paused seek, damage, AP/PP, win/loss, retreat and camera restore OK',fps)
 }
}
