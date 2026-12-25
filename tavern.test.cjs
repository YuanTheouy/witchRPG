// Node-only tests. Use the same vertices, room footprint and routing as the game.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const assert=require('node:assert/strict');
const read=name=>fs.readFileSync(path.join(__dirname,'src',name),'utf8');
const common=read('index.html').split('let seed=')[1].split('const bld=')[0];
const code=['map','scenery','valley','sight','tavern'].map(n=>read(n+'.js')).join('\n');
const camera=read('engine.js').split('function shader(')[0];
const curve=(v,a,b)=>{const k=Math.min(1,Math.max(0,(v-a)/(b-a)));return k*k*(3-2*k)};
vm.runInNewContext('let seed='+common+code+'\n'+camera+'\n('+test.toString()+')()',{
 console,Math,assert,curve,$:()=>({lastElementChild:{}}),mesh:undefined,gl:null
});
function test(){
 globalThis.mesh=()=>{
  assert(geo.length%36===0&&geo.every(Number.isFinite));
  const count=geo.length/12;geo=[];return {count}
 };
 // Only a triangle on the camera side should cause a fade. A ray inside
 // the bounding box can pass through the unoccupied half of a triangle.
 tri([0,0,1],[2,0,1],[0,2,1],[0,0,-1],white,3);
 const triMesh=sightObject(geo,0,3);
 assert(intersectsSight(triMesh,[.5,.5,0],[0,0,4]));
 assert(!intersectsSight(triMesh,[.5,.5,0],[0,0,-4]));
 assert(!intersectsSight(triMesh,[.5,.5,0],[0,0,.4]));
 assert(!intersectsSight(triMesh,[1.8,1.7,0],[0,0,4]));
 geo=[];
 for(const draw of [()=>building(0,0,0,4.83,0,1,false,true),()=>woodyPlant(0,0,0,6,0,1,31)]){
  draw();
  const o=sightObject(geo,0,geo.length/12);
  assert(intersectsSight(o,[0,.45,-5],[0,3.4,12]));
  assert(!intersectsSight(o,[0,.45,4],[0,3.4,12]));
  geo=[]
 }
 const r=makeTavern();
 assert(r.indoor&&r.room.count>3000&&r.ao.count>0);
 assert(!r.plan.free(-.6,-2));assert(!r.plan.free(4.52,1.62));
 assert(!r.plan.free(-4.59,1.34));assert(!r.plan.free(5.05,-3.56));
 assert(!r.plan.free(0,5.1));assert(!r.plan.free(7.73,0));
 const places=[[0,3.58],[0,4.45],[-.68,-.77],[4.95,-1.56],[6.31,2],[-6.25,1.36],[3.14,.21],[-3.01,2.88]];
 let pairs=0;
 for(const from of places)for(const dest of places){
  let [x,z]=from;
  assert(r.plan.free(x,z),from.join(','));
  const path=r.nav.route(x,z,...dest);assert(path);
  for(const [u,v] of path){assert(r.clear(x,z,u,v));x=u;z=v}
  assert(Math.hypot(x-dest[0],z-dest[1])<.01);
  pairs++
 }
 console.log('Sight lines in both directions, full interior mesh and',pairs,'tavern routes OK');
 // Run the actual camera with a minimal input loop. Both backgrounds
 // must stay fixed while a single party crosses between them.
 const noop=()=>{};
 Object.assign(globalThis,{
  can:{width:1280,height:720,focus:noop},document:{body:{classList:{add:noop,remove:noop,toggle:noop}}},
  fight:null,approach:null,aim:null,layer:3,movingKeys:new Set(),pat:null,
  endPat:noop,hideHint:noop,advanceWeather:noop,animateFigures:noop,
  partySpacing:1.06,player:{x:8.15,z:-3.8,step:0},townies:[{x:9.21,z:-3.658,step:0},{x:7.09,z:-3.942,step:0}],
  goTo(x,z){aim=[[x,z]]},time:0,dt:1/60,lookX:8.15,lookZ:-3.8,
  lens:15.34,tgtLens:15.34,editing:false
 });
 const town={name:()=>'street',zoom:0};
 realm=town;
 const members=[player,...townies];
 function sample(){
  const [x,z]=cameraCenter();
  return members.flatMap(p=>[(p.x-x)/(lens*scale),(p.z-z)/(lens*scale),eye,tilt,rise,reach,rightX,rightZ])
 }
 function equal(a,b){for(let i=0;i<a.length;i++)assert(Math.abs(a[i]-b[i])<1e-7)}
 taproom.prepare();
 globalThis.mesh=()=>assert.fail('room rebuilt while walking');
 function cross(action,at){
  Object.assign(player,{x:at[0],z:at[1]});lookX=player.x;lookZ=player.z;
  setCamera(curve(blend,0,1));
  const before=sample(),step=player.step,original=realm;
  taproom.request(action);aim=null;taproom.update();
  assert(taproom.locked);equal(sample(),before);
  const cameras=new Map();
  const shot=()=>[...cameraCenter(),lens*scale,eye,tilt,rise,reach,rightX,rightZ];
  let overlap=0,frames=0,opacity=action==='enter'?0:1;
  while(taproom.locked){
   let draws=0,partyDraws=0;
   const pose=sample();
   taproom.drawCross(()=>{
    if(!cameras.has(realm))cameras.set(realm,shot());
    equal(shot(),cameras.get(realm));
    draws++
   },()=>{equal(sample(),pose);partyDraws++});
   assert.equal(realm,original);equal(sample(),pose);
   assert.equal(draws,taproom.overlap?2:1);
   assert.equal(partyDraws,1);
   if(draws===2)overlap++;
   assert(action==='enter'?taproom.opacity>=opacity:taproom.opacity<=opacity);
   opacity=taproom.opacity;
   time+=dt;taproom.advanceCross();
   assert(++frames<2/dt)
  }
  assert.equal(cameras.size,2);
  equal(shot(),cameras.get(realm));
  assert(overlap>3&&player.step>step);
  assert(members.every(p=>realm===town||realm.plan.free(p.x,p.z)))
 }
 let hall;
 for(const [fps,distance,street] of [[60,15.34,true],[30,4.65,true],[20,17.6,false]]){
  dt=1/fps;streetView=street;blend=+street;lens=tgtLens=distance;
  cross('enter',[8.15,-3.8]);
  assert(realm.indoor);hall??=realm;assert.equal(realm,hall);
  equal([player.x,player.z],[0,3.58]);
  cross('leave',[0,4.45]);
  assert.equal(realm,town);assert.equal(streetView,street);
  equal([player.x,player.z,lens,tgtLens],[8.15,-3.8,distance,distance]);
 }
 console.log('Fixed backgrounds, one continuous party, restored cameras and reused room at 60/30/20 Hz OK')
}
