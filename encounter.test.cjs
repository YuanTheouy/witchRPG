// node encounter.test.cjs — exercise the integration with the production reel.
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const assert=require('node:assert/strict');
const read=name=>fs.readFileSync(path.join(__dirname,'src',name+'.js'),'utf8');
const BattleLine=require('./battle/line-demo/sequence.js');
const elements={};
const $=id=>elements[id]??={setAttribute(){},textContent:''};
const can={width:1440,height:810,focus(){},style:{}};
const document={body:{classList:{contains(){return false},add(){},remove(){},toggle(){}}}};
const camera=read('engine').split('function shader(')[0];
const actors=read('engine').split('const player=')[1].split('function foot(')[0];
const code=[read('sprites'),read('party'),camera,'const player='+actors,read('encounter'),
 '('+verify.toString()+')()'].join('\n');
vm.runInNewContext(code,{$,can,document,assert,BattleLine,console,gl:{},sceneData:null,editing:false,
 full(){},hideHint(){},pi:Math.PI,clamp:(v,a,b)=>Math.max(a,Math.min(b,v)),mix:(a,b,f)=>a+(b-a)*f});
function verify(){
 const tick=()=>{
  time+=dt;advanceDuel();animateFigures();
  if(!fight||!['enter','swap','return'].includes(fight.phase))return;
  const allies=fight.reel.formation.map(id=>team[id]);
  for(const [i,a] of allies.entries())for(const b of allies.slice(i+1)){
   assert(Math.hypot(a.x-b.x,a.z-b.z)>.53,'avoid crossing another ally during '+fight.phase)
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
  challenge();
  while(fight.phase==='enter'){
   const prev=lens;tick();
   assert(Math.abs(prev-lens)<.7);
   for(const p of Object.values(team))assert(Number.isFinite(p.x+p.z+p.yaw))
  }
  assert.equal(fight.phase,'ready');
  for(const far of [false,true]){
   if(far){regroup(true);until('ready')}
   const xs=fight.reel.formation.map(id=>team[id].x);
   assert(xs.every((x,i)=>!i||x<xs[i-1]));
   for(const ids of [fight.reel.formation,['a','b','c']]){
    const zs=ids.map(id=>team[id].z);
    assert(zs.every((z,i)=>!i||Math.abs(z-zs[i-1])>.45));
    assert(zs.every((z,i)=>i<2||(z-zs[i-1])*(zs[i-1]-zs[i-2])<0))
   }
   actDuel();tick();actDuel();
   const elapsed=fight.elapsed;tick();assert.equal(fight.elapsed,elapsed);
   actDuel();if(fps===20){changeRate();changeRate()}
   let ambush=false,heal=false;
   for(let i=0;fight.phase==='play'&&i<5000;i++){
    tick();
    const {f,dt:t}=fight.frame;
    if(f.key==='治疗术')heal=true;
    for(const [id,p] of Object.entries(team)){
     assert(Math.abs(p.z)<.92,'stays on bridge during '+f.key);
     const delta=f.blows.filter(e=>e.id===id&&e.at<=t).reduce((n,e)=>n+e.amount,0);
     assert.equal(p.hp,f.before[id].hp+delta)
    }
    if(f.key==='突袭'&&t>f.hit){ambush=true;assert.equal(player.hp,far?16:27)}
   }
   assert(ambush);assert.equal(heal,far);assert.equal(fight.phase,'win')
  }
  leaveDuel();until(undefined);
  for(const [k,v] of Object.entries(camera))assert(Math.abs(cameraState()[k]-v)<1e-8);
  for(const [id,p] of Object.entries(team)){
   assert.equal(p.x,party[id].x);assert.equal(p.z,party[id].z);assert(!p.gone)
  }
  challenge();tick();leaveDuel();until(undefined);
  challenge();until('ready');actDuel();tick();leaveDuel();until(undefined);
  console.log('West Bridge entry, both formations, pause, damage, victory, retreat and camera restore OK',fps)
 }
}
